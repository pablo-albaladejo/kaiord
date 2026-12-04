/**
 * A GPX document may give its elements a namespace prefix:
 * `<g:gpx xmlns:g="http://www.topografix.com/GPX/1/1">`. The prefix its root
 * element carries is the one that marks an element as GPX; a document
 * whose root has none returns "".
 */
export const gpxPrefixOf = (rootName: string): string => {
  const colon = rootName.indexOf(":");
  return colon < 0 ? "" : rootName.slice(0, colon);
};

/**
 * The name an element is read under, given the prefix of the root. An
 * element with that prefix takes its GPX name (`g:trkpt` reads as
 * `trkpt`); one with another prefix keeps its name, so it cannot pass for
 * GPX. Applying it twice changes nothing, which the XML parser relies on:
 * it renames a self-closing element twice.
 */
export const gpxNameIn =
  (prefix: string) =>
  (name: string): string =>
    prefix !== "" && name.startsWith(`${prefix}:`)
      ? name.slice(prefix.length + 1)
      : name;
