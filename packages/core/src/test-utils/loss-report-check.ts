import { diffRoundTrip } from "../application/round-trip/contract/diff-round-trip";
import type { RoundTripContract } from "../application/round-trip/contract/round-trip-contract";
import type { KRD } from "../domain/schemas/krd";
import type { LossReporter } from "../ports/loss-report";
import { buildRoundTripCases, buildUnsupportedCases } from "./round-trip-cases";
import type { RoundTripCodec, RoundTripFixture } from "./round-trip-report";

const under = (field: string, path: string) =>
  field === path || field.startsWith(`${path}.`);

/** A step's `durationType` and `targetType` mirror its duration and target type. */
const MIRRORS: ReadonlyArray<[RegExp, string]> = [
  [/\.durationType$/, ".duration.type"],
  [/\.targetType$/, ".target.type"],
];

const canonical = (field: string) =>
  MIRRORS.reduce((f, [mirror, of]) => f.replace(mirror, of), field);

/** The contract with every athlete loss un-excused, so the diff shows it. */
const withoutLossExcuses = (
  contract: RoundTripContract
): RoundTripContract => ({
  ...contract,
  notCarried: contract.notCarried.filter((d) => d.loss === undefined),
});

const mismatchesOf = async <T>(
  where: string,
  krd: KRD,
  contract: RoundTripContract,
  codec: RoundTripCodec<T>,
  reporter: LossReporter
): Promise<Array<string>> => {
  let after: KRD;
  try {
    after = await codec.read(await codec.write(krd));
  } catch {
    return []; // The writer refuses it: nothing is written, nothing is lost.
  }
  const { differences } = diffRoundTrip(krd, after, contract);
  const lost = differences
    .filter((d) => d.kind !== "added")
    .map((d) => canonical(d.field));
  const reported = reporter(krd).items.flatMap((i) =>
    i.fields.map((path) => ({ what: i.what, path }))
  );
  const unreported = lost
    .filter((field) => !reported.some(({ path }) => under(field, path)))
    .map((field) => `${where}: lost but not reported ${field}`);
  const kept = reported
    .filter(({ path }) => !lost.some((field) => under(field, path)))
    .map(({ what, path }) => `${where}: reported ${what} but kept ${path}`);
  return [...unreported, ...kept];
};

/**
 * Checks a writer's loss report against what the trip through the format
 * really drops: every case of the contract (carried and unsupported) and
 * every fixture goes KRD → format → KRD, and every reported path must have
 * lost a value while every lost value must sit under a reported path.
 */
export const lossReportMismatches = async <T>(
  contract: RoundTripContract,
  codec: RoundTripCodec<T>,
  reporter: LossReporter,
  fixtures: ReadonlyArray<RoundTripFixture<T>> = []
): Promise<Array<string>> => {
  const strict = withoutLossExcuses(contract);
  const check = (where: string, krd: KRD) =>
    mismatchesOf(where, krd, strict, codec, reporter);
  const cases = [
    ...buildRoundTripCases(contract),
    ...buildUnsupportedCases(contract),
  ].map(({ name, krd }) => check(name, krd));
  const files = fixtures.map(async ({ name, data }) =>
    check(name, await codec.read(data))
  );
  return (await Promise.all([...cases, ...files])).flat();
};
