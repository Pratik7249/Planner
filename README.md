# Daylight — personal planner

A local Next.js / React / TypeScript planner rebuilt around the uploaded reel: glass panels, daily sky palettes, a twelve-building habit skyline, goal stairs, and a savings elevator. All seven sections are retained.

## Run

Node.js 20 or newer:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. To build a portable static website:

```sh
npm run build
npm start
```

The ZIP also includes the prebuilt `out/` directory. Run `npm start` to view it without installing dependencies (Node.js is still required). Serve that directory over HTTP; do not open `index.html` through a file URL. `next start` is not used with static export.

## Included

- Today: date navigation, five editable habits, one skyline window per calendar day, water add/undo, independent task completion and deletion, daily reflection.
- Calendar: month navigation, day selection, persistent weekly intention and editable daily time blocks, week view and drag-to-reorder blocks.
- Goals: a unified goal selector, staircase completion, unlimited nested subgoals in the editor, editable title/target/unit, goal creation/deletion. Currency goals show an earnings jar and payment entry; the starting freelance target is ₹1 lakh.
- Savings: separate tab, animated savings elevator, deposits, undo, editable target, income and spending entries, deletion, cash remaining, decorative flow visualization. Savings deposits are tracked separately from cashflow; depositing does not automatically create an expense.
- Gym: Three.js muscle-group model with rotation and selection, workout split, muscle selections, exercise/sets/reps/weight, duration, notes, dated session history and deletion. This is a stylized 3D model, not a clinical anatomy model. Keyboard-accessible muscle buttons work independently of WebGL.
- India trips: geographic boundary data, a bundled 7,391-place primary list and a wider prefix-search catalogue of 558,037 populated places, custom city entry with coordinates, visited status and saved pins. Catalogue entries come from GeoNames and are not guaranteed exhaustive or error-free; see DATA-SOURCES.md. Custom coordinates are bounded geographically but are not reverse-geocoded.
- Year: skyline and calendar views, current/best streaks, habit consistency, every calendar day, links back to each date, summary of habits, workouts, goals, earnings, savings and visited cities. Year-filtered and lifetime metrics are identified.
- Investment tracking: invested/current values, gain/loss, and monthly investing checks, under Savings.
- Future-self letter under Year, with an intended read-on date and browser autosave.
- Full-screen focus timer with task label, configurable duration, start/pause/reset.
- Settings: 10 sky themes, non-destructive sample-year skyline preview, backup export.
- Browser autosave, JSON export/import. Recognized data from the attached project's `focus-2027-redesign` storage is migrated on first use; the old key is retained.

## Data

Data stays in the current browser. No account, server database or cross-device sync is included. Export backups before clearing browser data. Import replaces current data after confirmation. No fake income, workouts or visits are seeded. Initial goal steps and habit labels are editable starter suggestions.

## Design and scope

The supplied reel guides the skyline, stairs, glass surfaces and elevator. The linked day planner informs direct entry, calendar history and local backups. This is an original implementation, not the paid template's source. The shared conversation's local Next.js requirement is preserved. Desktop sections fit typical 1366×768 and larger displays; growing lists scroll inside panels. Small screens use a vertical layout to preserve readable controls.

## Map source

India feature from Natural Earth via https://github.com/datasets/geo-countries (public-domain geographical dataset). Boundary representation follows that dataset and is not an official Survey of India map. Geometry is bundled locally in `public/india.geojson`. Cashflow ribbon widths use spending amounts relative to income; labels and numeric totals are authoritative. A negative remaining balance is shown numerically without a negative-width ribbon.

The full shared conversation was read, including earlier feature lists. REQUIREMENTS.md maps the requests to the delivered interface.
