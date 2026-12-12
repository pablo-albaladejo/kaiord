# Full export layout

A Full export (Settings, Data) is one ZIP. Code: `src/application/take/full-export*.ts`.

```
manifest.json            what was taken
records/<table>.json     every row of one store table, for the chosen kinds and Days
krd/<table>/<id>.krd     one KRD document per row that has a KRD type
```

## KRD files

Every `.krd` file is a valid KRD document of the current format version
(`CURRENT_KRD_VERSION` in `@kaiord/core`; older stored documents are upcast).
Workouts, Templates and Activities store a whole KRD document; the six health
tables with a KRD type (sleep, weight, HRV, daily wellness, body composition,
stress) store the payload, which the file wraps under
`extensions.health.<key>`. The Full export never changes the KRD standard and
never invents a KRD type.

## Records files and the manifest

These are the Full export's own layout, not KRD. Each carries the same stamp:

| Field               | Value                                                |
| ------------------- | ---------------------------------------------------- |
| `fullExport`        | `"kaiord-full-export"`                               |
| `fullExportVersion` | `1`; bumped only when this layout changes            |
| `krdVersion`        | the KRD format version of the `.krd` files beside it |

A records file adds `table`, `kind` (`planned`, `done`, `notes`, `health`),
`krdHealthKey` for health tables with a KRD type, and `rows`. A row is the
stored row as it is, except that a row whose `krd` went to a KRD file has
`krdFile` (the path in the ZIP) in place of `krd`. A row whose `krd` is empty
or not valid KRD (a manual daily-wellness row with only steps, say) stays
whole in its records file.

The manifest adds `exportedAt`, `kinds`, `range` (`{ from, to }` or `null`),
`tables` (rows per table) and `notYetKrd`.

## Kinds with no KRD type yet

Coaching Activities and planned sessions, Your notes and coach day notes,
strain, vitals, heart-rate series, nutrition (intake entries and presets,
energy targets) and lab results have no KRD type. They go out whole in their
records files and are listed in the manifest's `notYetKrd`. Giving any of them
a KRD type is a new KRD format version, decided under the format-version
policy (`packages/core/schema/AGENTS.md`), not here.

## Re-reading

For each records file, each row with `krdFile` gets back `krd` from that file
(the document, or `extensions.health[krdHealthKey]` for health). The result
equals the athlete's rows in the device store; `full-export.test.ts` proves it.
