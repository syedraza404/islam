# The Constellations of Islam

An interactive, zero-backend sociological and historical web atlas exploring Islamic traditions, boundary-making, historiography, Qur'anic revelation models, Sunni and Shi'i lineages, and global presence.

Created by **Syed Raza, Ph.D.** (Visiting Assistant Professor of Sociology, Kenyon College) for undergraduate seminars and public scholarship.

- **Repository:** `syedraza404/islam`
- **Author Website:** [www.syedraza.com](https://www.syedraza.com)
- **Companion Atlases:** [Networks of Knowledge (`atlas.syedraza.com`)](https://atlas.syedraza.com) • [Shi'i Historical Atlas (`shia.syedraza.com`)](https://shia.syedraza.com)

---

## Chapters & Interactive Modules

1. **Constellations & Maxims** — Interactive starfield hero, Islamic traditions overview, Geertz / Imam Ali / al-Ash'ari maxims, perception switcher (duck–rabbit, elephant parable, Qur'an 3:66), and a 12-source *How Do You Know?* epistemology checklist.
2. **Who Is a Muslim?** — Five interactive boundary-testing deliberation cards (Yazid ibn Mu'awiya, Shah Ismail I, Ibn Sina, Ibn Taymiyyah, Barack Obama) paired with a working sociological definition of Islam and Muslims.
3. **Sources & Historiography** — Filterable Texts & Things catalog, D3 timeline of the Abbasid-era source gap (632–941 CE), and an 8-phase stepper of Western Islamic Studies approaches.
4. **Arabia & Prophetic Revolution** — Leaflet map of Late Antique Arabia, sociology & religion context cards, interactive D3 Quraysh / Abd Manaf genealogies, Prophetic timeline (569–632), clickable **Prophetic Reality Decision Tree**, and a nested 3-ring explorer of *Islam* (Fortress), *Iman* (House), and *Ihsan* (Bedroom).
5. **Saqifah & Sunni Synthesis** — Interactive 4-column **Saqifah Interpretive Matrix** (*Rafidi Shia* to *Nasibi Sunnis*), Rashidun Sunni components, Qur'anic canonization & 11th-century Sunni revelation models, and a **Pre-12th vs. Post-12th Century Kalam–Falsafa synthesis toggle**.
6. **Shi'i Constellations** — Interactive D3 Alid and post-Ja'far al-Sadiq lineage trees, clickable **Divinity ↔ Humanity Spectrum**, 11 phases of Twelver Shi'ism, and side-by-side Imami vs. Isma'ili revelation models.
7. **Global Presence & Debates** — Interactive Leaflet world Muslim population map, comparative Philosophy of Selfhood typology, and closing seminar debate cards.

Includes a built-in **Projector / Seminar Mode** (`←` / `→` keyboard stepping, enlarged classroom typography, `Esc` to exit).

---

## Adding YouTube Clips to the Seminar Clip Cards

All film and documentary clips live in `data/islam-data.json` under the `"videos"` array. To activate any embedded player:

1. Open `data/islam-data.json`.
2. Paste a standard YouTube URL (`https://www.youtube.com/watch?v=...` or `https://youtu.be/...`) into `"youtubeUrl"` for the matching clip ID (and optionally set `"startSeconds"`).
3. Commit and push — `index.html` automatically converts the URL into a responsive, privacy-enhanced `youtube-nocookie.com` embed player.

---

## Deploying on GitHub Pages

1. Create a public GitHub repository named `islam`.
2. Upload `index.html`, `data/islam-data.json`, `README.md`, and `LICENSE`.
3. Enable GitHub Pages under **Settings → Pages → Deploy from a branch (`main` / `root`)**.
4. *(Optional)* Add a custom subdomain such as `islam.syedraza.com` via a `CNAME` record pointing to `syedraza404.github.io`.

---

## Scholarly Attributions & License

- Qur'anic revelation, canonization, and Sunni/Imami/Isma'ili comparative diagrams are adapted from **Khalil Andani** (2019), *Revelation in Islam: Qur'anic, Sunni, and Shi'i Ismaili Perspectives* (Harvard University).
- Map tiles provided by Esri World Light Gray Base and OpenStreetMap via Leaflet.js; interactive diagrams built with D3.js.
- Code is licensed under the **MIT License** (`LICENSE`). Educational prose and pedagogical frameworks are shared under **CC BY-NC 4.0** with attribution to Syed Raza.
