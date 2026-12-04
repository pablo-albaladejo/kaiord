import type { XmlGpx, XmlPoint } from "./gpx-xml";

/**
 * The points a course is read from, one group per track segment or per
 * route, in file order. `ignoresRoute` says the file also has a route that
 * is left out whole.
 */
export type GpxPaths = { groups: XmlPoint[][]; ignoresRoute: boolean };

const withPoints = (groups: Array<XmlPoint[] | undefined>): XmlPoint[][] =>
  groups.flatMap((points) => (points?.length ? [points] : []));

/**
 * A file is read from its track points. Only a file with no track point is
 * read from its routes: beside a track, a route is a second description of
 * the same road, and joining the two would draw the road twice.
 */
export const chooseGpxPaths = (gpx: XmlGpx): GpxPaths => {
  const routes = gpx.rte ?? [];
  const segments = (gpx.trk ?? []).flatMap((track) => track.trkseg ?? []);
  const fromTrack = withPoints(segments.map((segment) => segment.trkpt));
  if (fromTrack.length > 0) {
    return { groups: fromTrack, ignoresRoute: routes.length > 0 };
  }
  return {
    groups: withPoints(routes.map((route) => route.rtept)),
    ignoresRoute: false,
  };
};
