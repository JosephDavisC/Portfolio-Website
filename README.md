<div align="center">

<img src="public/Logo_Joseph.webp" alt="Joseph Davis Chamdani logo" width="96">

# Joseph Davis Chamdani · Portfolio v3

**My portfolio: who I am, what I've built, and a small 3D version of me that follows you around.**

[![Website](https://img.shields.io/badge/joechamdani.com-4CBB17?style=for-the-badge)](https://joechamdani.com)
![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

<a href="https://joechamdani.com">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/v3-home-dark.webp">
  <img src=".github/readme/v3-home-light.webp" alt="The homepage: a short introduction with underlined phrases, a photo of Joseph, and Mini Joe waving">
</picture>
</a>

</div>

## What's new in v3

v3 is a full redesign. Every public page was rebuilt.

- **The homepage tells a story.** It opens with one sentence about me. Point at an underlined phrase and the photo changes to match it. Further down you travel from Jakarta to Seattle.
- **Mini Joe is on almost every page.** He waves, walks, thinks, drinks coffee and gets lost on the 404 page. Poke him and he reacts. The 3D model loads after the page, and a still picture stands in until then.
- **Projects and experience are lists you can open.** Each row shows its logo. Hover to see a picture, click to read more, or let the site pick a project for you.
- **A page for [Cateroute](https://joechamdani.com/projects/cateroute/),** the startup I co-founded.
- **Every page is complete HTML.** The same React code draws each page once at build time, so search engines and AI readers get the full text without running any JavaScript.
- **Less to load.** The main pages no longer load the animation library up front. That took the first scripts from about 360 KB to 244 KB before compression.

| Projects | Experience |
|---|---|
| ![Projects page in light mode](.github/readme/v3-projects-light.webp) | ![Experience page in dark mode](.github/readme/v3-experience-dark.webp) |
| **Cateroute** | **Blog** |
| ![Cateroute page in light mode](.github/readme/v3-cateroute-light.webp) | ![Blog in dark mode](.github/readme/v3-blog-dark.webp) |

## Design

<img src=".github/readme/v3-phone.webp" alt="The homepage on a phone" width="230" align="right">

- **Big type and real photos.** One typeface, Host Grotesk, carries the whole site.
- **Colors from tennis and coffee.** Court Green `#4CBB17` and Espresso `#3D2B1F` on warm paper. Dark mode is deep slate with blue.
- **Links look like links.** Buttons, underlines and plus signs show what can be clicked.
- **Phones have their own layout.** Hover effects become taps, and wide sections turn into swipes.
- **Accessible.** It works with a keyboard and respects reduced motion.

<br clear="both"/>

## How it's built

- **React 18, TypeScript and Vite,** with React Router
- **Plain CSS,** scoped per page
- **three.js** for Mini Joe
- **JSON files** for projects, roles, articles and certificates

```
src/
 ├── site/                 # The v3 site
 │    ├── pages/           # One file per kind of page
 │    ├── articles/        # Blog articles
 │    ├── css/             # Styles, scoped per page
 │    ├── parts.tsx        # Navigation, footer, photos, Mini Joe
 │    ├── routes.ts        # Addresses
 │    └── seo.ts           # Title, description and structured data per page
 ├── data/                 # Content as JSON
 └── entry-server.tsx      # Draws pages at build time

scripts/
 ├── generate-static-pages.js   # Writes the full HTML of every public page
 ├── generate-blog-meta.js      # RSS feed
 ├── site-pictures.js           # Makes smaller copies of photos
 ├── check-webp-twins.js        # Build guard: every image has a .webp version
 └── check-content-rules.js     # Build guard: share images, media paths, sitemap images
```

The build guards stop the build on mistakes that would otherwise only show up on the live site, such as a sitemap image that doesn't exist.

## Setup

```bash
git clone https://github.com/JosephDavisC/Portfolio-Website.git
cd Portfolio-Website
npm install
npm run dev      # local dev server
npm run build    # production build, full HTML for every page, and the build guards
```

## Three versions

### v3 (December 2026): the current design

What you see above.

### v2 (January to December 2026): paper, tennis and coffee

A tactile, neobrutalist redesign with paper textures, offset shadows and hand-drawn underlines. It grew a blog, case studies, awards and the first Mini Joe.

![The v2 homepage in light mode](public/images/readme/v2.2-home-light.webp)

### v1 (November 2025): the original

Dark glassmorphism with gradients. [Watch the walkthrough on YouTube](https://youtu.be/PpamoGkq0po).

![The v1 design](public/media/preview-website.png)

Every release is in the [changelog](CHANGELOG.md).
