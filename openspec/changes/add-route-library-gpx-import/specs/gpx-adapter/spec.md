## ADDED Requirements

### Requirement: GPX is read into a KRD course

`@kaiord/gpx` SHALL export a pre-built `gpxReader` and a `createGpxReader(logger?)`
factory implementing the core `TextReader` strategy. The reader SHALL return a
KRD with `type: "course"` whose `extensions.course.track` holds one point per
GPX point in file order, each with `lat` and `lon` in decimal degrees,
`altitude` in metres when the point has an `ele`, and cumulative `distance` in
metres from the first point. The track SHALL validate against the
`courseTrackSchema` exported by `@kaiord/core`.

#### Scenario: Track with elevation

- **GIVEN** a GPX 1.1 file with one `trk` of three `trkpt` elements that all carry `ele`
- **WHEN** it is read
- **THEN** the result SHALL be a KRD of type `course` with three track points, each carrying `lat`, `lon`, `altitude` and a non-decreasing `distance` starting at 0

#### Scenario: Route points are accepted

- **GIVEN** a GPX file with no `trk` and one `rte` of `rtept` elements
- **WHEN** it is read
- **THEN** the track SHALL be built from the `rtept` elements in order

#### Scenario: Several segments are concatenated

- **GIVEN** a GPX file with two `trkseg` elements
- **WHEN** it is read
- **THEN** the track SHALL contain the points of the first segment followed by those of the second, with `distance` continuing across the boundary

#### Scenario: Points without elevation

- **GIVEN** a GPX file whose points carry no `ele`
- **WHEN** it is read
- **THEN** the track points SHALL omit `altitude` and the read SHALL succeed

### Requirement: Invalid GPX is rejected with a typed error

The reader MUST reject input that is not well-formed GPX, that yields fewer
than two points, or that contains a latitude outside [-90, 90] or a longitude
outside [-180, 180]. It MUST reject input above the configured size or point
limit before building the track.

#### Scenario: Not GPX

- **WHEN** the reader is given text that is not a GPX document
- **THEN** it SHALL reject with a GPX parsing error

#### Scenario: Single point

- **WHEN** the reader is given a GPX file containing one point
- **THEN** it SHALL reject with an error stating that a course needs at least two points

#### Scenario: Coordinate out of range

- **WHEN** the reader is given a point with latitude 91
- **THEN** it SHALL reject with a validation error naming the coordinate

### Requirement: Dropped content is reported

The reader SHALL log a `Lossy conversion:` warning naming each kind of GPX
content it does not carry into the KRD. In this version that is waypoints
(`wpt`) and per-point timestamps.

#### Scenario: Waypoints present

- **GIVEN** a GPX file with a track and two `wpt` elements
- **WHEN** it is read with a logger
- **THEN** the logger SHALL receive one warning stating that waypoints were dropped, and the read SHALL succeed
