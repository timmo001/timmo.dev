// The site's one order for projects and repositories: the highest activity
// score first, then by name. `getCurrentActivity` gives the scores.
export function orderByActivity<T>(
  items: Array<T>,
  getScore: (item: T) => number,
  getName: (item: T) => string,
): Array<T> {
  return items.toSorted(
    (left, right) =>
      getScore(right) - getScore(left) ||
      getName(left).localeCompare(getName(right)),
  );
}
