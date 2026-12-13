# Kaiord

All of an athlete's training and health data is theirs: what they planned, what they did, their notes and their health. Kaiord lets them bring it from anywhere and take it anywhere. It keeps no accounts and stores no user data on its own infrastructure.

## Language

### Product

**Kaiord SDK**:
The published libraries and tools that read, validate and convert training and health data: the core, the format adapters, the CLI and the MCP server.
_Avoid_: Framework, platform, toolkit

**Kaiord App**:
The browser application an athlete uses to see, plan and move their data, together with the bridges it relies on.
_Avoid_: Cockpit, editor, SPA, platform

**Athlete**:
The person whose training and health data Kaiord handles: an athlete who plans and manages their own training, with or without a coach.
_Avoid_: User, customer, client, profile

**Day**:
The single place everything in the Kaiord App hangs from: for one calendar date, what the coach prescribed, what the athlete plans to do, what they did, and their health that date.
_Avoid_: Today page, daily view, dashboard

**Capability**:
A part of the Kaiord App beyond the core path from Coaching Activity to Workout on the watch, which stays off and out of sight until the athlete activates it.
The athlete reads "Feature" in English and "Función" in Spanish, never "Capability" or "Capacidad"; each one is turned on or off in Settings, Features (Ajustes, Funciones). Code identifiers and internal docs keep "Capability".
_Avoid_: Feature flag, module, plugin, add-on

### Training

**Coaching Activity**:
What a coach prescribes for a given day, as the coach wrote it, before it has any structure.
_Avoid_: Session, training, plan, raw workout

**Athlete note**:
What the athlete adds to a Coaching Activity for the assistant to read alongside the coach's text; the coach's text itself is never changed.
The athlete reads "Your note" ("Tu nota").
_Avoid_: Prompt, edit, override

**Workout**:
A training prescription structured into steps with durations and targets, ready to be executed on a device.
_Avoid_: Session, training, structured workout, plan

**Step note**:
The coach's cue for one stretch of a Workout, shown on the device when that step starts and on the step in the editor. It is taken from the coach's text, in the coach's language; when the coach wrote nothing for that stretch, the AI may write its own, which the editor labels "AI" until the athlete edits it.
The athlete reads "Notes & Coaching Cues" ("Notas e indicaciones").
_Avoid_: Description, comment, step name

**Activity**:
The record of what the athlete actually did.
_Avoid_: Session, completed workout, recorded activity

**Template**:
A Workout kept to be reused on other Days.
_Avoid_: Library item, saved workout

### Routes

**Route**:
A path on real roads that an athlete can ride from start to end, kept with a description of its terrain. An athlete's Routes have no collective name: the athlete reads "Your routes" ("Tus rutas").
_Avoid_: Course, track, itinerary, route library

**Known route**:
A Route the athlete has already ridden at least once, as the athlete says. Every Stretch of a Known route counts as known.
The athlete reads "Known" ("Conocida").
_Avoid_: Familiar, favourite, done

**Stretch**:
A continuous part of a Route with one character of its own, such as a climb or a descent.
The athlete reads "Stretch" in English and "Tramo" in Spanish.
_Avoid_: Segment, section

**Terrain trait**:
One characteristic of a Route or a Stretch, taken from a closed list, such as a sustained climb, tight turns or low traffic. Some are worked out from the Route itself and others are stated by the athlete.
The athlete reads "Trait" in English and "Rasgo" in Spanish.
_Avoid_: Tag, label, relief, topography, feature

**Terrain demand**:
What the training of a Day asks of a Route: how long it should take and which Terrain traits it needs.
_Avoid_: Requirement, brief, criteria, filter

### What the athlete reads

A Workout shows exactly one of three states, and nothing else about its internals:

**To prepare**:
There is a Coaching Activity or a draft for the Day, and no Workout that a device could execute yet.
_Avoid_: Raw, pending, unstructured

**Ready**:
The Workout is complete and can be sent to the watch.
_Avoid_: Structured, planned

**On the watch**:
The Workout has been sent and the Platform holds it for that Day. If it was edited afterwards, the athlete sees one notice: it changed since it was sent.
_Avoid_: Pushed, synced, scheduled, stale, modified

Before an Export to a format that cannot carry everything, the athlete reads one more notice:

**Loss notice**:
What the Kaiord App tells the athlete before an Export to a format that cannot carry all of their data: exactly what will be lost. An Export to KRD never shows one, because KRD loses nothing.
_Avoid_: Warning, compatibility warning, data-loss alert

