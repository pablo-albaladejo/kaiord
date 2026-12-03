---
"@kaiord/gpx": minor
---

The GPX reader now works on the files athletes actually have. A file with no track is read from its route points (`rte`). Several tracks or segments are joined in file order with distance continuing across each join, and one warning says how many joins jump over 200 m. A point without elevation has no altitude. A file the reader cannot use is refused with a `GpxParsingError` whose `reason` is `not_gpx`, `too_large`, `too_many_points`, `too_few_points`, `coordinate_out_of_range` or `zero_length`; the size and point limits (`MAX_GPX_CHARACTERS`, `MAX_GPX_POINTS`) are checked before the XML is parsed. Content a course does not carry is reported through the logger as a lossy conversion, once per kind present: waypoints, per-point times, descriptions and metadata beyond the name, and extensions.
