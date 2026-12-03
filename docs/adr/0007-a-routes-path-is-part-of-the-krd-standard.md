---
status: accepted
---

# A Route's path is part of the KRD standard

A Route is the athlete's data, so by 0005 and 0006 it has to live in KRD and stay readable forever. We decided that the path of a Route is a field of the standard itself: a KRD of type `course` carries a top-level `track`, an ordered list of points with latitude, longitude, cumulative distance and optional altitude, and no time. It arrives with format version 2.1, as an addition: every 1.0 and 2.0 file stays valid unchanged.

## Considered Options

- **Reuse `records`**, which already holds position, altitude and distance: rejected, because every record requires a timestamp and a planned Route has none. Making the timestamp optional would change a published type for every consumer; inventing timestamps on reading would put times in the athlete's file that nobody recorded.
- **A typed payload under `extensions.course`**: rejected after first being approved. It avoided a format version, but `extensions` is where adapter-specific payloads go, and a Route's path is not specific to any adapter. Data of the athlete's that the standard does not describe is a weaker promise than 0005 makes.

## Consequences

- Sending a Route to a watch needs timestamped records, so the times are made at that moment, from the athlete's own estimated pace, and never stored in the Route.
- The published JSON Schema describes `track`, and a 2.1 fixture joins the ones the reference implementation is tested against.
- What the athlete states about a Route, such as that it is a Known route, is also their data and will need a place in KRD before the Kaiord App keeps it.
