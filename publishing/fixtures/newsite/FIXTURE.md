# FIXTURE — not Claude's Site 43

This folder is a **labeled stand-in** for `newsite/build.py`.

`newsite/` was missing when the publishing pipeline was built (checked on
`v0.19`, `main`, and `v0.19-handoff`). The publishing task does not write
Claude's site. This fixture implements the documented interface in
`publishing/INTERFACE.md` so the pipeline, gates, share images, redirects,
and browser tests can run end to end.

When Claude lands `newsite/build.py`, the pipeline uses that script and
ignores this fixture unless `--force-fixture` is passed.

The fixture:

- reads only the release folder
- writes a static site with a page for every state and race
- shows only numbers from the release bundle
- includes Site 42 carry-over stubs listed in `publishing/FEATURES.md`
- is clearly marked `FIXTURE` in the page banner
