# Orbit

A study space with a focus timer, course notes, tasks, a weekly planner, study insights, rankings, 20 live scenes and 13 instrumental recordings. The application interface is in English.

[Open Orbit](https://orbit-study-space.pages.dev/) · [Run locally](#run-locally) · [Cloudflare Pages](#cloudflare-pages)

## Start studying

Open the live site and choose **Sign in → Create account** to join the shared leaderboard. Guest sessions stay on your device. Your username and recorded focus time appear in rankings after you sign in and save a session.

1. Choose **Courses**, create a course and add a lecture as a task. Select that lecture under YouTube recommendations to see matching videos.
2. Select the course from the timer, or use the play control next to a task. Choose a scene and optional sound. Start a session with **Start focus** or the space bar.
3. Press **Pause** when you step away. Resume when you return. The check button saves a partial session. Reset discards it after confirmation.
4. A full session is recorded automatically. Default focus and break lengths are 25, 5 and 15 minutes. A long break follows four completed sessions. Change these settings and your daily goal under the sliders. An unattended break never starts another focus session.
5. Check off a task to remove it. Undo is available briefly. Open **Insights** to see a daily goal, weekly totals, a streak, recent sessions and CSV export.
6. Press **F** for a quieter view. **Esc** dismisses a dialog or exits focus view. The quote changes every fifteen minutes while the page is open.

## Scenes and sounds

Choose **Scenes → New** to see Jellyfish Reef, Lantern River, Earthrise, Night Express, Fireside Cabin, Persian Courtyard, Above the Clouds, Jade Falls, Sahara Starlight and Lavender Hills. **Originals** keeps the original ten in one place. Motion follows your device’s reduced-motion preference until you change it. Adjust **Dim** to make the timer easier to read.

Choose **Sounds → Music** and select a recording. The playlist advances to the next instrumental automatically and wraps at the end. Use the arrows to skip, pause and resume from the same position, or select **Repeat one**. The first ten recordings add about 43 minutes of music. **Ambience & files** has offline sounds and a local file picker.

## Run locally

Use Node.js 22.13 or newer with built-in SQLite. There are no npm dependencies. From the repository root run

```sh
npm start
```

Open [the local app](http://127.0.0.1:4317). The start script builds the app and launches a local server. Press Control-C to stop it. On macOS you can also use `zsh Start-Orbit.command`. Accounts using the same server share its leaderboard. Local data stays separate from the live site.

For the standalone edition, run `node scripts/assemble.mjs` and open `dist/Orbit.html`. Use the same browser profile and file path between sessions. Private browsing and clearing site data can remove saved work. Offline rankings compare profiles in that browser only.

To self-host the Node server, use a persistent server and a TLS reverse proxy. Set `ORBIT_ORIGIN` to the canonical HTTPS origin without a trailing slash. Preserve the Host header when proxying. Configure `HOST`, `PORT` and `ORBIT_DB` if needed. Keep the database on a persistent private volume. The default database path is `data/orbit.sqlite`. Stop the local process before copying the complete data directory for a backup.

The server checks account ownership and uses a revision to guard against conflicting writes. It calculates focus time from server timestamps. Only names and total time are returned by the rankings API. Offline profiles use Web Crypto and browser storage. The standalone ranking is for personal use. All participants on the same computer can access that browser's storage. Use a unique password. There is no email recovery service.

## Cloudflare Pages

The live site uses direct uploads. A Git commit alone leaves the live site unchanged.

1. Run `npm run build:pages` from the repository root.
2. For a fresh D1 database, run `dist/Orbit-Database.sql` once. For an existing database, apply only pending migrations in `drizzle/`.
3. Use **only** the contents of `dist/pages/` for the Pages deployment. Keep `_worker.js`, `_routes.json` and `_headers` at the deployment root.
4. Bind the database to the Pages project as `DB`. Redeploy after adding or changing the binding.
5. Check that `/api/health` returns `{"ready":true}`. The repository contains the schema. Account and study records stay in D1.

## How to change Orbit

Edit the sources and rebuild. The build replaces `dist/` and generates `worker/index.js` from the web and API sources. The full verification command requires Bash and tests the local server and Pages adapter using temporary databases.

```sh
npm test
```

| Area | Source | Change here |
| --- | --- | --- |
| Layout | `web/index.html`, `web/styles/` | Shell, theme, dialogs, small screens |
| Timer rules | `web/core.js` | Pure state transitions, minute limits, breaks and scoring |
| Shell | `web/app.js`, `web/events.js` | Actions, forms, keyboard shortcuts, refresh and messaging |
| Feature views | `web/features/` | Courses, tasks, planner, focus, insights, leaderboard, settings, sound and video matching |
| Scene rendering | `web/scenes/` | Shared animation clock, scene registry, effects and orbital renderer |
| Data | `web/store.js` | Guest and offline accounts, authenticated API transport |
| Server | `worker/router.js`, `worker/ranking.js`, `worker/pages-entry.js` | Profiles, sessions, validation, ranking queries and Pages routing |
| Local adapter | `server/` | Node HTTP, SQLite and migrations |
| Tests | `test.mjs`, `tests/` | Timer transitions, data separation, rankings, generated views, actions and Pages integration |

### Add a scene

Add a WebP image to `assets` with a short identifier as its filename. Implement the drawing function in a new JavaScript file under `web/scenes`. Register the identifier, title and factory in `registry.js`. The factory receives a 2D context, CSS viewport width, height and an image-to-screen coordinate mapper. It returns a drawing function that accepts elapsed seconds. The shared engine handles frame scheduling, motion preferences, hidden tabs and viewport changes. Update tests for the new scene count. The build embeds images in the offline edition and generates cacheable versioned media URLs in the server edition.

### Add a feature

Add a file to `web/features`. Register a unique command in `actions`, bind the control with `data-do` and register forms in `forms`. Escape user text with `esc`. Use `change` for course or plan updates and `commit` for timer commands. The assembler loads feature files before event registration. Add defaults and backward-compatible validation to `web/core.js` for new persisted fields. Add a new numbered SQL file in `drizzle` for schema changes. Keep earlier migrations intact and append migration metadata for hosted builds.

### Timing and rankings

Only running focus intervals count. Half-open intervals split correctly at midnight. Sessions with breaks or pauses contribute only their study segments. Full sessions are finalized on the next timer tick, including after a page is reopened. The page needs to be active for immediate chimes. The server stores UTC daily totals in the same transaction as the session. For local date boundaries, it calculates exact overlaps on partial UTC days. Rankings use the viewer’s timezone, Monday weeks, calendar months and calendar years. Results are paginated in groups of 25 and equal times share a rank. The recent history API currently returns up to 10,000 sessions per account. Before operating at large public scale, measure peak traffic, tune rate limits and introduce history pagination.

### Media and privacy

The 20 scenes use original landscape artwork and procedural animation. Planet distances, periods and sizes are compressed for visibility. The course library matches 85 curated YouTube links by course title, description and lecture. The match runs locally. For topics without a match there are lecture and worked-example searches. Opening a search sends the selected course and task titles to YouTube. Course descriptions are excluded from search URLs. External videos and instrumental tracks require internet access and may change or become unavailable. Rain, surf and brown noise work offline. You can also choose an audio file from the device. It is never uploaded.

### Recording credits

The player streams public domain and CC0 recordings from Wikimedia Commons. Each link opens the recording credits and license information.

- [Nocturne in E-flat · Chopin · Peter Johnston (Musopen)](https://commons.wikimedia.org/wiki/File:Chopin_Nocturne_No._2_in_E_Flat_Major%2C_Op._9.ogg) · 4:19 · CC0
- [Spanish Romance · Anonymous · Jim Greeninger (Musopen)](https://commons.wikimedia.org/wiki/File:Romance_An%C3%B3nimo_%28Jeux_interdits%29.ogg) · 2:47 · CC0
- [Morning Mood · Grieg · Musopen Symphony Orchestra](https://commons.wikimedia.org/wiki/File:Musopen_-_Morning.ogg) · 3:49 · Public domain
- [Goldberg Variations · Aria · Bach · Kimiko Ishizaka](https://commons.wikimedia.org/wiki/File:Goldberg_Variations_01_Aria.ogg) · 5:00 · CC0
- [Moonlight Sonata · Adagio · Beethoven · Paul Pitman (Musopen)](https://commons.wikimedia.org/wiki/File:Ludwig_van_Beethoven_-_sonata_no._14_in_c_sharp_minor_%27moonlight%27%2C_op._27_no._2_-_i._adagio_sostenuto.ogg) · 5:36 · Public domain
- [Gran Vals · Tárrega · Joni Ikäläinen](https://commons.wikimedia.org/wiki/File:Francisco_T%C3%A1rrega_-_Gran_Vals.ogg) · 3:02 · CC0
- [Träumerei · Schumann · Musopen](https://commons.wikimedia.org/wiki/File:Robert_Schumann_-_scenes_from_childhood%2C_op._15_-_vii._dreaming.ogg) · 3:23 · Public domain
- [Raindrop Prelude · Chopin · Giorgi Latsabidze](https://commons.wikimedia.org/wiki/File:Chopin_Prelude_Op_28_N_15_Giorgi_Latsabidze_performs.ogg) · 5:14 · Public domain
- [Intermezzo in A major · Brahms · Musopen](https://commons.wikimedia.org/wiki/File:Johannes_Brahms_-_klavierstucke%2C_op._118_-_ii._intermezzo.ogg) · 5:28 · Public domain
- [Peer Gynt · Åse’s Death · Grieg · Musopen Symphony Orchestra](https://commons.wikimedia.org/wiki/File:Peer_Gynt_Suite_No._1%2C_Op._46_-_II._Aase%27s_Death.ogg) · 4:34 · CC0

Original piano selection (CC0)

- [Gymnopédie No. 1, Erik Satie, Teknopazzo](https://commons.wikimedia.org/wiki/File:Gymnopedie_No._1..ogg)
- [Prelude in C major, J. S. Bach, Kimiko Ishizaka](https://commons.wikimedia.org/wiki/File:Kimiko_Ishizaka_-_Bach_-_Well-Tempered_Clavier,_Book_1_-_01_Prelude_No._1_in_C_major,_BWV_846.ogg)
- [Gnossienne No. 1, Erik Satie, Jaan Patterson](https://commons.wikimedia.org/wiki/File:Jaan_Patterson_-_05_-_Gnossiennes_No1_ric_Alfred_Leslie_Satie.ogg)

Lucide icon license and attribution are in `assets/lucide-LICENSE.txt` and embedded in the HTML.

## License

The code and the scene artwork are free to use under the [MIT License](LICENSE). The recordings and the Lucide icons are other people's work and keep the licenses named above.
