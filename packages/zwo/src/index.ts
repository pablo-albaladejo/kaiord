/**
 * @kaiord/zwo - ZWO format adapter for Kaiord
 */

import type { Logger, TextReader, TextWriter } from "@kaiord/core";
import { createConsoleLogger } from "@kaiord/core";

import {
  createFastXmlZwiftReader,
  createFastXmlZwiftWriter,
} from "./adapters/fast-xml-parser";
import {
  createXsdZwiftValidator,
  createZwiftValidator,
} from "./adapters/xsd-validator";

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

export const zwiftReader: TextReader = createZwiftReader();
export const zwiftWriter: TextWriter = createZwiftWriter();

export { createFastXmlZwiftReader, createFastXmlZwiftWriter };
export { createXsdZwiftValidator, createZwiftValidator };
export { zwiftLossReporter } from "./adapters/zwift-loss-reporter";
export type {
  ZwiftValidationError,
  ZwiftValidationResult,
  ZwiftValidator,
} from "./types";
