// Whether a year.month release, such as 2027.1, is out, given the newest
// version, such as 2026.12.4
export function isReleaseOut(release: string, latest: string | undefined) {
  if (!latest) {
    return false;
  }

  const [year = 0, month = 0] = release.split(".").map(Number);
  const [latestYear = 0, latestMonth = 0] = latest.split(".").map(Number);

  return latestYear > year || (latestYear === year && latestMonth >= month);
}
