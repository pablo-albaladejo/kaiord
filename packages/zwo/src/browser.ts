/**
 * Browser-specific entry point for @kaiord/zwo
 * Uses well-formedness validation only (no Node.js XSD validation)
 */

import type { Logger, TextReader, TextWriter } from "@kaiord/core";
import { createConsoleLogger } from "@kaiord/core";

import {
  createFastXmlZwiftReader,
  createFastXmlZwiftWriter,
} from "./adapters/fast-xml-parser";
import { createZwiftValidator } from "./adapters/xsd-validator-browser";

export const createZwiftReader = (logger?: Logger): TextReader => {
  const log = logger || createConsoleLogger();
  const validator = createZwiftValidator(log);
  return createFastXmlZwiftReader(log, validator);
};

export const createZwiftWriter = (logger?: Logger): TextWriter => {
  const log = logger || createConsoleLogger();
  const validator = createZwiftValidator(log);
  return createFastXmlZwiftWriter(log, validator);
};

let defaultReader: TextReader | undefined;
let defaultWriter: TextWriter | undefined;

export const zwiftReader: TextReader = (text) =>
  (defaultReader ??= createZwiftReader())(text);
export const zwiftWriter: TextWriter = (krd) =>
  (defaultWriter ??= createZwiftWriter())(krd);

export { createFastXmlZwiftReader, createFastXmlZwiftWriter };
export { createZwiftValidator };
export { zwiftLossReporter } from "./adapters/zwift-loss-reporter";
export type {
  ZwiftValidationError,
  ZwiftValidationResult,
  ZwiftValidator,
} from "./types";
