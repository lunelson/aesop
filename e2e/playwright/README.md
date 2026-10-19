# Visual snapshots with Playwright

Builds the fixture stories, then visits every story listed in `meta.json` and
compares a screenshot against the committed snapshot. It doubles as an e2e
suite and as an example of covering all stories with visual tests.

```sh
vp run build        # build the static app
vp run test         # compare snapshots (dev and prod)
vp run test:update  # accept new snapshots
```
