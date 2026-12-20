# Your United

Open /your-united to choose a first season or pass a pair in the fragment, for example /your-united#since=1998-99&compare=2007-08. These are inclusive season windows through the latest published result. They do not assert that a supporter personally attended any games.

The page is built once from the canonical database. Every selectable season has an independent summary, computed in a reverse chronological pass. The bars use differences between adjacent cumulative windows. Win rates use match scores before shootouts. Honours use the same top-flight and cup definitions as the Elo timeline. Top scorers count named goal and penalty events. Partnerships count fixtures where both scored, including matches where they did not share minutes on the pitch. Ties use alphabetical display order. The longest-serving list uses latest recorded appearances from the starting season squad, including players who left and returned.

The initial season is saved under red-thread:first-season in local storage only on explicit selection. A shared link takes precedence without changing the saved choice. Forget removes the preference and clears both periods in the current view. Calendar dates stay in component state. Calendar navigation sends just month and day to the existing archive. The supporter_summary event carries only a comparison flag.

Run npm test for aggregation and input tests. After a full build run node scripts/check-archive-browser.mjs with Chrome or Playwright Chromium installed. The browser checks exercise both widths against the local export and make no production requests.
