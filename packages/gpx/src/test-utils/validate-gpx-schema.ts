import { createRequire } from "node:module";
import { join } from "node:path";

type XsdResult = { valid: boolean; messages: string[] };
type ValidateXml = (xml: string, schema: string) => Promise<XsdResult>;

const require = createRequire(import.meta.url);
const { validateXML } = require("xsd-schema-validator") as {
  validateXML: ValidateXml;
};

/** The official GPX 1.1 schema, vendored unchanged from topografix.com. */
const GPX_1_1_XSD = join(__dirname, "../../schema/gpx-1.1.xsd");

/**
 * Validates a text against the GPX 1.1 schema. Runs a Java subprocess, so
 * it belongs in tests only. An invalid text resolves with its messages.
 */
export const validateGpxSchema = async (xml: string): Promise<XsdResult> => {
  try {
    return await validateXML(xml, GPX_1_1_XSD);
  } catch (error) {
    const messages = (error as { messages?: string[] }).messages;
    return { valid: false, messages: messages ?? [String(error)] };
  }
};
