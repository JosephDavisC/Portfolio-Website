<div align="center">

<a href="https://joechamdani.com">
<picture>
  <source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset=".github/readme/hello-phone-dark.webp">
  <source media="(max-width: 640px)" srcset=".github/readme/hello-phone-light.webp">
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/hello-dark.webp">
  <img src=".github/readme/hello-light.webp" alt="Hi, I'm Joseph. This is the code behind my website, and a small 3D me who lives in it. Around the words: Joseph playing tennis and padel, a latte, the UW Claude Hackathon win, and Mini Joe waving." width="100%">
</picture>
</a>

<br>

[![Website](https://img.shields.io/badge/Visit-joechamdani.com-4CBB17?style=for-the-badge&labelColor=3D2B1F)](https://joechamdani.com) [![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge)](https://www.linkedin.com/in/joseph-chamdani) [![YouTube](https://img.shields.io/badge/YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://www.youtube.com/@JosephDavisC)

</div>

I moved to the States by myself at 15, won a Claude hackathon, shipped AI features at Whitespace, and now I'm building [Cateroute](https://joechamdani.com/projects/cateroute/). I sit between product and engineering. I graduate from UW Informatics in June 2027, and I'm looking for AI product and product manager roles.

## <img src="public/images/site/joe/wave.webp" width="52" alt=""> Take the tour

<div align="center">
<a href="https://joechamdani.com">
<picture>
  <source media="(max-width: 640px)" srcset=".github/readme/tour-phone.webp">
  <img src=".github/readme/tour.webp" alt="A short recording of the homepage: photos change with the underlined words, Mini Joe walks from Jakarta to Seattle, then the page switches to dark mode" width="100%">
</picture>
</a>
</div>

## <img src="public/images/site/joe/march.webp" width="52" alt=""> How I got here

<a href="https://joechamdani.com/blog/my-journey/">
<picture>
  <source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset=".github/readme/road-phone-dark.webp">
  <source media="(max-width: 640px)" srcset=".github/readme/road-phone-light.webp">
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/road-dark.webp">
  <img src=".github/readme/road-light.webp" alt="Seven Mini Joes on the way from Jakarta to Seattle. First tech club at my high school. 1 out of 5 in AP Computer Science. Moved alone to Seattle at 15. An all-nighter for BC Tech Club. Helped organize BC Hacks 2024. Won the UW Claude Hackathon. Building Cateroute now." width="100%">
</picture>
</a>

The long version, bad exam score included, is in [My Journey From Jakarta to UW](https://joechamdani.com/blog/my-journey/).

## <img src="public/images/site/joe/happy.webp" width="52" alt=""> Things to try

<img src="public/images/site/joe/held.webp" width="120" align="right" alt="Mini Joe, picked up and wriggling">

- **Point at an underlined word** in the first sentence. The photo changes to match it.
- **Poke Mini Joe.** He's ticklish.
- **Throw the photos around** at the end of the homepage, or keep a tennis rally going.
- **Press "Break it".** That's how I test things.
- **Let the site choose.** "Pick one for me" opens a project you might have skipped.
- **Type `UW`** on any page with a keyboard.
- **Get lost on purpose.** The [404 page](https://joechamdani.com/lost) is worth a visit.

## <img src="public/images/site/joe/thinking.webp" width="52" alt=""> Look around

<div align="center">

<a href="https://joechamdani.com/projects/"><picture><source media="(max-width: 640px)" srcset=".github/readme/page-projects-phone.webp"><img src=".github/readme/page-projects.webp" alt="The projects page" width="49%"></picture></a> <a href="https://joechamdani.com/experience/"><picture><source media="(max-width: 640px)" srcset=".github/readme/page-experience-phone.webp"><img src=".github/readme/page-experience.webp" alt="The experience page" width="49%"></picture></a> <a href="https://joechamdani.com/projects/cateroute/"><picture><source media="(max-width: 640px)" srcset=".github/readme/page-cateroute-phone.webp"><img src=".github/readme/page-cateroute.webp" alt="The Cateroute page" width="49%"></picture></a> <a href="https://joechamdani.com/blog/"><picture><source media="(max-width: 640px)" srcset=".github/readme/page-blog-phone.webp"><img src=".github/readme/page-blog.webp" alt="The blog" width="49%"></picture></a>

</div>

One typeface, big words and real photos. The colors come from the two things I do off the clock: court green and tennis yellow, coffee brown on warm paper. Dark mode is deep slate and blue. Phones get their own layout, a keyboard works everywhere, and everything holds still if your device asks for less motion.

## <img src="public/images/site/joe/working.webp" width="52" alt=""> How it is built

![React](https://img.shields.io/badge/React_18-20232A?logo=react&logoColor=61DAFB) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white) ![three.js](https://img.shields.io/badge/three.js-000000?logo=threedotjs&logoColor=white) ![CSS](https://img.shields.io/badge/Plain_CSS-3D2B1F)

- **Every page is complete HTML.** The same React code draws each page once at build time, so search engines and AI readers get the full text without running JavaScript.
- **Mini Joe comes second.** The 3D model loads after the page is ready, and never while you're scrolling through the story. A still picture stands in until then.
- **Content is JSON.** Projects, roles, articles and certificates live in `src/data/`.
- **The build checks my work.** It stops on mistakes that would only show up on the live site, such as a sitemap image that doesn't exist.

<details>
<summary><b>Run it yourself</b></summary>

```bash
git clone https://github.com/JosephDavisC/Portfolio-Website.git
cd Portfolio-Website
npm install
npm run dev      # local dev server
npm run build    # production build, full HTML for every page, and the checks
```

</details>

<details>
<summary><b>Where things are</b></summary>

```
src/
  site/              the v3 site
    pages/           one file per kind of page
    articles/        blog articles
    css/             styles, scoped per page
    parts.tsx        menu, footer, photos, Mini Joe
    routes.ts        addresses
    seo.ts           title, description and structured data
  data/              content as JSON
  entry-server.tsx   draws pages at build time

scripts/
  generate-static-pages.js   writes the full HTML of every page
  generate-blog-meta.js      RSS feed
  site-pictures.js           smaller copies of photos
  check-webp-twins.js        every image has a .webp version
  check-content-rules.js     share images, media paths, sitemap images
```

</details>

## <img src="public/images/site/joe/swing.webp" width="52" alt=""> Four websites later

<table>
<tr>
<td width="50%" valign="top"><a href="https://joechamdani.com/v1/"><img src=".github/readme/gen-0.webp" alt="The first website: a dark side menu next to a purple photo of the Seattle skyline, with the words Game Developer" width="100%"></a><br><b>The very first one</b><br>A Bootstrap template, the Space Needle, and a title that typed itself. <a href="https://joechamdani.com/v1/">It's still up</a>.</td>
<td width="50%" valign="top"><a href="https://youtu.be/PpamoGkq0po"><img src=".github/readme/gen-1.webp" alt="Version 1: dark blue with a red and blue gradient" width="100%"></a><br><b>v1, November 2025</b><br>The first React version. Dark glass and gradients everywhere. <a href="https://youtu.be/PpamoGkq0po">Watch the walkthrough</a>.</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://github.com/JosephDavisC/Portfolio-Website/releases/tag/v2-final"><img src=".github/readme/gen-2.webp" alt="Version 2: warm paper, a green underline and thick outlines" width="100%"></a><br><b>v2, January 2026</b><br>Paper, tennis and coffee. It grew a blog, case studies and the first Mini Joe. <a href="https://github.com/JosephDavisC/Portfolio-Website/releases/tag/v2-final">See the code</a>.</td>
<td width="50%" valign="top"><a href="https://joechamdani.com"><img src=".github/readme/gen-3.webp" alt="Version 3 in dark mode: one long sentence about Joseph next to his photo" width="100%"></a><br><b>v3, December 2026</b><br>One sentence about me, and a site you can play with. <a href="https://joechamdani.com">Go play</a>.</td>
</tr>
</table>

Every release is in the [changelog](CHANGELOG.md).

<div align="center">

<img src="public/images/site/joe/coffee.webp" width="150" alt="Mini Joe drinking coffee">

**Want to build something?** [joseph@joechamdani.com](mailto:joseph@joechamdani.com)

<sub>Seattle, by way of Jakarta</sub>

</div>
