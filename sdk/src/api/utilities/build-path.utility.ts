/** Fills `/v1/nodes/{nodeId}` and adds the query. */
export function buildPath(
  template: string,
  path: Record<string, string> = {},
  query: Record<string, number | string | undefined> = {},
): string {
  const filledPath = template.replace(/\{(\w+)\}/g, (_match, name: string) =>
    encodeURIComponent(getPathValue(path, name)),
  );
  const parameters = new URLSearchParams(
    Object.entries(query).flatMap(([name, value]) =>
      value === undefined ? [] : [[name, String(value)]],
    ),
  );

  return parameters.size > 0 ? `${filledPath}?${parameters}` : filledPath;
}

/** An empty id, or `..`, would lead to another route. */
function getPathValue(path: Record<string, string>, name: string): string {
  const value: unknown = path[name];

  if (typeof value !== 'string' || /^\.{0,2}$/.test(value)) {
    throw new TypeError(`${name} must be the id of something, as a string`);
  }

  return value;
}
