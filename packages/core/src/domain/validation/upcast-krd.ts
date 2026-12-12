import type { KRD } from "../schemas/krd";
import {
  CURRENT_KRD_VERSION,
  PUBLISHED_KRD_VERSIONS,
} from "../schemas/krd/format-version";
import { validateKrd } from "./validate-krd";

type KrdDocument = Record<string, unknown> & { version: unknown };

type UpcastStep = (document: KrdDocument) => KrdDocument;

/**
 * One step per published format version older than the current one, each
 * returning a new document one version up. A step never mutates its input.
 */
const UPCAST_STEPS: Readonly<Record<string, UpcastStep>> = {
  // 2.0 only added the six health types; a 1.0 document is valid 2.0 as is.
  "1.0": (document) => ({ ...document, version: "2.0" }),
};

const isDocument = (input: unknown): input is KrdDocument =>
  typeof input === "object" && input !== null && !Array.isArray(input);

const liftToCurrent = (input: KrdDocument): KrdDocument =>
  PUBLISHED_KRD_VERSIONS.reduce<KrdDocument>((document, from) => {
    const step = UPCAST_STEPS[from];
    return document.version === from && from !== CURRENT_KRD_VERSION && step
      ? step(document)
      : document;
  }, input);

/**
 * Reads a KRD document of any published format version as a current one.
 * The input is never rewritten: the result is a new, validated document.
 * Versions newer than the SDK knows are validated as they are.
 *
 * @throws {KrdValidationError} When the result is not valid current KRD
 */
export const upcastKrd = (input: unknown): KRD =>
  validateKrd(isDocument(input) ? liftToCurrent(input) : input);
