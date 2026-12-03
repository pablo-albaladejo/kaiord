import type { XmlGpx, XmlNode } from "./gpx-xml";

const nameOf = (node: XmlNode | undefined): string | undefined =>
  typeof node?.name === "string" ? node.name : undefined;

/** The name of the file, or of its first track, or of its first route. */
export const readGpxName = (gpx: XmlGpx): string | undefined =>
  nameOf(gpx.metadata) ?? nameOf(gpx.trk?.[0]) ?? nameOf(gpx.rte?.[0]);

/** A course has one name: any name that says something else is left out. */
export const hasOtherNames = (gpx: XmlGpx): boolean => {
  const chosen = readGpxName(gpx);
  return [gpx.metadata, ...(gpx.trk ?? []), ...(gpx.rte ?? [])]
    .map(nameOf)
    .some((name) => name !== undefined && name !== chosen);
};
