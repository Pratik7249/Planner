# Original sections, shared navbar, sky picker and sounds — cumulative patch

Apply over the project from `2027 planner.zip`, with or without the previous patches. The supplied `Focus 2027.html` is the source reference; its original input file is untouched.

## Apply

Stop the running server. Extract this ZIP into the project root, preserving paths and overwriting the included files. Install existing dependencies with `npm ci` if needed, then run:

```sh
npm run build
npm start
```

For development: `npm run dev`. Rebuild the old `out/` folder; it is generated and intentionally not included in this source patch. No dependencies or package configuration changed.

## Requested changes

- One shared navbar for all five sections: Today, Week, Year, Vision, Money. The same header component and position remain mounted across navigation. Content scrolls below it; individual views do not render competing headers.
- Week and Year use the actual renderers from the supplied original HTML, including the original weekly reviews, journal/habit sections, calendar interactions, month plans, dates, roadmap and year calendar. Tests compare hashes of these renderers to the supplied source rather than claiming a visual approximation.
- Money uses the original jar-card illustrations and editors, Add a jar, the monthly investing card with its month chart/checks, and Safety net. Existing single savings balances migrate to a Savings jar; screenshot sample amounts are not fabricated as personal data. New jars, recurring investment amounts and safety items are editable. Six jars fit in a desktop row, with responsive layouts on smaller screens.
- The original Pick your sky thumbnail picker is available from every section. It changes the illustrated sky palette while the surrounding UI stays dark and green. The glass UI/theme selector remains removed.
- Sound controls offer Off, Interface sounds, Waves, Rain and Music. Audio defaults to Off on a fresh install and starts through user interaction. The sound/ambient/music implementation is from the user-provided original HTML. Browser autoplay restrictions still apply after reload; choose a sound again if necessary.
- Gym is removed from Vision. Training remains in Today’s Body and mind, as previously requested; stored workout records are not deleted from backups.
- India trips is directly below Goals. The future-self letter is retained below the travel section.
- Today keeps the reviewed landscape header, embedded fonts, habits, capture, Body and mind, Top 3, reflection, timeline and Google Calendar integration.

## Data and implementation

The reviewed Today document and the original reference sections are isolated same-origin documents under a shared Next.js shell. This lets Week and Year retain the source renderers and prevents their CSS from moving the navbar or restyling other sections. The reference document remains mounted for sound continuity; only its active section or control dialog is shown.

State bridges validate origins/sources and synchronize records with the existing planner. Reference month plans, investing, jar and safety records are included under `reference` in the existing saved data/backups. Existing Week blocks and Today activity feed the original Week/Year views; edits return to the shared planner. Imported Google events from Today are passed into the original Week view as read-only external calendar entries. Google authentication still occurs in Today using your configured OAuth client ID.

Original reference data is namespaced separately from the untouched uploaded HTML. Existing personal balances and other saved data are retained; no sample-year switch is silently enabled. The original visual/audio source attribution remains in source comments. Fonts and their licenses are bundled.

## Validation

- Strict TypeScript checks passed.
- Next.js production build/static export passed.
- `node tests/today-update.test.mjs` verifies existing data preservation and Today/state integration.
- `node tests/original-sections.test.mjs` checks original Week/Year/jar/investing renderer hashes, JavaScript syntax, sky/sound control presence and reference-record synchronization.
- Live OAuth and audio playback were not exercised in a browser for this revision. No browser preview was opened, as requested. Review locally after rebuilding.

See `GOOGLE_CALENDAR_SETUP.md` for the existing one-time OAuth setup. `PATCH_MANIFEST.json` lists all included changes.

## Backup and scrollbar update

- Scrollbar tracks and thumbs are hidden in the planner, sky picker and both embedded views. Wheel, touch and keyboard scrolling remain enabled.
- The header now has a Backup button without changing the main navigation position.
- Download backup exports the full planner, including Today, original Week/Year/Money records, sky preferences, goals and India trips, as versioned JSON.
- Save in browser stores a named snapshot in IndexedDB. Load backup file validates JSON and offers Restore or Store without restoring. Saved snapshots can be loaded, downloaded or deleted.
- Restore first stores a separate “Before restore” snapshot. If storage fails, restoration stops and shows the error. Full backups replace planner data; Today-only and original Focus backups merge their supported records. Existing plain planner JSON exports are supported too.
- Browser saves belong to the current device/browser/site origin. Clearing site data removes them. Download JSON copies for durable backups or moving to another device. Google OAuth access tokens live only in memory and are not exported.
- Validation: TypeScript, backup format/restore checks, existing Today synchronization checks, original renderer hash checks, and production static build. No browser preview or live Google Calendar write was performed.
