# @kaiord/mcp-worker

## 0.0.4

### Patch Changes

- e6c7d33: The A2A skills `kaiord_diff`, `kaiord_extract_workout` and `kaiord_inspect` no longer describe their format arguments as optional: the remote endpoint is inline-only and detects a format only from a file path, so a call without them always failed. The agent card's `kaiord_diff` example did; every card example now runs against the endpoint in a test. `pnpm smoke` takes several endpoints, and `pnpm smoke:prod` checks `/mcp` and `/a2a` after a deploy.
- Updated dependencies [6ed56a4]
- Updated dependencies [e1b6176]
- Updated dependencies [b11935e]
- Updated dependencies [222a105]
- Updated dependencies [1ff45ff]
  - @kaiord/garmin@10.6.0
  - @kaiord/fit@10.6.0
  - @kaiord/tcx@10.6.0
  - @kaiord/zwo@10.6.0
  - @kaiord/mcp@10.6.0

## 0.0.3

### Patch Changes

- Updated dependencies [12ff1c6]
  - @kaiord/zwo@10.5.2
  - @kaiord/fit@10.5.2
  - @kaiord/tcx@10.5.2

## 0.0.2

### Patch Changes

- Updated dependencies [f6d9ee8]
  - @kaiord/mcp@10.5.1

## 0.0.1

### Patch Changes

- Updated dependencies [c5070f0]
- Updated dependencies [414f931]
- Updated dependencies [2fe08dc]
- Updated dependencies [2fe08dc]
- Updated dependencies [e07e1c2]
- Updated dependencies [2fe08dc]
- Updated dependencies [e33503a]
- Updated dependencies [e33503a]
  - @kaiord/fit@10.5.0
  - @kaiord/garmin@10.5.0
  - @kaiord/mcp@10.5.0
  - @kaiord/zwo@10.5.0
