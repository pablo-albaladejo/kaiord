import type { KRD, Logger, TextReader } from "@kaiord/core";
import { createConsoleLogger } from "@kaiord/core";

import { convertGpxToCourse } from "./course-from-gpx";
import { parseGpxDocument } from "./gpx-document";

export const createGpxReader = (logger?: Logger): TextReader => {
  const log = logger ?? createConsoleLogger();
  return async (xml: string): Promise<KRD> => {
    log.debug("Parsing GPX file", { xmlLength: xml.length });
    const document = parseGpxDocument(xml);
    log.info("GPX file parsed", { points: document.points.length });
    return convertGpxToCourse(document);
  };
};

export const gpxReader: TextReader = createGpxReader();
