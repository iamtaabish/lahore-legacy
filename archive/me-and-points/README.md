# "Me" page, points, ranks and badges (archived)

Taken off the site on 18 December 2026. Most visitors come for a short
look, so the points counter, ranks, badges and the personal "Me" page got
in the way. The code is kept here for reference. Nothing in this folder is
deployed (see `/.vercelignore`), and the live site does not load any of it.

## What is still on the site

- Place quizzes (pass 2 of 3 to get a ✓ "Stamp earned") on each place's
  full-story page.
- "I've been here" on each place page (one tap, with Undo).
- The map, whose pins still show which places you have opened, passed or
  visited. It took the Me page's place in the nav: Explore · Plan · Events · Map.
- Old `#/me` links open the map.
- Progress is still saved in the browser (`LL.Progress` in `js/ui.js`,
  status helpers in `js/game.js`).

## What is here

| File | What it is | Where it lived |
|---|---|---|
| `js/game.js` | Full game layer: points table, ranks, badges, `points()`, `rank()`, `check()`, plus the status/distance helpers the site still uses | `/js/game.js` (now trimmed to the helpers) |
| `js/fx.js` | Reward moments: floating "+25", passport-stamp slam, badge unlock card, rank-up banner, confetti | `/js/fx.js` (now confetti only) |
| `js/app-me-and-points.js` | From `js/app.js`: header with the points pill, badge nudge, "I've been here" with GPS check-in and points, the original Me page (rank, badges, points table) and its later simple version | `/js/app.js` |
| `js/i18n-strings.diff` | UI strings removed from `js/i18n.js` | `/js/i18n.js` |
| `css/me-and-points.css` | Styles for the pill, ranks, badges, pop-ups and the Me page | `/css/style.css` |

The last commit with everything in place is `7c54678` (points) and
`9b1d5dd` (simple Me page). `git show 7c54678:js/app.js` gives the whole
file as it was.

## To bring it back

1. Put `js/game.js` and `js/fx.js` back over the trimmed versions.
2. Copy the functions from `js/app-me-and-points.js` back into
   `js/app.js` (replace `header()` and `beenBox()`, add `badgeNudge()`
   and `mePage()`), and add the route
   `else if (r.page === "me") mePage();` in `render()`.
3. In `index.html`, change the Map tab back to
   `<a href="#/me" data-r="me" id="nav-me">Me</a>` and add
   `<a class="pill" id="progress-pill" href="#/me"></a>` inside
   `<div class="top__right">`.
4. Re-add the strings from `js/i18n-strings.diff` and the styles from
   `css/me-and-points.css` (the pop-up styles go at the end).
5. Add `badges: {}` handling and `earn(badge)` back to `LL.Progress` in
   `js/ui.js` (see `git show 7c54678:js/ui.js`).
6. Rebuild: `node tools/build.mjs`.
