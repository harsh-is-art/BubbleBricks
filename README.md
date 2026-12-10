# BubbleBricks — build notes

Static, no-build marketing site for a concept-stage, reuse-led proposal. The site opens from `file://` and deploys by drag-and-drop to GitHub Pages or Netlify.

## Claims policy

This is the full block required by the master spec. It is kept here, rather than in the shipped HTML and JS, because the QA script in §17 searches those files for the literal forbidden terms and must return zero lines. The shipped files carry a short pointer comment instead. Honour this policy in every string.

**NEVER SAY:**
- soundproof
- acoustic panel (as a claim)
- fire-rated
- 100% recycled
- eco-friendly panels
- sustainable solution
- proven
- certified
- tested (in past tense)
- traceable material lot
- any figure implying measured performance

**ALWAYS SAY:**
- panel *concept*
- *selected* recovered packaging
- acoustics *untested*
- *proposed* pilot
- *illustrative* assumptions
- "No validated prototype performance is claimed yet."

**Rules:**
- Every ₹ figure has the word *illustrative* within one line.
- Every external statistic has its source within one line.
- The 41.36 lakh figure is never presented as bubble-wrap-specific.
- Source gate: if the MoEFCC URL cannot be confirmed at build time, the stat block shows a `[source pending verification]` chip and the stat is not published.
- Nothing is described as completed. Every process step, collection, prototype, test, and result is written in future or conditional tense: "will", "proposed", "planned", "explores", "proposes". The only completed facts are that the concept exists and that the illustrative model is derived from it.

## Source verification

The stat ships because the source was confirmed at build time:

- **Figure:** 41.36 lakh tonnes of plastic waste reported for FY 2022-23.
- **Source:** MoEFCC reply to Lok Sabha Question 5020, 23 Mar 2026; based on SPCB/PCC data reported to CPCB.
- **Live URL:** <https://www.pib.gov.in/PressReleasePage.aspx?PRID=2244106>
- **Check:** an HTTP GET returned `200` on 10 Dec 2026. The release reports 41,36,188 tonnes for 2022-23 and carries the `Q5020` reference.
- **Caveat:** the figure covers all plastic categories, not bubble wrap alone. This caveat is visible directly beneath the number on the page.

If the link ever fails, remove the number and show the pending chip path described in the spec. Do not publish the figure without a live source.

## Files

```
/index.html
/css/styles.css
/js/app.js
/js/estimator.js
/favicon.svg
/favicon-32.png
/favicon.ico
/og-image.svg
/og-image.png
/README.md
```

- `index.html` loads classic scripts only. No `type="module"`, no build step, no framework.
- `css/styles.css` holds the full design system, responsive rules, reduced-motion fallbacks, print rules and constrained-device fallback.
- `js/app.js` holds navigation, preloader, cursor, hero canvas, reveals, the pinned workflow rail, economics, easter egg and scroll behaviour.
- `js/estimator.js` holds the wall estimator, FNV-1a reference ID, 5 × 5 reference mark and jsPDF export.
- GSAP, ScrollTrigger, Lenis, the Google Fonts files and jsPDF come from CDNs. If a CDN fails, the page remains readable and the estimator still recalculates; PDF generation reports a polite message instead of throwing.
- Google Fonts `@font-face` rules are inlined in `index.html` with pinned `fonts.gstatic.com` woff2 URLs (latin subset, plus the JetBrains Mono latin-ext subset that carries `₹`). That replaces a render-blocking `fonts.googleapis.com/css2` request without changing the families, `font-display: swap`, or the preconnect to `fonts.gstatic.com`. The generated stylesheet URL, if you would rather restore it, is `https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=JetBrains+Mono:wght@500;700&family=Sora:wght@600;700&display=swap`.
- jsPDF is not in the initial script list. `js/estimator.js` appends the CDN script on the first `Download PDF` click and retries politely if it fails.

## Rasterisation

The SVG sources are committed. The PNG and ICO files shipped in this folder must be rebuilt from them before deploy when the SVGs change.

### macOS (`sips`)

```bash
sips -s format png -z 32 32 favicon.svg --out favicon-32.png
sips -s format png -z 630 1200 og-image.svg --out og-image.png
```

