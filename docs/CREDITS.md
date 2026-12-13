# Credits & Third-Party Notices

## Original Authorship & Core Development

**FGC Open Scorebars** was originally created and developed by **Nordi5ke (N5K-dev)** for the Fighting Game Community (FGC).

- **Original Creator & Lead Developer:** Nordi5ke ([N5K-dev](https://github.com/N5K-dev))
- **Copyright (original source code):** `Copyright (c) 2026 Nordi5ke (N5K-dev)`
- **Software License (as of v3.1.0):** GNU General Public License v3.0 (`GPL-3.0-only`) — see [LICENSE](../LICENSE).

> **Note on prior versions:** Earlier releases (v1.0.0 through v3.0.0) were distributed under the MIT License and retain the permissions granted under that license for copies obtained under those versions. Beginning with v3.1.0, new official distributions of the original codebase are licensed under `GPL-3.0-only`.

## Contributors

As of v3.1.0, all commits in this repository were authored by **Nordi5ke (N5K-dev)**. Community contributors whose pull requests are merged in future releases will be credited here with their respective attributions preserved.

---

## Runtime & Package Dependencies

FGC Open Scorebars has **zero npm or third-party runtime package dependencies**.

- **Backend:** Built exclusively on native **Node.js 18+** standard library modules (`node:http`, `node:fs`, `node:path`, `node:os`, `node:zlib`, `node:child_process`, `node:url`).
- **Frontend:** Built on vanilla HTML, CSS, and JavaScript, including original zero-dependency modules for SSE live sync, Web Audio SFX synthesis, SVG vector rendering, Overlay Studio, and ISO/IEC 18004 QR code generation (`app/web/js/panel/qr.js`).

---

## Third-Party Community Resources, APIs & Non-GPL Assets

The following external repositories, services, fonts, and reference media are **not authored by Nordi5ke (N5K-dev)** and remain subject to their respective owners' licenses, copyrights, and terms of service. They are **not** covered by the `GPL-3.0-only` license grant for FGC Open Scorebars' source code.

### 1. On-Demand Community Asset Repositories (Downloaded Locally by Users into `data/`)

These external assets are **not bundled** inside the FGC Open Scorebars repository. When requested by the user, they are downloaded on-demand into the local gitignored `data/` folder:

- **StreamHelperAssets** — `https://github.com/joaorb64/StreamHelperAssets`
  - Maintained by **joaorb64** and community contributors.
  - Used optionally by `app/server/assets.mjs` to fetch fighting-game character renders and pack metadata into `data/assets/`.
  - Individual game character artwork remains the intellectual property of its respective game publishers and copyright holders.
- **TournamentStreamHelper (TSH)** — `https://github.com/joaorb64/TournamentStreamHelper`
  - Maintained by **joaorb64** and community contributors.
  - Used optionally by `app/server/flags-manager.mjs` to fetch country and regional/state/prefecture flag assets into `data/flags/`, and referenced for the regional flag catalog structure (`app/server/flags-world-index.json`).
- **FlagCDN** — `https://flagcdn.com`
  - Used optionally as a fallback source for national flag imagery cached locally into `data/flags/`.

### 2. Web Typography

- **Google Fonts** (`https://fonts.googleapis.com`, `https://fonts.gstatic.com`)
  - Overlays optionally load display and UI fonts at runtime (`Anton`, `Barlow Condensed`, `Bebas Neue`, `Black Ops One`, `Chakra Petch`, `Cinzel`, `Exo 2`, `Montserrat`, `Orbitron`, `Oswald`, `Rajdhani`, `Russo One`, `Teko`).
  - Each font family is licensed independently by its respective foundry/designers (principally under the SIL Open Font License 1.1 or Apache License 2.0 via Google Fonts).

### 3. Tournament Platform APIs & External Tools

- **Start.gg** (`https://start.gg`) — GraphQL v4 API integration (`app/server/tournaments.mjs`).
- **Challonge** (`https://challonge.com`) — API v1 integration (`app/server/tournaments.mjs`).
- **Parry.gg** (`https://parry.gg`) — Public tournament data integration (`app/server/parrygg.mjs`).
- **OBS Studio** (`https://obsproject.com`) — Browser Source & Custom Browser Dock host environment.
- **Adobe Photoshop** — `docs/photoshop/Export_to_FGC_Scorebars.jsx` is an original ExtendScript exporter authored by Nordi5ke targeting Adobe Photoshop's scripting interface.

FGC Open Scorebars is an independent community project and is not affiliated with, sponsored by, or endorsed by any of the platforms or companies listed above.

### 4. Bundled Reference Screenshots & Game-Themed Visual Assets

- **`assets/previews/*-gameplay-ref.{jpg,png}`** — Reference gameplay HUD frames used solely for local 1920×1080 alignment calibration in Scorebars and Overlay Studio (`Tekken 8`, `Street Fighter 6`, `Super Smash Bros. Ultimate`, `2XKO`, `Fatal Fury: City of the Wolves`, `Avatar Legends: The Fighting Game`, `Mortal Kombat 1`). All game titles, characters, logos, and in-game HUD artwork belong exclusively to their respective publishers and rights holders (including Bandai Namco Entertainment, Capcom, Nintendo / Sora Ltd., Riot Games, SNK Corporation, Maximum Entertainment / Paramount, and Warner Bros. Games / NetherRealm Studios) and are excluded from the GPL-3.0 source code grant.
- **`assets/themes/pbrd-kazuya-*.png`** — Thematic overlay textures inspired by fighting-game visual aesthetics; not official game assets and not affiliated with or endorsed by Bandai Namco Entertainment.
- **`assets/brand/*`** — Official visual identity marks for FGC Open Scorebars authored by Nordi5ke (N5K-dev). Third-party forks should use a distinct name and branding so they are not confused with official releases.
