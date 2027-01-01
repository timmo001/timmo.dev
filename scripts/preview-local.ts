// Serves the built site on 127.0.0.1:4390 only, for a private preview, and
// fails if the port is taken. It passes everything to astro preview on a spare
// port, adding byte ranges for the stand-in media: the Cloudflare adapter's
// preview ignores them, so nothing could seek, and it would move on from a
// taken port. PREVIEW_HOST names one more host it answers to.
// aube run preview:local
import { spawn } from "node:child_process";
import {
  createServer,
  request,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import { createServer as createProbe } from "node:net";

const HOST = "127.0.0.1";
const PORT = 4390;

function sparePort(): Promise<number> {
  const probe = createProbe();

  return new Promise((done) => {
    probe.listen(0, HOST, () => {
      const address = probe.address();

      probe.close(() => {
        done(address instanceof Object ? address.port : 0);
      });
    });
  });
}

function sendRange(
  range: string,
  answer: IncomingMessage,
  outgoing: ServerResponse,
) {
  const chunks: Array<Buffer> = [];

  answer.on("data", (chunk: Buffer) => chunks.push(chunk));

  answer.on("end", () => {
    const body = Buffer.concat(chunks);
    const [, from, to] = range.match(/^bytes=(\d*)-(\d*)/) ?? [];
    const start = from ? Number(from) : Math.max(body.length - Number(to), 0);
    const last = body.length - 1;
    const end = from && to ? Math.min(Number(to), last) : last;

    if (start > end) {
      outgoing.writeHead(416, { "content-range": `bytes */${body.length}` });
      outgoing.end();

      return;
    }

    outgoing.writeHead(206, {
      ...answer.headers,
      "accept-ranges": "bytes",
      "content-range": `bytes ${start}-${end}/${body.length}`,
      "content-length": end - start + 1,
    });
    outgoing.end(body.subarray(start, end + 1));
  });
}

const inner = await sparePort();

const front = createServer((incoming, outgoing) => {
  const { range, ...headers } = incoming.headers;

  const wanted = incoming.url?.startsWith("/preview-media/")
    ? range
    : undefined;

  const upstream = request(
    {
      host: HOST,
      port: inner,
      method: incoming.method,
      path: incoming.url,
      headers,
    },
    (answer) => {
      if (wanted && answer.statusCode === 200) {
        sendRange(wanted, answer, outgoing);

        return;
      }

      outgoing.writeHead(answer.statusCode ?? 502, answer.headers);
      answer.pipe(outgoing);
    },
  );

  upstream.on("error", () => {
    outgoing.writeHead(502);
    outgoing.end("The preview isn't up yet.");
  });

  incoming.pipe(upstream);
});

front.once("error", (error) => {
  console.error(`${HOST}:${PORT} is taken: ${error.message}`);
  process.exit(1);
});

front.listen(PORT, HOST, () => {
  // --ignore-lock stops Astro from detaching itself when it detects an agent
  const server = spawn(
    "astro",
    ["preview", "--ignore-lock", "--host", HOST, "--port", String(inner)],
    { stdio: "inherit" },
  );

  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) {
    process.on(signal, () => server.kill(signal));
  }

  server.on("exit", (code) => process.exit(code ?? 1));

  console.log(`Preview at http://${HOST}:${PORT}`);
});
