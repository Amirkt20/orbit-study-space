# Orbit

A study space with a focus timer, course notes, tasks, a weekly planner, study insights, rankings, spaced flashcard review, exam planning, 60 live scenes and 33 instrumental recordings. The application interface is in English.

[Open Orbit](https://orbit-study-space.pages.dev/) · [Run locally](#run-locally) · [Cloudflare Pages](#cloudflare-pages)

## See Orbit in action

[![A focus session in Orbit, from Amsterdam Dusk to Blue Note Loft and Koi Garden](./orbit-preview.webp)](https://orbit-study-space.pages.dev/orbit-demo.mp4)

[Watch the 720p demo](https://orbit-study-space.pages.dev/orbit-demo.mp4) · [Download the MP4](https://raw.githubusercontent.com/Amirkt20/orbit-study-space/main/assets/orbit-demo.mp4)

This 21-second silent walkthrough shows how to start a focus timer, switch scenes, play jazz or classical music and enter focus view. [Try it live](https://orbit-study-space.pages.dev/) to hear the recordings.

## Start studying

Open the live site and choose **Sign in → Create account** to join the shared leaderboard. Guest sessions stay on your device. Your username and recorded focus time appear in rankings after you sign in and save a session.

1. Choose **Courses**, create a course and add a lecture as a task. Select that lecture under YouTube recommendations to see matching videos.
2. Select the course from the timer, or use the play control next to a task. Choose a scene and optional sound. Start a session with **Start focus** or the space bar.
3. Press **Pause** when you step away. Resume when you return. The check button saves a partial session. Reset discards it after confirmation.
4. A full session is recorded automatically. Default focus and break lengths are 25, 5 and 15 minutes. A long break follows four completed sessions. Change these settings and your daily goal under the sliders. An unattended break never starts another focus session.
5. Check off a task to remove it. Undo is available briefly. Open **Insights** to see a daily goal, weekly totals, a streak, recent sessions and CSV export.
6. Press **F** for a quieter view. **Esc** dismisses a dialog or exits focus view. The quote changes every fifteen minutes while the page is open.

## Review and exam prep

Open **Review** or press **R**. The seven stars show the last week of recorded focus, with one star per day. Select a course to narrow the chart, due cards, upcoming exams and suggested task to that subject. Use **Focus now** to start the suggested task.

- **Flashcards** lets you write your own questions or paste up to 100 lines at once. Separate the question and answer with a tab or a vertical bar. You can also create a card from the prompt after saving a focus session.
- **Review** hides each answer until you reveal it with Space. Use **Again** (1) for a ten-minute retry, **Good** (2) to advance one step or **Easy** (3) to advance two. The steps are 1, 3, 7, 14, 30 and 60 days. Each round covers the cards due when you started it. **Practice all** leaves the schedule unchanged.
- **Exams** accepts a date and an optional list of topics. Each line becomes a task. The first is scheduled today and the last on the day before the exam, with intervening topics spaced evenly. A single topic or a same-day exam starts today. Open an exam to change its date and select **Reschedule remaining topics** to move unfinished work. Removing an exam keeps its tasks.

Signed-in accounts sync flashcards and exam plans along with course settings. Guest data stays in the browser. Deleting a course moves its flashcards and exams to General study.

## Scenes and sounds

Choose **Scenes → New** to explore 20 more settings, including Tehran by Night, Kyoto After Rain, Mars Approach, Wisteria Walk and Aurora Lodge. **Originals** contains the earlier 40. Search by name, star favorites or use **Surprise me** to jump to a different scene. Turn on **Change scene each focus session** to rotate through favorites or the full gallery if you have no favorites. These preferences stay in your browser. **Motion** respects your device’s reduced-motion preference until changed. Adjust **Dim** to make the timer easier to read.

Choose **Courses → Edit course** to assign a scene and a track to a subject. A new focus session uses that scene in place of rotation and starts the chosen music if the player is idle. Resuming a paused timer keeps your current setup.

Choose **Sounds → Music** and play a track from a collection to keep listening to that collection. Select **All** for the full 33-track playlist. The player advances automatically and wraps at the end. Use the arrows to skip, pause and resume from the same position, or select **Repeat one**.

| Collection | Tracks | What you’ll hear |
| --- | ---: | --- |
| Jazz | 10 | Early jazz, from the Original Dixieland Jazz Band to King Oliver and Bix Beiderbecke. Some vintage recordings have audible surface noise. |
| Classical | 10 | Solo piano, chamber music and orchestral works by Beethoven, Vivaldi, Chopin, Dvořák and others. |
| Originals | 13 | The previous collection of piano, guitar and orchestral music. |

**Ambience & files** includes three offline soundscapes and a local file picker.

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
| Feature views | `web/features/` | Courses, tasks, planner, flashcards, exams, focus, insights, leaderboard, settings, sound and video matching |
| Scene rendering | `web/scenes/` | Shared animation clock, scene registry, effects and orbital renderer |
| Data | `web/store.js` | Guest and offline accounts, authenticated API transport |
| Server | `worker/router.js`, `worker/ranking.js`, `worker/pages-entry.js` | Profiles, sessions, validation, ranking queries and Pages routing |
| Local adapter | `server/` | Node HTTP, SQLite and migrations |
| Tests | `test.mjs`, `tests/` | Timer transitions, data separation, rankings, generated views, actions and Pages integration |

### Add a scene

Add a WebP image to `assets` with a short identifier as its filename. Implement the drawing function in a new JavaScript file under `web/scenes`. Register the identifier, title and factory in `registry.js`. The factory receives a 2D context, CSS viewport width, height and an image-to-screen coordinate mapper. It returns a drawing function that accepts elapsed seconds. The shared engine handles frame scheduling, motion preferences, hidden tabs and viewport changes. Set `fresh: true` to include a scene under **New**. The gallery uses a single 10 × 6 sheet of 320 × 180 thumbnails in `assets/gallery.webp`. Its row order follows `galleryIds` in the registry. Scenes outside the sheet use a lazy-loaded thumbnail automatically. Update tests for the new scene count. The build embeds images in the offline edition and generates cacheable versioned media URLs in the server edition.

### Add a feature

Add a file to `web/features`. Register a unique command in `actions`, bind the control with `data-do` and register forms in `forms`. Escape user text with `esc`. Use `change` for course or plan updates and `commit` for timer commands. The assembler loads feature files before event registration. Add defaults and backward-compatible validation to `web/core.js` for new persisted fields. Add a new numbered SQL file in `drizzle` for schema changes. Keep earlier migrations intact and append migration metadata for hosted builds.

### Timing and rankings

Only running focus intervals count. Half-open intervals split correctly at midnight. Sessions with breaks or pauses contribute only their study segments. Full sessions are finalized on the next timer tick, including after a page is reopened. The page needs to be active for immediate chimes. The server stores UTC daily totals in the same transaction as the session. For local date boundaries, it calculates exact overlaps on partial UTC days. Rankings use the viewer’s timezone, Monday weeks, calendar months and calendar years. Results are paginated in groups of 25 and equal times share a rank. The recent history API currently returns up to 10,000 sessions per account. Before operating at large public scale, measure peak traffic, tune rate limits and introduce history pagination.

### Media and privacy

The 60 scenes use original artwork and procedural animation. Planet distances, periods and sizes are compressed for visibility. The course library matches 85 curated YouTube links by course title, description and lecture. The match runs locally. For topics without a match there are lecture and worked-example searches. Opening a search sends the selected course and task titles to YouTube. Course descriptions are excluded from search URLs. External videos and instrumental tracks require internet access and may change or become unavailable. Rain, surf and brown noise work offline. You can also choose an audio file from the device. It is never uploaded.

### Recording credits

The player streams public domain and CC0 recordings from Wikimedia Commons. Each link opens the recording credits and license information.

#### Classic jazz

- [Somebody Loves Me · Paul Whiteman Orchestra · 1924](https://commons.wikimedia.org/wiki/File:Somebody_Loves_Me-Victor_19414-Paul_Whiteman_Orchestra.mp3) · 2:34 · Public domain
- [Copenhagen · Bix Beiderbecke & The Wolverines · 1924](https://commons.wikimedia.org/wiki/File:BixBeiderbecke-Copenhagen.ogg) · 2:31 · Public domain
- [Krooked Blues · King Oliver’s Creole Jazz Band · 1923](https://commons.wikimedia.org/wiki/File:King_Oliver%27s_Creole_Jazz_Band--_%22Krooked_Blues%22_%281923%29.ogg) · 2:55 · Public domain
- [Rhapsody in Blue · Gershwin & Paul Whiteman Orchestra · 1924](https://commons.wikimedia.org/wiki/File:1st_recording_of_Rhapsody_In_Blue_-_Paul_Whiteman_Orch._and_George_Gershwin_piano_%281924_version%29.ogg) · 9:06 · Public domain
- [Jazz Me Blues · Original Dixieland Jazz Band · 1921](https://commons.wikimedia.org/wiki/File:OriginalDixielandJassBand-JazzMeBlues.ogg) · 2:59 · Public domain
- [The Charleston · Golden Gate Orchestra · 1925](https://commons.wikimedia.org/wiki/File:Charleston_%281925%29_-_Edison_51542-R.ogg) · 4:08 · Public domain
- [Hot Lips · Paul Whiteman Orchestra · 1922](https://commons.wikimedia.org/wiki/File:Hot_Lips.ogg) · 3:13 · Public domain
- [Livery Stable Blues · Original Dixieland Jazz Band · 1917](https://commons.wikimedia.org/wiki/File:ODJB_Livery_Stable_Blues_1917.ogg) · 3:10 · Public domain
- [Dixie Jass Band One-Step · Original Dixieland Jazz Band · 1917](https://commons.wikimedia.org/wiki/File:OriginalDixielandJassBand_DixieJassBandOneStep1917.ogg) · 2:35 · Public domain
- [Tiger Rag · Original Dixieland Jazz Band · 1918](https://commons.wikimedia.org/wiki/File:Tiger_Rag_ODJB.ogg) · 3:05 · Public domain

#### Classical

- [Für Elise · Beethoven · Gaodifan](https://commons.wikimedia.org/wiki/File:FurElise.ogg) · 2:57 · Public domain
- [Mandolin Concerto in C major · Vivaldi · The Milan Baroque Soloists](https://commons.wikimedia.org/wiki/File:Antonio_Vivaldi%2C_Mandolin_Concerto_in_C_major%2C_RV_425.ogg) · 8:20 · Public domain
- [Gymnopédie No. 3 · Satie · Teknopazzo](https://commons.wikimedia.org/wiki/File:Gymnop%C3%A9die_no.3.ogg) · 2:36 · CC0
- [Waltz in A minor, Op. 34 No. 2 · Chopin · Luke Faulkner](https://commons.wikimedia.org/wiki/File:Chopin_-_Waltz_op._34_no_2.ogg) · 5:03 · CC0
- [Prelude in B minor · Bach / Siloti · Felipe Sarro](https://commons.wikimedia.org/wiki/File:Bach-Siloti%2C_Prelude_in_B_minor_%28J._S._Bach%2C_arranged_Siloti%29%2C_arrangement_of_Prelude_in_E_minor_BWV_855a.ogg) · 4:26 · CC0
- [In the Steppes of Central Asia · Borodin · Musopen Symphony Orchestra](https://commons.wikimedia.org/wiki/File:Alexander_Borodin_-_In_The_Steppes_Of_Central_Asia.ogg) · 7:38 · CC0
- [Nocturne in C minor, Op. posth. · Chopin · Diana Hughes](https://commons.wikimedia.org/wiki/File:Chopin_Nocturne_21_in_C_minor_Posthumous_Diana_Hughes.ogg) · 3:13 · CC0
- [Chant du ménestrel · Glazunov · Musopen](https://commons.wikimedia.org/wiki/File:Alexander_Glazunov_-_chant_du_menestrel%2C_op._71.ogg) · 3:52 · Public domain
- [Introduction and Rondo Capriccioso · Saint-Saëns · Skidmore College Orchestra](https://commons.wikimedia.org/wiki/File:Camille_Saint-Saens_-_introduction_et_rondo_capriccioso%2C_op._28.ogg) · 9:21 · Public domain
- [Carnival Overture · Dvořák · US Air Force Band](https://commons.wikimedia.org/wiki/File:Antonin_Dvorak_-_carnival_overture%2C_op._92.ogg) · 10:56 · Public domain

#### Original collection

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
