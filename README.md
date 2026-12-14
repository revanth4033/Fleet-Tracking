# Fleet Tracking — UI prototype

A clickable, front-end-only prototype of a GPS fleet-tracking web app. Use it as the visual and interaction spec. Each page is one self-contained HTML file (HTML, CSS and vanilla JavaScript), with no build step and no backend.

## Routes

| URL | File | What it is |
|---|---|---|
| `/` | `site/index.html` | **Current layout.** Fleet list on the left, the map, and a bottom panel for the selected asset (Live · Graph · Messages). |
| `/old` | `site/old.html` | **Earlier layout**, kept for comparison. Same app with a right-hand detail panel. A small "Old layout · View current" link in its top bar goes back to `/`. |

Both versions keep their saved UI state (map position, column choices) separately in the browser.

## Running it locally

Open `site/index.html` in a browser, or serve the folder:

```bash
cd site && python3 -m http.server 8080
```

Then open http://localhost:8080 for the current layout and http://localhost:8080/old.html for the earlier one. The extensionless `/old` route only works on Vercel.

## Using the prototype

- **Sign in** with any username and password. The demo account is an Administrator with its own fleet of 16 assets.
- **Control panel:** use the gear icon in the top bar (administrators only). It has accounts, assets, unregistered assets, default alert rules and server settings. "Log in as user" previews the app as a customer account.
- **Settings:** click the avatar in the top bar for the account's assets, alert rules, command templates, KML layers, SMS gateway, user interface preferences, my account and sub accounts.
- **Notifications:** use the bell in the top bar. A few live alerts pop up in the top-right corner over the first couple of minutes after sign-in.
- **Data is fake and fixed:** the clock is pinned to 6 Nov 2026, 16:40 IST, and every asset, trip, event and account is generated in the page. Nothing is saved to a server; reloading resets everything.
- **The map is a schematic drawing,** not a real map. A map SDK (Google Maps, Mapbox, etc.) still needs to be wired in.

## Naming used throughout

- **Asset:** the tracked unit (the GPS device fitted to a vehicle). "Vehicle" is used only for the vehicle's own details (registration, make and model, VIN, vehicle battery).
- **Account:** a customer login. Accounts can be User, Viewer, Manager (dealer) or Administrator.

## Where things are in the code

Each HTML file has one `<style>` block, the markup, and one `<script>` block.

- **Design tokens** are CSS variables on `:root`: neutrals `--n*`, accent `--a*`, green `--g*`, red `--r*`, spacing `--s1…--s9`, and radii `--rx-*`.
- **App state** lives in one object, `st`, and `render()` redraws the live page.
- Comment banners such as `/* ================= admin control panel` and `/* ================= notifications` mark the main sections.
- Dropdowns and date/time inputs are restyled automatically by shared components (`DD`, `PK`).

## Notes for developers

Open points to settle before building these parts:

- **Map layer dropdown:** the top-right corner of the map, on the live map and on the "Follow in new window" page, has a **Map layer** dropdown (OpenStreetMap, Google, Bing, Mapbox, Yandex). The dropdown is a **placeholder**. It changes nothing until a map SDK replaces the schematic map. Wire it to the real basemaps.
- **Driver button (Assets → Asset details → Actions):** in the current production app this button does nothing. In the prototype it opens Settings → Drivers as a placeholder. **Decide what it should do**, for example open a window to assign or change the driver of that asset.
- **History tab, new in the design (the current production app doesn't have these):** after Show, the list has two views, **Route** (the timeline) and **Trips** (every trip in the period; clicking one draws it and plays it in the Graph tab). The Route view has an **Idle** row type (stopped with the engine on, at least as long as the Stops setting; it splits the drive around it) and a **type filter** (All, Drive, Idle, Parking, Event) that filters the list only: the map, totals and Export stay for the whole period. The bottom panel's Graph tab is now the speed chart only, at full width; the trip list moved to History → Trips. Idle needs ignition and speed per packet from the backend.
- **Settings → User interface → Data list → Position:** "Left panel" or "Bottom panel with icons". The current production app saves this setting but does not use it. In the prototype it is a **placeholder**: the readings always show in the bottom panel's Live tab. **Decide what "Left panel" should do.** The **Items** list below it works: unticked items disappear from the Live tab.
- **Schematic map:** the map is a drawing, not a real map. Positions, routes, zones and tails are drawn from fake data.

## Tools

`tools/layout-check.js` is a spacing and alignment checker used during design QA. Open the prototype's sign-in screen, then paste the file's contents into the browser console. It signs in, walks through every page and lists spacing problems, such as large gaps, dividers touching content, misaligned checkboxes and sideways overflow. An empty `R: []` means everything passed.

## Deploying

The repo is set up for Vercel (see `vercel.json`):

- Only `site/` is published.
- `cleanUrls` serves `old.html` at `/old`.
- Every page is sent with `noindex`, so search engines won't list it.

Connect the repository to a Vercel project; no build command is needed.
