## ADDED Requirements

### Requirement: Route metrics are computed from a KRD course

`@kaiord/core` SHALL export a pure `analyzeRoute` function that takes a KRD of
type `course` and returns its total distance in metres, its shape (`loop` or
`point_to_point`), its relief status, and, when relief is known, elevation gain
and loss in metres and gain per kilometre. The function MUST NOT perform I/O.

#### Scenario: Flat loop

- **GIVEN** a course that returns to within 200 m of its start with constant altitude
- **WHEN** it is analysed
- **THEN** the shape SHALL be `loop`, elevation gain SHALL be 0 and the relief class SHALL be `flat`

#### Scenario: Point to point

- **GIVEN** a course whose end is more than 200 m from its start
- **WHEN** it is analysed
- **THEN** the shape SHALL be `point_to_point`

#### Scenario: Wrong KRD type

- **WHEN** `analyzeRoute` is given a KRD that is not of type `course`
- **THEN** it SHALL reject with a validation error

#### Scenario: Course without a track

- **WHEN** `analyzeRoute` is given a KRD of type `course` whose `extensions.course` holds no valid track
- **THEN** it SHALL reject with a validation error

### Requirement: Elevation noise does not inflate gain

Elevation gain and loss SHALL be accumulated on altitude resampled at a fixed
distance step, counting a change only once it exceeds the hysteresis threshold.

#### Scenario: Jitter on a flat road

- **GIVEN** a course whose altitude alternates by ±1 m around a constant value
- **WHEN** it is analysed
- **THEN** elevation gain and loss SHALL both be 0

#### Scenario: Real climb

- **GIVEN** a course that rises steadily by 100 m
- **WHEN** it is analysed
- **THEN** elevation gain SHALL be 100 m within ±3 m

### Requirement: Missing elevation is reported, not guessed

The analysis SHALL report relief as `unknown` when a course has no altitude,
or altitude on fewer than half of its track points. In that case it SHALL omit
gain, loss and gradient-based segments and tags, and SHALL still report
distance, shape and turns.

#### Scenario: Course without altitude

- **GIVEN** a course whose track points carry no `altitude`
- **WHEN** it is analysed
- **THEN** relief SHALL be `unknown`, no climb or descent segment SHALL be returned, and distance SHALL be reported

### Requirement: Climbs and descents are detected as segments

The analysis SHALL return an ordered list of segments, each with a `kind`
(`sustained_climb`, `short_climb`, `sustained_descent` or `gentle_grade`), the
distance from the start at which it begins, its length, its average gradient
and its maximum gradient. Segments SHALL NOT overlap.

#### Scenario: Sustained climb

- **GIVEN** a course containing 2 km at an average gradient of 5 %
- **WHEN** it is analysed
- **THEN** one `sustained_climb` segment SHALL be returned with a length of 2 km within ±100 m and an average gradient of 5 % within ±0.5

#### Scenario: Sustained descent

- **GIVEN** a course containing 1.5 km at an average gradient of −5 %
- **WHEN** it is analysed
- **THEN** one `sustained_descent` segment SHALL be returned starting at the distance where the descent begins

#### Scenario: Short ramp

- **GIVEN** a course containing 300 m at 6 % between flat stretches
- **WHEN** it is analysed
- **THEN** one `short_climb` segment SHALL be returned and no `sustained_climb`

#### Scenario: Slope below every threshold

- **GIVEN** a course containing 150 m at 2 %
- **WHEN** it is analysed
- **THEN** no segment SHALL be returned for that stretch

### Requirement: Tags come from a closed, versioned vocabulary

The analysis SHALL return tags whose identifiers belong to the exported route
tag vocabulary, and SHALL report the vocabulary version it was computed with.
Exactly one relief class tag (`flat`, `rolling`, `hilly`, `mountainous`) SHALL
be present when relief is known. A segment tag SHALL be present when at least
one segment of that kind exists and SHALL carry the longest such segment's
length as its measure. Tag identifiers MUST be snake_case and MUST NOT be
display text.

#### Scenario: Relief class from gain per kilometre

- **GIVEN** a course of 20 km with 240 m of elevation gain
- **WHEN** it is analysed
- **THEN** the tags SHALL contain `hilly` and no other relief class

#### Scenario: Segment tag carries a measure

- **GIVEN** a course with two sustained descents of 800 m and 1 600 m
- **WHEN** it is analysed
- **THEN** the tags SHALL contain one `sustained_descent` tag whose measure is 1 600 m within ±100 m

#### Scenario: Tight turns

- **GIVEN** a course with four turns whose heading changes by at least 90° within 25 m
- **WHEN** it is analysed
- **THEN** the tags SHALL contain `tight_turns` with a measure of 4

#### Scenario: Version is reported

- **WHEN** any course is analysed
- **THEN** the result SHALL carry the current route tag vocabulary version
