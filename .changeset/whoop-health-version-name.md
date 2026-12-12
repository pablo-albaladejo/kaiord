---
"@kaiord/whoop": patch
---

Internal naming only: the WHOOP converters call the version they stamp on health payloads `HEALTH_VERSION`, as the other readers do; it is the payload version, not the KRD document version. Output is unchanged.
