# Future Licensing Considerations (FGC Community Hub)

This document records architectural and legal planning notes for a **potential future web platform ("FGC Community Hub")** designed to let Fighting Game Community organizers, artists, and broadcast operators browse and share presets, overlays, and visual resources.

> **Important Scope Notice:** This document is forward-looking only. It **does not** change the license of the current FGC Open Scorebars desktop/local application. **FGC Open Scorebars is licensed under `GPL-3.0-only` (not AGPL-3.0).**

---

## 1. Software Licensing for a Future Hosted Web Platform

FGC Open Scorebars itself runs locally on each user's computer (via Node.js + OBS Studio), where `GPL-3.0-only` ensures that anyone distributing modified versions must share their source code under the same open freedoms.

If a future **FGC Community Hub** is developed as a **hosted web application / online backend service**, standard GPL-3.0 does not require operators who modify a server-side codebase to publish their changes unless they distribute copies of the software.

For that reason, dedicated server-side / web-platform components of a future FGC Community Hub may be developed in a separate repository or module under the **GNU Affero General Public License v3.0 (`AGPL-3.0-only`)**:

- **Purpose:** Ensure that if someone hosts a modified version of the Community Hub web service for users over a network, those improvements remain open-source and available to the community rather than becoming a closed, proprietary SaaS platform.
- **Clear Separation:** The local FGC Open Scorebars application remains under `GPL-3.0-only`; AGPL-3.0 would apply solely to newly authored network-service components explicitly released under AGPL-3.0.

---

## 2. Licensing & Ownership of User-Submitted Community Content

Software licenses like GPL-3.0 or AGPL-3.0 are built for **source code**, not for creative artwork, graphic designs, or audio files created by community members.

In any future FGC Community Hub (as well as when users share exported files today), community-contributed assets — including:

- Exported presets (`.fgcpreset.json`) and Tournament Packs (`.fgcpack.json`),
- Custom Overlay Studio packages (`.fgcpack.zip`),
- Original artwork, PNG/WebP/SVG graphics, scorebar templates, backgrounds, and overlays,
- Custom sound effects (SFX) and audio packs —

must follow dedicated content rules separate from the application's source-code license:

1. **Creators retain ownership:** Uploading or sharing a preset, overlay, graphic, or sound pack must **never** transfer copyright away from its original creator or forcibly convert original art into GPL/AGPL code.
2. **Explicit per-asset content licenses:** Creators should be able to choose clear creative-work terms when publishing (for example, Creative Commons licenses such as `CC BY 4.0`, `CC BY-SA 4.0`, `CC BY-NC 4.0`, `CC0`, or a custom attribution / non-commercial broadcast notice).
3. **Limited platform hosting permission:** Publishing to a future Hub should grant the Hub only the minimal, revocable right required to store, preview, index, and serve the creator's file to community users.
4. **Third-party IP responsibility & moderation:** Creators remain responsible for ensuring they hold the necessary rights to share any artwork, fonts, or audio bundled in their uploads. Any future Hub should provide clear attribution metadata, reporting channels, and takedown procedures for unauthorized third-party copyrighted material.
