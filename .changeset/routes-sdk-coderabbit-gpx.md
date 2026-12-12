---
"@kaiord/gpx": minor
---

The GPX reader now reads a document whose elements carry a namespace prefix (`<g:gpx xmlns:g="http://www.topografix.com/GPX/1/1">`): the prefix of the root element is taken as the GPX one, and an element with another prefix is still not read as GPX. A text whose elements do not nest (a closing tag that does not match the element it closes, an element left open, a closing tag with nothing open) is refused as `not_gpx` instead of being read into a course with its points in the wrong part of the path. The point limit counts a point only where it is read from, `trk`/`trkseg`/`trkpt` or `rte`/`rtept`: a file is no longer refused for `trkpt` elements inside `extensions`, and a stray `trkpt` outside a segment no longer lets too many route points reach the XML parser.
