---
title: "Why Kaiord?"
description: "All your training and health data is yours: the plan, what you did, your notes and your health. Bring it from anywhere, take it anywhere. The Kaiord App for athletes, the Kaiord SDK for developers."
---

# Why Kaiord?

## The problem

An athlete's data is spread across several Platforms: the plan lives in one, what they did in another, their health in a third, and their notes wherever they last typed them. Each Platform lets data in easily and out reluctantly, in its own shape, and some of it is lost every time it moves.

## Kaiord's promise

All your training and health data is yours: the plan, what you did, your notes and your health. Bring it from anywhere, take it anywhere.

- **Bring**: the [Kaiord App](https://kaiord.com/app/) reads a Platform export, a ZIP or a folder of FIT, TCX or ZWO files with their health records, counts what it holds per kind and lists every file it could not read, with the reason. The browser extensions are a shortcut to the same data, not the only way in.
- **You choose where it lives**: with Convert only, the files come out in the format you choose and nothing stays in the browser; with Import, each item is kept on your device, on its Day.
- **Take**: a Full export takes everything out at once, in one ZIP with every item that has a KRD type as a KRD file, and loses nothing. You can also Export to CSV, FIT, TCX, ZWO, Garmin Connect and, for an Activity's track, GPX, and send Workouts to Garmin Connect, TrainingPeaks and intervals.icu.
- **Losses are said first**: before an Export or a send to a format that cannot carry everything, a Loss notice names what will be dropped. An Export to KRD never shows one.
- **KRD stays readable**: KRD is a public, versioned standard, and an older KRD file stays readable: every published format version keeps a fixture of every KRD type, read as valid KRD of the current version.

## For developers

The same conversions are in the Kaiord SDK. Every conversion goes through **KRD** (Kaiord Representation Definition), the [public, versioned standard](/formats/krd):

```
FIT ──> KRD ──> TCX
ZWO ──> KRD ──> FIT
GCN ──> KRD ──> ZWO
```

This means:

- **One SDK** for reading and writing FIT, TCX, ZWO and Garmin Connect workouts, and for writing CSV and GPX
- **Round-trip tests** within defined tolerances
- **Type-safe** -- every field is validated with Zod schemas
- **Losses reported** -- every writer says what it cannot carry for a given KRD, so your tool can show its own Loss notice
- **Extensible** -- add new formats without changing existing code

## How the Kaiord SDK compares

| Capability                | Individual parsers              | Kaiord SDK                   |
| ------------------------- | ------------------------------- | ---------------------------- |
| Read FIT files            | `@garmin/fitsdk`                | `@kaiord/fit`                |
| Read TCX files            | `fast-xml-parser` + custom code | `@kaiord/tcx`                |
| Read ZWO files            | Manual XML parsing              | `@kaiord/zwo`                |
| Garmin Connect API format | Custom JSON mapping             | `@kaiord/garmin`             |
| Write CSV and GPX         | Custom code                     | `@kaiord/csv`, `@kaiord/gpx` |
| Convert between formats   | DIY glue code                   | `fromBinary` / `toText`      |
| Round-trip validation     | Not available                   | Built-in `validate` command  |
| TypeScript types          | Partial or none                 | Full Zod schemas             |
| CLI tool                  | Build your own                  | `@kaiord/cli`                |
| AI/LLM integration        | Not available                   | `@kaiord/mcp`                |

## Who is Kaiord for?

- **Athletes** who plan and manage their own training, with or without a coach, and want all of their data, in and out
- **Coaches** who move workout plans between Platforms
- **Developers** building fitness apps that need to import/export workout files
- **AI builders** integrating fitness data into LLM workflows via MCP

## Search-friendly terms

If you searched for any of these, Kaiord is what you need:

- Convert FIT file to TCX in TypeScript
- Parse Garmin FIT files in Node.js
- Zwift workout file converter
- Garmin Connect workout API TypeScript
- FIT to JSON converter
- Fitness file format SDK

## Get started

Athletes: open the [Kaiord App](https://kaiord.com/app/). Developers:

```bash
pnpm add @kaiord/core @kaiord/fit @kaiord/tcx
```

Ready to convert? Follow the [Quick Start](/guide/quick-start).
