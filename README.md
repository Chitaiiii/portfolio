# Migs Hidalgo: portfolio

Personal portfolio for Miguel Angelo S. Hidalgo. Plain HTML, CSS and JavaScript (ES modules).
No framework and no build step.

Design system: **Signal**. Open `styleguide.html` to see the colors, type, badges and components.

## Run it locally

ES modules need a local server (opening `index.html` by double-click won't work). Any of these:

```bash
python -m http.server 5173        # then open http://localhost:5173
npx serve .                       # or this, if you have Node
```

## Edit content

**Everything is in [`data/content.js`](data/content.js).** You don't need to touch `index.html`.

| To change… | Edit |
|---|---|
| Name, headline, roles, availability, email, résumé | `profile` |
| About paragraphs and focus areas | `profile.about`, `profile.focus` |
| Projects (add, remove, reorder) | `projects` array; order in the file = order on the page |
| "Building with Claude" | `claude` |
| Skills | `skills` |
| Certifications | `certifications` |
| Timeline | `timeline` |

Project fields:

- `featured: true` puts it in the main grid; leave it out for "More on GitHub".
- `flagship: true` gives it the large case-study card (use on one project only).
- `status`: `"live"`, `"dev"` or `"private"`.
- `repo`: `{ href: "https://github.com/..." }` for a public repo, or `{ private: true }`, which shows "Private repo — demo on request".
- `links`: `[{ label: "Live site", href: "https://..." }]`.
- `radar`: `{ angle, r, label }` places a featured project on the hero radar.

Any value that is `null` or starts with `"TODO"` shows on the page as a dashed amber **TODO** marker, so nothing ships blank by accident.

## Swap images

Placeholders are in `assets/projects/<id>.svg`. To use a real screenshot:

1. Save it as `assets/projects/<id>.webp` (or `.jpg`), about 1200×750 (16:10).
2. Update that project's `image` (and `imageAlt`) in `data/content.js`.

Résumé: `assets/Hidalgo_Miguel_Resume.pdf` (set by `profile.resume`). To update it, replace that file.
Social preview image: `assets/og-image.png` (1200×630).

## Deploy (free)

Upload the folder as-is; there's nothing to build.

- **GitHub Pages:** push to a repo → Settings → Pages → Deploy from branch → `main` / root.
- **Netlify / Vercel:** import the repo, leave the build command empty, set the publish directory to `/`.
- **Firebase Hosting:** `firebase init hosting` (public directory `.`, not a single-page app), then `firebase deploy --only hosting`.
- **Hostinger:** zip the folder contents (not the folder itself; leave out `README.md` and `styleguide.html`),
  then in hPanel → Websites → Manage → File Manager, open `public_html`, upload the zip and extract it there.
  `index.html` must sit directly in `public_html`. The included `.htaccess` forces HTTPS, compresses files
  and sets caching. To update later, upload only the changed files over the old ones.

Live at **https://miguelhidalgo.tech** (Hostinger). `index.html` sets the canonical, `og:url` and the
absolute `og:image` to that domain; update them if the domain changes.

## Structure

```
index.html          page shell (sections are filled from data/content.js)
styleguide.html     design system reference
data/content.js     ALL content
css/tokens.css      colors, type scale, spacing, motion (dark + light)
css/base.css        base styles and shared components (buttons, chips, badges, TODO)
css/hero.css        nav, hero, radar, cursor
css/sections.css    about, projects, modal, Claude, skills, certs, timeline, contact
js/hero.js          name scramble, typed roles, radar
js/sections.js      renders all sections, project modal, 3D tilt
js/contours.js      animated topographic background (canvas); drawing code in js/contour-field.js,
                    run in a Web Worker (js/contours-worker.js) where the browser supports it
js/nav.js, theme.js, reveal.js, cursor.js, motion.js
```

Motion respects `prefers-reduced-motion`: the scramble, typing, radar sweep, contour animation,
tilt, cursor ring and smooth scrolling all turn off.

---

## TODO checklist

All of these are in `data/content.js` unless noted. The page currently shows no TODO markers.

**When ready**
- [ ] Campus Security screenshot (`assets/projects/campus-security.webp` is still a placeholder; the project isn't on this PC). All other projects have real screenshots.

**Optional polish**
- [ ] `profile.headline` / `profile.about`: swap for your LinkedIn wording if you prefer
- [ ] RescuePH `caseStudy.problem`: sharpen with your capstone's actual problem statement
- [ ] Smart Parking: confirm the stack (brief says Flask; the local folder uses PyQt6 + OpenCV)