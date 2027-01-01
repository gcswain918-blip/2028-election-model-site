# Site 42 features: what Claude's build must keep

Publishing can add feeds, redirects, share images, and SEO files. It cannot
rebuild the site UI. These Site 42 features have to survive in `newsite/`.

| Feature | Site 42 | Who keeps it |
|---|---|---|
| Election Night | `site/night.js`, night data | **Claude's build.** Carry over as is: simulated 2028 nights, your scenario, 2027 preview, 2020/2024 replays, President + Senate + House, county/seat maps, shift arrows, surprise headline, candidate profiles, Play any future, joint needle. |
| Self-hosted fonts | Public Sans, Big Shoulders Display, OFL | **Claude's build.** Publishing's fixture already self-hosts the same files. No Google Fonts. |
| Privacy note | Footer: no trackers, no cookies, self-hosted fonts | **Claude's build.** |
| Site-wide search | S50 dialog, Ctrl/Cmd+K | **Claude's build.** |
| Freshness strip | S5, model version, as-of, next update | **Claude's build.** Publishing writes `data/desk/version.json` from the release manifest. |
| Why it moved | `#why-it-moved` | **Claude's build.** Route `/why-it-moved/`. Data: `attribution.json`. |
| RSS feed and calendar | `feed.xml`, `calendar.ics` | **Publishing writes these** from `changelog.json` and `receipts.json` if needed. Claude may write richer feeds; publishing currently replaces them for consistency. |
| Site release notes | S20 / changelog | **Claude's build.** |
| Single-file fallback | `site-single` build | **Claude's build.** Keep a one-file fallback. Embedded `__SITE_VERSION__` must not carry `site_sha256`. |
| Tipping-point captions | "most often casts the deciding vote in the simulations"; "Two ways to name the tipping state" | **Claude's build.** |
| Kalshi strip | outbound links only | **Claude's build**, plus publishing's compiled `market_links.json`. |
| Historical 2026 Brier | `0.1117` | **Publishing keeps it** in desk JSON. Claude's pages should still show it where Site 42 did. |

The labeled fixture implements stand-in routes and stubs for these features so
the pipeline can be tested before `newsite/` lands. The fixture is not the
Site 43 design.
