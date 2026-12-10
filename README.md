# Wafa Abdullah — Portfolio

A GitHub Pages portfolio for Wafa Abdullah: Finance, Data Analysis and Business Intelligence. The site is static, responsive and does not require a backend or paid libraries.

## Website

`index.html` is the continuous, scroll-driven portfolio. It keeps the original navy, blue, beige, cream and warm-paper palette while using editorial typography, a compact sticky navigation, a reading-progress indicator, animated section reveals and a keyboard-accessible horizontal project rail. Animations honor `prefers-reduced-motion`.

The project rail presents all five project areas. Every “Explore Project” action opens an internal `#project/<id>` detail view in this same page; it does not navigate to a separate page or open a new tab. The History API supports browser Back/Forward and direct hash links after refresh. Returning to the project rail restores its previous page and horizontal gallery position. The shared site header, progress indicator and footer stay in place while a case study is open, and Previous/Next Project controls move between details internally.

The two completed case studies reuse the content from `aurelia.html` and `kubeu.html`, including report previews and the interactive dashboard/ERP iframe. The three future areas—Valuation Framework, Power BI Financial Dashboard and Excel Data Analysis—remain explicitly marked “In preparation”; their detail views describe the status honestly and contain no fabricated findings, screenshots, workbooks or functionality. The original standalone case-study source pages and all report, dashboard, ERP and PDF-reader assets are retained.

The credential section expands into a readable text-detail dialog. No scanned certificate images were present in the repository or currently supplied files, so the cards are typographic overviews rather than fabricated certificate reproductions.

## Key source files

- `index.html` — portfolio structure, verified profile/experience/education content and contact links.
- `style.css` — responsive design system, project rail and reduced-motion/accessibility behavior.
- `script.js` — navigation, scroll progress, section reveals, horizontal project controls, internal History API router, dynamically mounted case studies, and credential dialog.
- `projects.js` — the two supplied case studies and three explicitly planned project areas.
- `aurelia.html`, `aurelia.css` — Aurelia financial case study and embedded dashboard/PDF.
- `kubeu.html`, `kubeu.css` — Financial Performance Analysis & ERP Demonstration and its embedded preview.
- `pdf-viewer.js`, `pdf-viewer.css`, `assets/vendor/pdfjs/` — local, read-only PDF preview library and controls.
- `assets/previews/` — optimized WebP screenshots rendered from the supplied reports/dashboard/ERP for project browsing.
- `profile.jpg` — supplied portfolio portrait.
- `Wafa_Abdullah_CV,.pdf` — existing CV. Its comma in the source filename is URL encoded by the homepage link.

## Publish on GitHub Pages

Upload the contents of the ZIP to the root of the existing repository. Keep the repository name and existing GitHub Pages configuration unchanged. GitHub Pages should publish the `main` branch from `/(root)`. The portfolio homepage is the repository root URL; no homepage link should point to `index.html`.

## Verification

The finished package is intended to work as static files. For local review, run `python3 -m http.server 8000` from the repository root and open `http://localhost:8000/`. Test `/#project/aurelia`, `/#project/kubeu`, and each planned project hash directly, including refresh, browser Back/Forward, and return-to-gallery scroll restoration. Check the header navigation and internal report/ERP anchors at desktop, tablet/iPad and mobile widths. No build step or backend is required.
