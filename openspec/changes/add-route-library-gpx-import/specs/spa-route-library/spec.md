## ADDED Requirements

### Requirement: GPX files are imported into a per-profile route library

The SPA SHALL offer a Routes page where the user selects one or more GPX files.
Each valid file SHALL be converted to a KRD course, analysed, and persisted for
the active profile. Route data MUST stay in the browser and MUST NOT be sent to
any network service.

#### Scenario: Import one file

- **GIVEN** an active profile and an empty route library
- **WHEN** the user imports a valid GPX file
- **THEN** one route SHALL appear in the list and SHALL still be there after a reload

#### Scenario: Import several files, one invalid

- **WHEN** the user imports two valid GPX files and one file that is not GPX
- **THEN** two routes SHALL be added and the user SHALL be told that one file could not be imported

#### Scenario: Routes are scoped to the profile

- **GIVEN** a route imported under profile A
- **WHEN** profile B is active
- **THEN** that route SHALL NOT be listed

### Requirement: Each route shows a terrain card

For every stored route the SPA SHALL show its name, distance, shape, elevation
gain, relief class, computed tags with their measures, and the list of
segments with start distance, length and average gradient.

#### Scenario: Card for a route with relief

- **GIVEN** a stored route with one sustained climb and one sustained descent
- **WHEN** its card is shown
- **THEN** the card SHALL list both segments in route order and SHALL show the `sustained_climb` and `sustained_descent` tags

#### Scenario: Card for a route without elevation

- **GIVEN** a stored route whose relief is `unknown`
- **WHEN** its card is shown
- **THEN** the card SHALL state that the route has no relief data and SHALL show distance and shape

### Requirement: The card draws an elevation profile with segments marked

The card SHALL draw altitude against distance and SHALL mark each detected
segment on that profile. It SHALL NOT require a map library. The profile SHALL
have a text alternative that conveys the same segments.

#### Scenario: Profile with a marked climb

- **GIVEN** a stored route with one sustained climb
- **WHEN** its card is shown
- **THEN** the elevation profile SHALL be drawn with the climb's stretch marked, and the segment SHALL also be available as text

### Requirement: A route can be removed

The user SHALL be able to delete a route from the library after confirming.

#### Scenario: Delete a route

- **GIVEN** a library with two routes
- **WHEN** the user deletes one and confirms
- **THEN** one route SHALL remain, including after a reload

### Requirement: Stored analyses follow the vocabulary version

The SPA SHALL keep the KRD course as the source of truth and the analysis as a
cache. When a stored analysis carries an older vocabulary version than the
app's, the SPA SHALL recompute it from the stored course before showing it.

#### Scenario: Older vocabulary version

- **GIVEN** a stored route whose analysis was computed with vocabulary version N−1
- **WHEN** the Routes page loads with vocabulary version N
- **THEN** the card SHALL show tags computed with version N

### Requirement: Route names never reach logs or toasts

A route's name and its file name are externally authored text. They MUST NOT
be interpolated into toast messages or `console.*` calls.

#### Scenario: Import failure message

- **WHEN** a file fails to import
- **THEN** the message shown SHALL be a static string that does not contain the file name
