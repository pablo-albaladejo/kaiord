---
status: accepted
supersedes: "0001"
---

# KRD is a public, versioned standard

KRD stays the model every format adapter converts to and from, as 0001 decided, but it is no longer internal: it becomes a public standard with a published specification, a JSON Schema and a format version of its own. The promise is made to the athlete, not to implementers: a KRD file written today stays readable forever, so if Kaiord disappears, the athlete's data does not become unreadable with it. Kaiord is the reference implementation; there is no governance committee and no external body that approves changes.

0001 rejected exactly this, for two reasons that still hold: there are no external adopters, and a public standard carries a commitment to stability and specification the project did not want. The owner now accepts that commitment, because Kaiord's axis is the athlete's ownership and portability of their data (0006). A promise that "your data is yours, take it anywhere" is empty if the format Kaiord hands back can change under the athlete or die with the project. The lack of adopters no longer decides it, because adopters were never the point: an athlete holding a readable file is.

## Considered Options

- **Keep KRD internal (0001)** and offer only third-party formats for export: rejected, because every one of them loses something, and the athlete would have no format that keeps everything they put in.
- **Adopt an existing format as the export of record** (FIT, TCX, GPX or CSV): rejected for the reasons in 0001, and because none of them holds the plan, the Activities, the notes and the health together.
- **A standard with a governance process** (a committee, external sign-off on changes): rejected. It needs adopters who do not exist and would slow every change; Kaiord as the single reference implementation is enough for the guarantee to the athlete.

## Consequences

- The KRD specification and its JSON Schema are published, under a format version independent of the packages' semver. A package major version no longer implies a KRD change, and a KRD change is announced by its own version.
- Read compatibility is forever: every KRD file valid under any published format version stays readable by every later version of the reference implementation. A change that would make an older file unreadable is not made.
- A migration policy says how an older file is read: it is upcast to the current format version on read, the original file is never rewritten without the athlete asking, and each published format version keeps its schema and a fixture that the reference implementation is tested against.
- The claims lint must be able to prove the compatibility promise: a public sentence that says an older KRD file stays readable points to a test that reads a fixture of every published format version.
- Round-trip claims stay per format and within the declared tolerances, as 0001 required. Being a standard does not make any other format keep everything; KRD is the one format in which Kaiord loses nothing, and the loss notice says what another format will drop.
- The retired word "open standard" and the sentences that call KRD an internal model are reviewed: the public texts now describe KRD as a public, versioned standard, and only once the specification is actually published.
