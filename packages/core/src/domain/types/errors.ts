/**
 * Domain Errors for Kaiord
 * Following Clean Architecture error handling patterns
 *
 * This file re-exports all error types for convenience
 */

export type { ToleranceViolation, ValidationError } from "./error-types";
export { createFitParsingError, FitParsingError } from "./fit-errors";
export { createGarminParsingError, GarminParsingError } from "./garmin-errors";
export type { GpxParsingReason } from "./gpx-errors";
export { createGpxParsingError, GpxParsingError } from "./gpx-errors";
export { createKrdValidationError, KrdValidationError } from "./krd-errors";
export { createMissingFtpError, MissingFtpError } from "./missing-ftp-error";
export {
  createMissingMaxHeartRateError,
  MissingMaxHeartRateError,
} from "./missing-max-heart-rate-error";
export type { RouteDescriptionRejection } from "./route-errors";
export {
  createRouteDescriptionError,
  RouteDescriptionError,
} from "./route-errors";
export {
  createServiceApiError,
  createServiceAuthError,
  ServiceApiError,
  ServiceAuthError,
} from "./service-errors";
export {
  createTcxParsingError,
  createTcxValidationError,
  TcxParsingError,
  TcxValidationError,
} from "./tcx-errors";
export {
  createToleranceExceededError,
  ToleranceExceededError,
} from "./tolerance-errors";
export {
  createUnsupportedKrdTypeError,
  UnsupportedKrdTypeError,
} from "./unsupported-krd-type-error";
export {
  createZwiftParsingError,
  createZwiftValidationError,
  ZwiftParsingError,
  ZwiftValidationError,
} from "./zwift-errors";