A Connection either works, in which case no notice is shown, or shows one of four fixes, each with a single wording shared by the Kaiord App and the extensions: **Install**, **Update**, **Sign in to** the Platform, **Try again**. A cause that was not verified is never stated: when it is not known, the notice says the Platform is not answering and the fix is Try again.

One verb per goal:

**Create**: start a new Workout. _Avoid_: Add, new
**Add**: put a Route into the athlete's Routes from a file. Used for Routes only. _Avoid_: Import, upload, create
**Schedule**: place a Workout or a Template on a Day. _Avoid_: Plan, set
**Send**: put a Workout on the watch. _Avoid_: Push, upload, export
**Save as template**: keep a Workout as a Template. _Avoid_: Save to library
**Match**: pair a Coaching Activity with a Workout or an Activity. _Avoid_: Link
**Suggest**: propose Routes that fit the training of a Day, taken from its Coaching Activity when there is one and from its Workout otherwise. _Avoid_: Match, recommend, pair
**Connect**: authorise a Connection to a Platform. _Avoid_: Link, pair
**Import**: bring data into the Kaiord App, where it is kept on the athlete's device and appears on its Days. _Avoid_: Upload, load, sync
**Export**: take data out of Kaiord as a file. _Avoid_: Download, send, back up

### Data

**KRD**:
The canonical representation every piece of training and health data is converted into and out of: what the athlete planned, what they did, their notes and their health. It is a public, versioned standard with its own specification, schema and format version, separate from the versions of the Kaiord SDK; a KRD file stays readable forever, even if Kaiord disappears. Kaiord is its reference implementation.
_Avoid_: Kaiord format, open standard, interchange format, internal model

**Full export**:
Everything Kaiord holds for an athlete, taken out at once as KRD: what they planned, what they did, their notes and their health. It loses nothing.
_Avoid_: Backup, takeout, dump, archive, data export

**Platform export**:
The athlete's own data as a Platform hands it over when asked, such as Garmin's "Export your data": a ZIP or a folder of FIT, TCX or ZWO files. Kaiord reads it whole; the extensions are a shortcut to the same data.
_Avoid_: Takeout, dump, bulk import, archive

**Convert only**:
Turning data from one format into another without importing it: the input goes in, the output comes out, and nothing stays in the browser. The athlete chooses between Convert only and Import.
_Avoid_: Pass-through, quick convert, stateless mode, temporary import

**Round-trip**:
Converting data from a format into KRD and back with every value preserved within the declared tolerances.
_Avoid_: Lossless, zero data loss

### External services

Connection, Connector, Tool, Trace and Authority are shared words: they mean here what they mean in every other project of the same author, and are defined once for all of them. The definitions below restate them in Kaiord's terms.

**Platform**:
An external service that holds an athlete's data, such as Garmin Connect, WHOOP, TrainingPeaks, Train2Go or Tanita.
_Avoid_: Integration, provider, service

**Provider**:
The language-model service an athlete configures in the Kaiord App with their own key. Never used for a Platform.
_Avoid_: AI vendor, model service

**Session**:
The athlete's authenticated login on a Platform, in their own browser.
_Avoid_: Using "session" for a Coaching Activity or a chat conversation

**Connection**:
An athlete's authorised link to one Platform. It belongs to one athlete and is never shared.
_Avoid_: Integration, account link, credential, token

**Connector**:
What reads and writes an athlete's data on one kind of Platform, through a Connection. There is one per Platform.
_Avoid_: Integration, plugin, sync, client

**Bridge**:
A browser extension that lends a Connector the athlete's Session on one Platform. The athlete never reads this word: each one is called "Kaiord for" its Platform, and "extension" when a noun is needed.
_Avoid_: Integration, connector, plugin, "the Kaiord extension" (there are five)

**Authority**:
The Platform that decides the value of a kind of data when more than one reports it.
_Avoid_: Routing, source policy, source of truth, master

### Assistant

**Tool**:
One read or action the assistant may take, with its limits. A Tool that changes anything waits for the athlete to confirm it.
_Avoid_: Skill, plugin, function

**Trace**:
The record the Kaiord App keeps, on the athlete's device, of what a run of the assistant did: what, when, with what result and at what cost.
The athlete reads "Trace" in English and "Traza" in Spanish.
_Avoid_: Log, usage event, telemetry, "registro"

**Evaluated model**:
A model whose stored eval results on the Kaiord App's tasks passed. Any other model is offered, marked "not evaluated" ("no evaluado").
_Avoid_: Certified, supported, recommended