### Cross-platform (`rsvg-convert`)

```bash
rsvg-convert -w 32 -h 32 favicon.svg -o favicon-32.png
rsvg-convert -w 1200 -h 630 og-image.svg -o og-image.png
```

### Cross-platform (`sharp` via Node)

```bash
node -e "require('sharp')('favicon.svg').resize(32,32).png().toFile('favicon-32.png')"
node -e "require('sharp')('og-image.svg').resize(1200,630).png().toFile('og-image.png')"
```

### ICO from the 32px PNG (ImageMagick)

```bash
magick favicon-32.png -define icon:auto-resize=16,32,48 favicon.ico
```

## Validation and QA

Run these from the project root.

```bash
grep -rniE 'soundproof|fire-rated|certified|acoustic panel|100% recycled|eco-friendly panels|sustainable solution|traceable|quote|quotation' index.html js/ css/
grep -rniE 'tested|proven' index.html js/ css/ | grep -viE 'untested|not tested|no validated|not proven'
grep -c 'No validated prototype performance' index.html
grep -c 'BB-' js/estimator.js
grep -n 'tier.*title=' index.html js/app.js
grep -c 'MoEFCC' index.html
```

Expected: zero lines for checks 1 and 5; no non-negated hits for check 2; at least three disclaimer lines; at least one `BB-` reference; at least one MoEFCC line. Confirm the live URL returns `200`.

Manual checks:

- Default estimator state is Custom 4 × 6 m, 20 mm, waste on. The UI must show **104 panels** and **₹96,050**.
- Square 24 m², 20 mm, waste on must show **104 panels** and **₹96,010**.
- The economics slider defaults to 100 and shows ₹75,000 revenue, ₹45,000 variable, ₹15,000 fixed and ₹15,000 surplus.
- Block `fonts.gstatic.com`, reload, and confirm the layout still reads correctly with the system fallbacks.
- Force reduced motion and confirm all final values are visible, nothing loops, and the PDF still downloads.
- Open `index.html` from `file://` and confirm there are no console errors other than blocked CDN requests when offline.
- Mobile 360px: no horizontal scroll, the nav sheet works, the estimator stacks, and the PDF still generates.

## Resolved spec conflicts

These points were decided with the build owner before implementation:

1. **Claims block location.** The literal block lives in this README; `index.html` and `js/app.js` carry a pointer comment. This keeps QA check 1 at zero while preserving the full policy.
2. **Validation heading.** The H2 is "What must be validated next." instead of "What must be proven next." because §2 bans "proven" and QA check 2 flags it.
3. **Source URL.** The verified PIB release is used, so the 41.36 lakh figure ships with the visible caveat.
4. **Gate chips.** Gates 01–04 read `QUEUED`; gate 05 reads `IN PROGRESS`.
5. **Team grid.** Six cards do not fit a strict 2 × 3 grid while one card spans two columns. The desktop grid is three columns; Rodhika's card spans two, and the final placeholder card spans the full row.
6. **Stat count.** The counter runs to 41.36 with two decimals so it lands on the published figure.
7. **Font loading.** The families, weights, `font-display: swap` and preconnect are as briefed, but the `@font-face` block is inlined with pinned woff2 URLs instead of a separate `fonts.googleapis.com/css2` request. The request cost about 650 ms of render-blocking time on mobile emulation; inlining it cleared the §18 Performance target without a font-visibility trade-off. If the pinned URLs ever stop resolving, the documented system fallbacks take over and the page stays readable.
8. **PDF payload.** jsPDF loads on the first download click rather than on page load, so 94 KB of PDF code stays out of the critical path. The button shows a busy state and a polite failure message if the CDN is unreachable.

## Deployment

1. Rebuild `favicon-32.png`, `favicon.ico` and `og-image.png` if the SVGs changed.
2. Drag the folder into Netlify, or push it to a GitHub Pages branch.
3. For a project-site subpath, the root-absolute `og:image` path `/og-image.png` should be changed to the deployed absolute URL. The favicon links are relative so they work from `file://` and from a subpath.
4. No environment variables, server code or build command are required.
