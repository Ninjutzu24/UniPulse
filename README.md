<div align="center">

<img src="docs/logo.png" alt="UniPulse logo" width="96" />

# UniPulse

**A 3D map of student events in Timișoara: discover what is happening, find people to go with, and get there.**

[![Live demo](https://img.shields.io/badge/Live%20demo-ducaneseriosul.online%2Funipulse-3F6152?style=for-the-badge)](https://ducaneseriosul.online/unipulse/)

![JavaScript](https://img.shields.io/badge/JavaScript-ES2023-F7DF1E?logo=javascript&logoColor=black)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20%7C%20D1%20%7C%20Durable%20Objects-F38020?logo=cloudflare&logoColor=white)
![MapLibre](https://img.shields.io/badge/MapLibre%20GL-3D%20map-396CB2)
![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?logo=pwa&logoColor=white)
![Tests](https://img.shields.io/badge/tests-node%3Atest-339933?logo=nodedotjs&logoColor=white)

<img src="docs/screenshots/hero.jpg" alt="UniPulse on desktop and mobile" width="100%" />

</div>

## About

Students in Timișoara find events scattered across Instagram posts, WhatsApp groups and separate university websites. Even after finding an event, two questions remain: *who do I go with?* and *how do I get there?*

UniPulse puts student events (hackathons, workshops, career fairs, conferences, meetups, sports and culture) on one interactive 3D map of the city. Every event sits on the building where it happens, with a link to the official page. Students can join an event, team up for hackathons, talk with other participants and find their way to the exact room on campus.

UniPulse was built for a student startup competition and is live at **[ducaneseriosul.online/unipulse](https://ducaneseriosul.online/unipulse/)**. The interface is in Romanian.

## Features

| | |
|---|---|
| 🗺️ **3D city map** | Buildings extruded to their real height (OpenStreetMap), pins on the exact building, clustering, 3D/2D toggle, city tour and night mode. |
| 🔎 **Natural-language search** | Type things like *"sport gratuit în weekend"* (free sport this weekend) and the app shows what it understood. |
| 🎯 **Recommendations** | Pick your faculty and interests once; the *Pentru tine* view highlights events that match. |
| 🧭 **Filters** | Period (today, weekend, 7 or 30 days), free only, official vs. community events, categories with live counts. |
| 📄 **Event details** | Date, venue, price, link to the official announcement, save, add to calendar (.ics), share and walking route. |
| 👥 **Teams** | "Looking for a team" posts tied to an event: what you can do, who you need, free spots, join requests. |
| 💬 **Participant chat** | Pressing *Particip* (I'm going) unlocks a group chat with the other participants, so nobody has to show up alone. |
| 🏫 **Campus navigation** | Find a room or lab at UPT (Mechanical and Automation & Computers buildings), see the entrance and get step-by-step directions. Add your timetable to always know where the next class is. |
| ✍️ **Community events** | Students and organizers can publish events by picking the building directly on the map. |
| 🛡️ **Moderation** | Accounts, reports and an admin panel for hiding or removing community content. |
| 📱 **Mobile and PWA** | On phones the panel becomes a bottom sheet; the app can be installed and works with an offline cache. |

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/map-3d-cathedral.jpg" alt="3D map of the city centre" /><br /><sub><b>3D map</b>, with event pins on buildings and the Metropolitan Cathedral modelled in 3D</sub></td>
    <td width="50%"><img src="docs/screenshots/event-details.jpg" alt="Event details" /><br /><sub><b>Event details</b>: join, official link, save, route, calendar, share</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/campus-3d.jpg" alt="Campus view" /><br /><sub><b>Campus</b>: UPT buildings labelled on the 3D map</sub></td>
    <td width="50%"><img src="docs/screenshots/room-finder.jpg" alt="Room finder" /><br /><sub><b>Room finder</b>: room B419, its entrance and directions</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/night-mode-filters.jpg" alt="Night mode with filters" /><br /><sub><b>Night mode</b> with period, origin and category filters</sub></td>
    <td width="50%"><img src="docs/screenshots/explore.jpg" alt="Explore view" /><br /><sub><b>Explore</b>: recommendations and the event list next to the map</sub></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/mobile-home.png" alt="UniPulse on a phone" width="30%" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-campus.png" alt="Campus navigation on a phone" width="30%" />
</p>

## Tech stack

- **Frontend:** vanilla JavaScript, HTML and CSS (no build step), [MapLibre GL JS](https://maplibre.org/) with [OpenFreeMap](https://openfreemap.org/) vector tiles, walking routes from the OSRM service at routing.openstreetmap.de, a service worker and web app manifest (PWA).
- **Backend:** [Cloudflare Workers](https://developers.cloudflare.com/workers/) serving the static site and a JSON API.
- **Data:** Cloudflare **D1** (SQLite) for accounts; one **Durable Object** with SQLite storage for events, teams, participation, chat and moderation.
- **Security:** PBKDF2-hashed passwords, session cookies, account lockout after repeated failed logins, origin checks on write requests and a Content Security Policy.
- **Testing:** Node's built-in `node:test` runner, with `jsdom` for interface tests.

## Architecture

```mermaid
flowchart LR
    U["Browser / PWA<br/>site/unipulse"] -->|"static files"| W
    U -->|"/api/unipulse/*"| W["Cloudflare Worker<br/>server/index.mjs"]
    W --> R["Routes<br/>unipulse-routes.mjs"]
    R --> A["Accounts<br/>D1 (SQLite)"]
    R --> H["UniPulseHub<br/>Durable Object (SQLite)"]
    H --> E["Events"]
    H --> T["Teams"]
    H --> C["Participation & chat"]
    H --> M["Moderation & admin"]
    U -->|"vector tiles"| OFM["OpenFreeMap"]
    U -->|"walking routes"| OSRM["OSRM routing"]
```

## Project structure

```text
UniPulse/
├── server/                 Cloudflare Worker and API
│   ├── index.mjs           entry point, static assets and security headers
│   ├── unipulse-routes.mjs HTTP routes
│   ├── unipulse-accounts.mjs  sign-up, login, sessions (D1)
│   ├── unipulse-hub.mjs    Durable Object wrapper
│   ├── unipulse-store.mjs  data store used by the Durable Object
│   └── unipulse-{events,teams,chat,sync,admin}.mjs
├── site/unipulse/          the web app
│   ├── index.html
│   ├── js/                 app, map, data, campus navigation, API client
│   ├── css/
│   ├── admin/              moderation panel
│   ├── manifest.webmanifest
│   └── sw.js               service worker
├── tests/                  node:test suites and local database schema
├── docs/                   README images
├── wrangler.jsonc          local Cloudflare configuration
└── package.json
```

## Run locally

Requires **Node.js 26**.

```bash
npm ci
npm run setup   # creates the local D1 database
npm run dev     # starts the app on http://127.0.0.1:8787
```

Open **http://127.0.0.1:8787/unipulse/**. The map tiles and walking routes need an internet connection. The local copy starts with an empty database; accounts, teams and events you create stay on your machine.

To open the admin panel at `/unipulse/admin/`, create a `.dev.vars` file in the project folder, restart `npm run dev` and sign up with that email:

```text
UNIPULSE_ADMINS=you@example.com
```

## Tests

```bash
npm test
```

The suites cover accounts and sessions, events, teams, participation and chat, moderation, campus navigation and the main interface flows.

## Deployment

The app runs on Cloudflare Workers. Publishing your own copy needs your own Cloudflare account, a D1 database and the Durable Object binding from `wrangler.jsonc`, then `npx wrangler deploy`.

## Context

UniPulse was created for a student startup competition in Timișoara. In early feedback interviews with 20 students, 17 said they recognised the problem, and 17 said they would use and recommend the app. The next step is to measure real usage and retention.

## Author

**Andrei Roman**, Computer Science student at Politehnica University of Timișoara · [GitHub](https://github.com/Ninjutzu24)

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors · Tiles by [OpenFreeMap](https://openfreemap.org/) / [OpenMapTiles](https://openmaptiles.org/).
