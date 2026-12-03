<div dir="rtl">

# کتاب سه‌بعدی Pop-Up نظریه‌ی گراف

یک کتاب مطالعه‌ی تعاملی و فارسی (راست‌به‌چپ) برای درس **نظریه‌ی گراف و کاربردهای آن** (فصل ۱ و ۲): هر شکل کتاب با یک لمس مثل کتاب‌های Pop-Up واقعی از صفحه بیرون می‌آید، برهان‌ها گام‌به‌گام در «تئاتر سه‌بعدی» اجرا می‌شوند و آزمایشگاه‌های تعاملی، فلش‌کارت‌ها و آزمون‌ها برای شب امتحان آماده‌اند.

🔗 **نسخه‌ی آنلاین:** <https://amirmahdifarjadi.me/graph-theory-book/>

![نمای کتاب دوصفحه‌ای](docs/screenshots/book-spread.jpg)

## امکانات

- **کتاب واقعی دوصفحه‌ای** با ورق‌زدن، فهرست، نشانک، حالت شب و تغییر اندازه‌ی فونت؛ نمای «مطالعه‌ی سریع» تک‌ستونی برای موبایل.
- **نمای سه‌بعدی Pop-Up** برای هر شکل: رأس‌ها یکی‌یکی با فنر نرم از کتاب بلند می‌شوند، یال‌ها بعد از دو سرشان باز می‌شوند و نوارهای کاغذی تاشده رأس‌ها را نگه می‌دارند.
- **قفل رأس‌ها:** رأس‌ها به‌صورت پیش‌فرض قفل‌اند (فقط دوربین می‌چرخد)؛ با دکمه‌ی «باز کردن قفل» می‌توان رأس‌ها را کشید و شکل گراف را تغییر داد و با «چیدمان اولیه» برگرداند.
- **برچسب‌های بدون هم‌پوشانی:** برچسب یال‌هایی که هم را قطع می‌کنند (مثل $k$ و $l$) به‌طور خودکار روی یال خودشان جابه‌جا می‌شوند؛ هم در ۲بعدی و هم در ۳بعدی.
- **تئاتر برهان** با گام‌های انیمیشنی، توضیح «چرا این خط درسته؟» و الگوی برگه‌ی امتحان.
- **آزمایشگاه‌ها:** لم دست‌دادن، هاول-حکیمی، حذف و انقباض، کد پرفر و قضیه‌ی کیلی، ماتریس کیرشهف، همبندی و نامساوی ویتنی.
- **مرور امتحانی:** آزمون زمان‌دار با تمرین‌های تصادفی از بانک تمرین‌ها و مرور هوشمند فلش‌کارت‌ها (تکرار فاصله‌دار «دوباره / بلد بودم»).
- **حالت سبک ۲بعدی** برای دستگاه‌های ضعیف (بدون WebGL) که ذخیره می‌شود.
- **لینک مستقیم به صفحه‌ها** (`#/page/5`) و کارکرد دکمه‌ی Back مرورگر.
- **چاپ / PDF** برای تقلب‌نامه و صفحه‌ی جمع‌بندی.
- **PWA آفلاین**، فونت‌های محلی (یکان بخ و مربع) و فرمول‌های KaTeX با متن فارسیِ درست.

</div>

---

# Graph Theory 3D Pop-Up Book

An interactive, Persian (RTL) study book for a university **Graph Theory** course (chapters 1–2). Every figure pops out of the page like a real pop-up book, proofs play step by step in a 3D "proof theater", and labs, flashcards and timed quizzes cover exam prep.

**Live:** <https://amirmahdifarjadi.me/graph-theory-book/>

| 3D pop-up stage | Collision-free labels | Lite / 2D mode (mobile) |
| --- | --- | --- |
| ![3D stage](docs/screenshots/popup-3d.jpg) | ![labels](docs/screenshots/figure-labels.jpg) | ![lite](docs/screenshots/mobile-lite.jpg) |

![Exam review mode](docs/screenshots/review-mode.jpg)

## Features

- Two-page book spread (page flips, table of contents, bookmarks, dark mode, font size) and a single-column study mode.
- Storybook pop-up animation: staggered vertex rise with a soft spring, edges unfolding after their endpoints, V-folded paper risers and growing shadows (~1.2–1.6 s, honours `prefers-reduced-motion`).
- Vertices are **locked by default**; an explicit lock/unlock toggle allows free dragging, plus "reset layout" and "reset camera".
- Automatic edge-label collision avoidance (labels slide along their own edge or nudge sideways) in both the SVG figures and the 3D engine; vertex labels sit in the free gap between incident edges.
- Proof theater, six interactive labs, tactile puzzles, theorem dependency map, cheat sheet, flashcards with spaced repetition, and a timed random exam drawn from the existing exercise bank.
- Lite / 2D mode for weak devices, hash routing (`#/page/N`) with Back/Forward, print stylesheet for the cram pages, accessible labels and focus styles, offline PWA.
- Performance: three.js, the 3D stage, labs and page bodies are lazy-loaded; the 3D engine renders on demand only and pauses when the tab is hidden or the canvas is offscreen.

## Run locally

```bash
npm ci
npm run dev        # dev server → http://localhost:5173/graph-theory-book/
npm test           # vitest unit + UI tests
npm run build      # type-check (tsc -b) + production build into dist/
npm run preview    # serve the production build
```

Pushing to `main` runs the tests, builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`).

## Tech stack

React 19 · TypeScript · Vite 8 · three.js (OrbitControls) · KaTeX · vite-plugin-pwa (Workbox) · Vitest + Testing Library · lucide-react icons · Yekan Bakh & Morabba fonts.

## Project layout

```
src/
  book/         navigation (LAST_PAGE, spreadPartner, hash routes) and spaced repetition
  components/   book shell, figures (SVG), 3D modal (lazy), lite 2D modal, labs, puzzles, review studio
  data/         course content (graphs, proofs, exercises, cram data) — from the lecture notes
  math/         graph algorithms, 2D figure geometry, label layout
  three/        Graph3DEngine + palette, curves, labels, book stage, risers, animation, render scheduler
  styles/       theme & book CSS (incl. print)
```

## License

[MIT](LICENSE) © 2026 Amirmahdi Farjadi
