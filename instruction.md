# BubbleBricks: Master Build Spec (Final, Consolidated)


## 0. Role and objective

You are a senior front-end engineer and motion designer building an award-grade, fully static marketing site for **BubbleBricks**, a student or early-stage materials concept.

The look is Frutiger Aero meets deep-sea glass: glossy bubbles, aqua light, translucency, optimistic technology. The copy is ruthlessly honest and hedged. The tension between "beautiful glassy object" and "nothing is proven yet" is the brand. Do not resolve it. Design around it.

The site must pass two tests:
- A design jury would screenshot it.
- A product person would trust it.

---

## 1. Product truth sheet

Do not invent anything beyond this section.

**Name:** BubbleBricks

**What it is:** A reuse-led concept for turning selected, recovered used bubble wrap into modular interior panels.

**Stage:** `CONCEPT / PROPOSED PILOT`. No validated prototype performance is claimed anywhere.

**Approved taglines** (use verbatim, choose one per placement):
- "Packaging waste, re-formed."
- "Two everyday challenges. One material opportunity."
- "A reuse-led panel concept, built around testing."
- "From collection to a pilot-ready prototype."
- "Exploring modular interior panels made from selected, recovered bubble wrap."

**Three pillars** (exact copy):
- **MODULAR**: Repeatable units for flexible layouts.
- **REUSE-LED**: Uses selected recovered packaging.
- **TEST-FIRST**: No unverified acoustic or safety claims.

**Pilot economics** (illustrative assumptions):

| Line | Value |
|---|---|
| Panels per month | 100 |
| Selling price per panel | ₹750 |
| Variable cost per panel | ₹450 |
| Fixed costs per month | ₹15,000 |
| Revenue | ₹75,000 |
| Variable costs | ₹45,000 |
| Fixed costs | ₹15,000 |
| **Operating surplus** | **₹15,000** |
| Contribution margin | ₹300 per panel |
| **Break-even** | **50 panels per month** |

Verbatim footnote, shown in the economics section:
> Illustrative: 100 × ₹750 = ₹75,000 revenue; 100 × ₹450 = ₹45,000 variable cost; less ₹15,000 fixed costs.

**Plastic waste statistic** (gated, see §2):
- `41.36 lakh` tonnes: India reported plastic waste, FY 2022-23.
- On-screen caveat, never hidden: **"All plastic categories, not bubble wrap alone."**
- Source line: *Source: MoEFCC reply to Lok Sabha Question 5020, 23 Mar 2026; based on SPCB/PCC data reported to CPCB.*
- Footer must carry the full source with a live URL.

**Four open validation questions** (styled as open, never as done):
- Material formulation
- Sound absorption
- Fire behaviour
- Durability
- Safe installation

**Workflow.** One section with two aligned lanes:

| Step | Lane A: material journey | Lane B: validation gate |
|---|---|---|
| 01 | **RECOVER**: Collect suitable used bubble wrap from packaging shops and warehouses | Source quality check |
| 02 | **SORT**: Reject damaged or contaminated material | Contamination gate |
| 03 | **PREPARE**: Clean and prepare selected wrap | Cleanliness and handling check |
| 04 | **FORM**: Combine with a tested backing or binder, make small panel prototypes | Prototype build check |
| 05 | **VALIDATE**: Acoustics, fire behaviour, durability | Test results gate |

Lane A labels describe planned work. Lane B gates show status chips: `QUEUED` or `IN PROGRESS`. Never `PASSED`.

**Team:** 6 people. One known name: **Rodhika Agarwal**. The other five are placeholders.

---

## 2. Claims policy

Write this block as a comment at the top of `app.js` and `index.html`, and honour it in every string.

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
- **Source gate:** if the MoEFCC URL cannot be confirmed at build time, the stat block shows a `[source pending verification]` chip and the stat is not published. Do not ship an unverified figure.
- Nothing is described as completed. Every process step, collection, prototype, test, and result is written in future or conditional tense: "will", "proposed", "planned", "explores", "proposes". The only completed facts are that the concept exists and that the illustrative model is derived from it. If a sentence could read as "we did this," rewrite it as "we propose this" or delete it.

---

## 3. Technical constraints

### 3.1 Static delivery
- Fully static. No backend, no build step, no npm, no framework.
- Must open correctly from `file://` and deploy by drag-and-drop to GitHub Pages or Netlify.
- Use classic `<script>` tags, never `type="module"` (ES modules are blocked over `file://`).

### 3.2 File structure
```
/index.html
/css/styles.css
/js/app.js          (UI, motion, canvas, scroll, nav, cursor)
/js/estimator.js    (calculator, reference ID, reference mark, PDF)
/favicon.svg
/favicon-32.png     (rasterised from SVG at build)
/favicon.ico        (fallback)
/og-image.svg       (source)
/og-image.png       (rasterised 1200×630, the shipped file)
/README.md          (build notes and rasterisation commands)
```

### 3.3 CDN libraries (all optional; the page must work if a CDN fails)
- GSAP 3 with ScrollTrigger: pinning the process rail, scroll-linked reveals.
- Lenis: smooth scroll.
- jsPDF: estimate PDF.
- Google Fonts: Sora (600, 700), Inter (400, 500), JetBrains Mono (500, 700). Loaded with `font-display: swap` and preconnect.

### 3.4 Other constraints
- No images. Everything is CSS, SVG, canvas, or type. No stock photography. No video.
- No three.js or any 3D library. Fake depth with transforms and gradients.
- Vanilla JS beyond the CDNs. Target under 60 KB of your own JS, gzipped.

### 3.5 Lenis and ScrollTrigger glue (required)

Without this, the pinned process rail jitters or desyncs. Use verbatim:

```js
const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```

Lenis and ScrollTrigger share the GSAP ticker. Never run `requestAnimationFrame(lenis.raf)` in parallel with it.

### 3.6 Low-power guard
```js
const lowPower =
  matchMedia('(pointer: coarse)').matches ||
  (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
  matchMedia('(prefers-reduced-motion: reduce)').matches;
if (lowPower) heroCanvas.style.display = 'none'; // static gradient remains
```

---

## 4. Design system

### 4.1 Colour tokens

```css
:root {
  --deep:        #062A33;   /* page base, underwater */
  --deep-2:      #0B3A47;   /* gradient partner, fallback glass */
  --deep-3:      #04202A;   /* footer, darkest */
  --aqua:        #4FD1E0;   /* primary accent, links, focus */
  --aqua-light:  #A8EDF5;   /* highlights, glow, labels */
  --eco:         #5FC98C;   /* eco signal, success */
  --lime:        #C8F26B;   /* ONLY for ₹ figures and the hero stat */
  --warn:        #F2A65A;   /* operating deficit state */
  --glass:       rgba(255,255,255,.10);
  --glass-2:     rgba(255,255,255,.05);
  --hairline:    rgba(255,255,255,.26);
  --hairline-2:  rgba(255,255,255,.12);
  --ink:         #EAF7FA;                 /* body text, ≥4.5:1 on --deep */
  --ink-2:       rgba(234,247,250,.82);   /* secondary text */
  --ink-3:       rgba(234,247,250,.72);   /* labels, footnotes, anything under 14px */
  --ink-4:       rgba(234,247,250,.55);   /* DECORATIVE ONLY, never text under 14px */
}
```

**Colour rules:**
- Aqua is the base accent. Eco-green is the signal accent. Lime is reserved for money and the hero stat.
- Never green-on-green.
- The page should read as "deep water with glass in it," not "sustainability brochure."
- Text under 14px must use `--ink-3` or higher. `--ink-4` is for hairlines and ghost numerals only.
- Contrast check: `--ink-3` over `#062A33` is about 7.4:1. The old 0.48 alpha was about 4.0:1 and fails.
- Any glass card carrying body text gets an inner scrim `rgba(6,42,51,.35)` behind the text. Test contrast after the scrim, not before.

### 4.2 Typography

**Stacks** (the page must remain readable and structurally intact with zero Google Fonts loaded):
```css
--font-display: 'Sora', 'Avenir Next', 'Segoe UI', system-ui, sans-serif;
--font-body:    'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
--font-mono:    'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
```

**Scale:**
- Display: Sora 600 and 700, tracking `-0.03em`, line-height 0.95 to 1.05.
- Body: Inter 400 and 500, 16 to 17px, line-height 1.65, max 62ch.
- Numbers, IDs, prices, and footnotes with figures: JetBrains Mono, `font-variant-numeric: tabular-nums`.
- Eyebrow labels: Inter 500, 11px, `letter-spacing: .16em`, uppercase, `--ink-3`.
- Size steps: `12 / 14 / 16 / 18 / 22 / 30 / 44 / 64 / clamp(52px, 7vw, 104px)`.

### 4.3 Spacing and layout
- 8px base unit.
- Section padding: `clamp(72px, 10vw, 148px)` vertical.
- Container: `max-width: 1240px`, gutters `clamp(20px, 5vw, 64px)`.
- Asymmetric bias: headings left, supporting content offset right. No dead-centre everything.

### 4.4 Recipes (do not deviate)

**Glass panel:**
```css
.glass {
  background: linear-gradient(160deg, rgba(255,255,255,.16), rgba(255,255,255,.05));
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  border: 1px solid var(--hairline);
  border-radius: 22px;
  box-shadow:
    0 24px 48px -24px rgba(2,30,40,.6),
    inset 0 1px 0 rgba(255,255,255,.45);  /* This inset line IS the Aero look. Never remove. */
}
```

**Bubble:**
```css
.bubble {
  border-radius: 50%;
  background: radial-gradient(circle at 32% 28%,
    #fff 0%, rgba(255,255,255,.75) 14%,
    rgba(140,225,240,.35) 46%, rgba(10,80,100,.22) 78%);
  box-shadow:
    inset -6px -8px 16px rgba(255,255,255,.55),
    inset 5px 7px 14px rgba(0,70,90,.14),
    0 8px 18px -6px rgba(0,50,70,.35);
}
```

### 4.5 Motion tokens
```js
const MOTION = {
  pop:    'cubic-bezier(.34,1.56,.64,1)',  // overshoot: bubbles, buttons, chips
  expo:   'cubic-bezier(.16,1,.3,1)',      // reveals, wipes, counts
  smooth: 'cubic-bezier(.4,0,.2,1)',       // hovers, nav
  dur: { fast: 180, base: 320, slow: 600, crawl: 900 }
};
```

**Animation rules:**
1. Every animation has a reason: reveal, orient, confirm, or delight. No idle decoration.
2. Concurrency is governed by the state machine in §13, not by this list.
3. Every animation has a `prefers-reduced-motion` fallback that shows the final state instantly.
4. Animate only `transform`, `opacity`, `filter`, and `clip-path`. Never `top`, `left`, `width`, or `height`.
5. Stagger children 40 to 70ms, never more than 8 in one chain.

---

## 5. Global page architecture

### 5.1 Layer stack (bottom to top)
1. Fixed background: two radial gradients (aqua top-left at 18% opacity, eco bottom-right at 10%) on `--deep`, drifting on a 40s loop.
2. Fixed grain overlay: inline SVG `feTurbulence`, 4% opacity, `mix-blend-mode: overlay`.
3. Page content.
4. Fixed glass nav.
5. Custom cursor.
6. Preloader (exits once).

### 5.2 Section and nav map (canonical)

Nav labels equal section titles. No synonyms.

| Section | Anchor | Section label | Nav label |
|---|---|---|---|
| Hero | `#top` | none | (wordmark) |
| 01 | `#problem` | THE PROBLEM | Problem |
| 02 | `#solution` | THE SOLUTION | Solution |
| 03 | `#process` | PROCESS | Process |
| 04 | `#model` | PILOT MODEL | Model |
| 05 | `#estimator` | PILOT ESTIMATOR | Estimate |
| 06 | `#team` | TEAM | Team |
| 07 | `#validation` | NEXT VALIDATION | Validation |

Code comment: *"Nav labels must equal section titles. If a section is renamed, the nav label changes in the same commit."*

Desktop: seven links, 13px, `--ink-2`. Collapse to a hamburger below **1100px**.

### 5.3 Global elements

- **Preloader:** deep background. A single large bubble fills with aqua as a 0 to 100 counter runs in JetBrains Mono. The bubble then pops (scale 1.35, opacity 0, ring ripple) and the page reveals. Hard cap 1.6s. Skipped entirely under reduced motion.
- **Scroll progress bar:** 2px lime line at the very top, `scaleX` driven by scroll.
- **Sticky nav:** glass, full width. 72px shrinks to 56px after 120px of scroll. Left: wordmark "BubbleBricks" in Sora, with the two B's rendered as small bubbles. Right: anchor links with underline-draw hover. Active section gets a filled 5px aqua dot that slides between links. Mobile: full-screen glass sheet with staggered link reveal.
- **Persistent stage chip:** pill in the nav, repeated in the hero. Reads `CONCEPT / PROPOSED PILOT` with a pulsing aqua dot. Never scrolls away.
- **Custom cursor** (`pointer: fine` only): 8px aqua dot and 32px glass ring trailing with lerp 0.18. The ring grows to 64px over links and buttons. Over any `.bubble`, the ring becomes a dashed circle and a click triggers the pop. Native cursor hidden only on fine pointers. Restored instantly under reduced motion or on touch.
- **Smooth scroll:** Lenis, `lerp: 0.09`. Anchors get `scroll-margin-top: 96px`.
- **Card spotlight:** on every `.glass` card, a radial gradient at 12% white follows the pointer through `--mx` and `--my`, updated on `pointermove` and throttled to rAF.
- **Section labels:** every section numbered `01 / THE PROBLEM` and so on, in eyebrow style, with a 40px hairline that draws in.

---

## 6. Section specs

### 0. Hero (`#top`)
- **Layout:** full viewport. Content weighted bottom-left, not centred.
- **Canvas bubble field** behind everything:
  - Count: `min(70, floor(w × h / 22000))`.
  - Radius 6 to 34px.
  - Drift 0.08 to 0.3 px per frame with slight sinusoidal sway.
  - Soft-wrap at edges.
  - Mouse repel within 140px (ease out, 3px per frame).
  - `devicePixelRatio` capped at 2.
  - Pauses on tab hidden and when the hero leaves the viewport (IntersectionObserver).
  - Hidden entirely in low-power mode (§3.6).
- **Eyebrow:** `CONCEPT / PROPOSED PILOT` with pulsing dot.
- **H1:** "Packaging waste, re-formed." Revealed word by word: clip-path wipe up, y-translate, blur to sharp. 60ms stagger, expo, 900ms.
- **Sub:** "BubbleBricks explores modular interior panels made from selected, recovered bubble wrap, built around testing, not claims."
- **CTAs:**
  - `See the pilot model`: primary, lime-to-aqua gradient, magnetic hover, bubble icon that pops on hover. Links to `#model`.
  - `Size a wall`: ghost glass with hairline border. Links to `#estimator`.
- **Micro-line under CTAs:** "No validated prototype performance is claimed yet." `--ink-3`, 12px.
- **Scroll cue:** small bubble bouncing 8px on a 2.4s loop, with "scroll" label.
- **Parallax** (desktop only): hero content `y: +60`, opacity to 0.4. Canvas `y: +120`.

### 01. The problem (`#problem`)
- **Label:** `01 / THE PROBLEM`
- **H2:** "Two everyday challenges. One material opportunity."
- **Two glass cards** side by side, stacked on mobile. Each has a ghosted numeral behind the title at 8% opacity.
  - **01 PACKAGING WASTE:** "Bubble wrap protects products during delivery. After use, it can become difficult-to-recover mixed packaging waste."
  - **02 INDOOR SOUND:** "Classrooms, offices and studios can experience echo and reverberation. The right treatment depends on room conditions."
- **Stat block, full width:**
  - `41.36 lakh` at `clamp(52px, 8vw, 112px)`, lime, JetBrains Mono.
  - Counts 0 to 41.36 on enter (1.4s, expo, one decimal, `tabular-nums`).
  - Label: "tonnes: India reported plastic waste, FY 2022-23."
  - Caveat directly beneath in `--ink-2`: "All plastic categories, not bubble wrap alone."
  - Source in 11px `--ink-3`, with a hairline above, and the live URL.
  - **Gated:** if the source is unverified, replace the stat with `[source pending verification]` and do not render the number.
- **Closing question**, centred in a glass strip, italic, aqua-light: *"Can suitable recovered packaging become a useful modular interior panel?"*
- **Reveals:** cards stagger 80ms. The stat hairline draws left to right via `scaleX`.

### 02. The solution (`#solution`)
- **Label:** `02 / THE SOLUTION`
- **H2:** "A reuse-led panel concept, built around testing."
- **Three pillar cards** (MODULAR, REUSE-LED, TEST-FIRST):
  - Icons: a small SVG bubble; a recycle-style arrow drawn without the cliché; a checkmark inside a dashed circle.
  - 3D tilt on pointer (±6deg, `perspective: 800px`).
  - Sheen sweep on hover.
- **Merged five-step flow** (the signature graphic):
  - **Desktop (≥900px, no reduced motion):** pinned horizontal scroll rail. Section pins for about 2.5 viewport heights. A dashed aqua line draws itself through `stroke-dashoffset` as you scroll, connecting five nodes. Each node is a glass capsule with step number, Lane A action, and a smaller Lane B gate label beneath in `--ink-3`. Nodes scale 0.94 to 1 and brighten as the line reaches them.
  - **Mobile or reduced motion:** vertical timeline with the same draw-on-scroll line. Pinning is disabled below 900px.
  - **Step 05 VALIDATE:** dashed border, pulsing dot, label `IN PROGRESS`.

### 03. Process (`#process`)
- **Label:** `03 / PROCESS`
- **H2:** "From collection to a pilot-ready prototype."
- **Sub:** "A simple workflow keeps material quality and safety checks visible at every stage."
- **Layout:** the Lane B gates expanded as a vertical rail on the left, with alternating content blocks. Gates: SOURCE, SORT, PREPARE, PROTOTYPE, TEST. Each gate carries a status chip: `QUEUED` or `IN PROGRESS`.
- **Current-stage banner:** glass, dashed border, aqua dot. Text: `CURRENT STAGE: CONCEPT / PROPOSED PILOT. No validated prototype performance is claimed yet.`
- **Planned next step callout:** "Build small samples and compare material, acoustic and safety test results before customer installation."
- **Easter egg (small, capped):** an 8 × 5 grid of tappable bubbles labelled "pop one." Counter reads "0 / 40: we know, it's satisfying." Pops only, no reward, no reset. Hidden under reduced motion.

### 04. Pilot model (`#model`)
- **Label:** `04 / PILOT MODEL`
- **H2:** "A simple direct-sale pilot model."
- **Micro-copy above:** "Illustrative monthly scenario from the existing BubbleBricks project deck. Assumptions, not actual results."
- **Input strip:** four glass tiles: `100` panels per month, `₹750` selling price per panel, `₹450` variable cost per panel, `₹15,000` fixed per month. Each figure in JetBrains Mono, lime, with a tiny label above. Each tile sits within one line of the word *illustrative*.
- **Economics slider and chart:** specified in §10.
- **Operating surplus panel:** large `₹15,000` in lime, counts up on enter. Label `OPERATING SURPLUS`.
- **Break-even marker:** pinned at 50 on the axis. Hairline and label `BREAK-EVEN 50 PANELS / MONTH`.
- **Footnote:** verbatim calculation string (§1), `--ink-3`, 12px, above a hairline.
- **Cost composition:** thin stacked bar. ₹45,000 variable (translucent) and ₹15,000 fixed (solid deep) against ₹75,000 revenue (aqua). Labelled.

### 05. Pilot estimator (`#estimator`)
- **Label:** `05 / PILOT ESTIMATOR`
- **H2:** "Size a pilot wall."
- Full spec in §8.
- Visual feel: a lab console with glass instrument panels, not a checkout.

### 06. Team (`#team`)
- **Label:** `06 / TEAM`
- **H2:** "Six people, one material question."
- **Grid:** 2 × 3 glass cards. Each has a 48px initials sphere (bubble recipe, initials in Sora 600, deep ink), name, and role.
- **Rodhika Agarwal's card:** spans 2 columns on desktop, larger sphere. Role line:
  ```html
  <!-- TODO: replace [[ROLE]] with Rodhika's actual title before launch.
       Do not invent one. This applies to every team member. -->
  Role: [[ROLE]]
  ```
- **Other five:** `[[MEMBER 2 NAME]]` through `[[MEMBER 6 NAME]]`, `[[ROLE]]`, each with a TODO comment.
- **Hover:** sphere scales 1.06, light sheen sweeps across the card at 12% white, card lifts 4px.

### 07. Next validation (`#validation`)
- **Label:** `07 / NEXT VALIDATION`
- **H2:** "What must be proven next."
- **Chips**, wrapping on mobile: Material formulation, Sound absorption, Fire behaviour, Durability, Safe installation.
  - Styled as open or locked: dashed hairline border, `--ink-2` text, small hollow circle instead of a check.
  - Stagger in from `y: 16`, opacity 0 on scroll-in.
- **Closing note:** "Planned next step: build small samples and compare material, acoustic and safety test results before customer installation."

### 08. Footer
- Deep-3 background, top hairline.
- **Marquee:** `CONCEPT / PROPOSED PILOT · NOT VALIDATED ·` repeated, scrolling left over 40s linear. 11px uppercase `--ink-3`. Pauses on hover. Disabled under reduced motion.
- **Contact placeholder:** `garvit.26bcan0762@jecrcu.edu.in`.
- **Sources list:** MoEFCC reply with live URL, and the illustrative model note.
- **Disclaimer block:** 11px, `--ink-3`. Repeats: "No validated prototype performance is claimed yet."
- **Back-to-top bubble:** bottom right, 48px. Pops on click and smooth-scrolls to top.

---

## 7. Animation inventory

Every row needs its reduced-motion fallback honoured. Concurrency is governed by §13.

| # | Element | Trigger | Motion | Tokens |
|---|---|---|---|---|
| 1 | Preloader bubble | load | Fill and counter 0 to 100, pop-out | expo, ≤1600ms |
| 2 | Hero H1 words | load | Clip-path wipe, y, blur | expo, 900ms, 60ms stagger |
| 3 | Hero sub and CTAs | load | y: 24, opacity 0 to 1 | expo, 600ms, 120ms delay |
| 4 | Canvas bubbles | rAF | Drift, sway, mouse repel | 0.08 to 0.3 px/f |
| 5 | Scroll progress bar | scroll | scaleX 0 to 1 | linear |
| 6 | Nav shrink | scroll past 120px | 72 to 56px, blur up | smooth, 180ms |
| 7 | Nav active dot | scroll | Slides between links | pop, 320ms |
| 8 | Cursor ring | rAF | Lerp follow, scale on hover | lerp 0.18 |
| 9 | Cursor bubble state | hover `.bubble` | Dashed ring, click pops | pop |
| 10 | Card spotlight | pointermove | Radial gradient at `--mx`, `--my` | 0ms, rAF throttled |
| 11 | Section label hairline | enter | scaleX 0 to 1 from left | expo, 600ms |
| 12 | Section headings | enter | Clip-path wipe up | expo, 700ms |
| 13 | Generic reveals | enter | y: 28, opacity 0 to 1, blur 4 to 0 | expo, 600ms, 60ms stagger |
| 14 | Problem stat | enter | Count 0 to 41.36 | expo, 1400ms |
| 15 | Stat hairline | enter | scaleX draw | expo, 800ms |
| 16 | Pillar cards | pointermove | 3D tilt ±6deg | smooth, 120ms |
| 17 | Pillar sheen | hover | Diagonal gradient sweep | smooth, 500ms |
| 18 | Process rail pin | scroll | Pin and horizontal translate | ScrollTrigger scrub |
| 19 | Process dashed line | scroll | stroke-dashoffset draw | scrub |
| 20 | Process nodes | line reaches | scale 0.94 to 1, opacity 0.5 to 1 | pop, 320ms |
| 21 | Validation chip pulse | loop | Dot opacity 0.3 to 1 to 0.3 | 2s ease-in-out |
| 22 | Economics bars | enter or slider | Width animates to value | expo, 600ms |
| 23 | Break-even marker | enter | Slides in from right with overshoot | pop, 600ms |
| 24 | Surplus number | value change | Count-up | expo, 400ms |
| 25 | Deficit state | value below 0 | Colour to `--warn`, 6px shake once | 320ms |
| 26 | Estimator bubble grid | recalc | Pop-in, 6ms stagger, capped at 110 | pop, 300ms |
| 27 | Estimator total | recalc | Count-up | expo, 400ms |
| 28 | Reference mark | recalc | Cells fade in, 10ms stagger | smooth, 400ms |
| 29 | Tier buttons | select | Gradient fill and 1px aqua ring | pop, 180ms |
| 30 | Team spheres | hover | Scale 1.06 and sheen sweep | pop, 260ms |
| 31 | Validation chips | enter | Stagger y: 16, opacity 0 to 1 | expo, 500ms, 70ms stagger |
| 32 | Footer marquee | loop | translateX −50% | linear, 40s |
| 33 | Back-to-top bubble | click | Pop, then scroll to 0 | pop |
| 34 | Bubble easter egg | click | Scale 1.25, fade, ring ripple | pop, 300ms |
| 35 | Anchor navigation | click | Lenis smooth scroll | lerp 0.09 |

**Do not add:** scroll-jacking beyond the one pinned process rail, page transitions, parallax on mobile, auto-playing sound, or a full-screen bubble-pop field.

---

## 8. Estimator: full spec

### 8.1 Config (single source of truth)

```js
const CONFIG = {
  panelM2: 0.25,          // 500 × 500 mm module
  wasteRate: 0.08,        // cutting and breakage allowance
  trimPerM: 95,           // edge trim, ₹ per linear metre
  handling: 1500,         // flat pilot handling and packing, ₹
  gst: 0.18,
  base: 750,              // ₹ per panel, matches the deck
  areaMin: 1, areaMax: 60, areaStep: 0.5, areaDefault: 24,
  customDefault: { w: 4, h: 6 },   // 4 × 6 m = 24 m²
  tiers: [
    { id: '10', label: '10 mm', mult: 0.85, note: 'Thinner profile option' },
    { id: '20', label: '20 mm', mult: 1.00, note: 'Reference thickness' },
    { id: '30', label: '30 mm', mult: 1.30, note: 'Deeper profile option' }
  ]
};
```

### 8.2 Model

```
area       = shape === 'custom' ? width × height : sliderArea
perimeter  = shape === 'custom' ? 2 × (width + height) : 4 × √area
price      = round(base × tier.mult)              // 638, 750, 975
gross      = area × (waste ? 1.08 : 1)
panels     = max(1, ceil(gross / 0.25))
trimM      = round(perimeter × 10) / 10
subtotal   = panels × price + round(trimM × 95) + 1500
gst        = round(subtotal × 0.18)
total      = round((subtotal + gst) / 10) × 10
```

**Perimeter label** (in the UI and the PDF config table): *"Perimeter is an estimate. Square-wall assumption unless custom dimensions are entered."*

### 8.3 Controls

**Wall shape** (above the area field):
```
Wall shape:  ( ) Square: perimeter = 4 √area
             (•) Custom: width × height

If Custom:
  Width  [ 4 ] m
  Height [ 6 ] m
  Area       = width × height        (derived, read-only)
  Perimeter  = 2 × (width + height)  (derived, read-only)
```
- Default is **Custom, 4 × 6 m**.
- In Custom mode, the area slider follows the derived area. If width × height falls outside 1 to 60 m², show an inline error and clamp the calculation to the range.
- Width and height inputs: `type="number"`, step 0.1, min 0.5, labelled.

**Area slider** (Square mode, and the synced readout in Custom mode):
- 1 to 60 m², step 0.5, default 24.
- Gradient track (aqua to eco), bubble-shaped thumb using the bubble recipe.
- Synced number input below, clamped to the same range.
- At the 60 m² ceiling with waste on: 260 panels (60 ÷ 0.25 × 1.08 = 259.2, rounded up).

**Tier buttons:** three side by side. Each shows label, unit price, and estimated total for the current area and waste setting, live. No hover-only tooltips.

```
┌──────────┐ ┌──────────┐ ┌──────────┐
│ 10 mm    │ │ 20 mm    │ │ 30 mm    │
│ ₹638 /u  │ │ ₹750 /u  │ │ ₹975 /u  │
│ ≈ ₹82,310│ │ ≈ ₹96,050│ │ ≈₹123,660│
└──────────┘ └──────────┘ └──────────┘
```
Figures shown are for the Custom 4 × 6 m default with waste on. They update live. Reachable by keyboard. `aria-pressed` marks the selected tier.

**Waste toggle:** checkbox "Include 8% cutting waste", default on.

**Reference block:** 5 × 5 reference mark and the label `ESTIMATE REFERENCE`.

### 8.4 Live estimate card (glass-inner)
- Header row: `ILLUSTRATIVE PILOT ESTIMATE` and `Generated {date} · Asia/Kolkata`.
- **Bubble grid:** one bubble per panel, pop-in, 6ms stagger, capped at 110 shown with a `+N` overflow label.
- Count line: `{N} panels · 0.25 m² each`.
- **Line items** (dashed separators, right-aligned tabular figures):
  - Panels: `N × ₹price`
  - Edge trim: `{trimM} m × ₹95`
  - Pilot handling and packing: flat
  - GST 18%
- **Total:** `clamp(28px, 4vw, 34px)`, lime, count-up on change.
- **Button:** `Download PDF estimate`, bubble icon that pops on click.
- **Live announcement:** `aria-live` region reads "Estimate PDF downloaded" after a successful download.
- **Disclaimer:** "Illustrative assumptions from the pilot model. No validated acoustic, fire, durability or installation performance is claimed. This is not a commercial offer."

### 8.5 Reference ID and reference mark

```js
function makeRef(state) {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); // YYYY-MM-DD
  const seedStr = `${state.area}|${state.tier}|${state.waste}|${state.shape}|${state.w}x${state.h}|${today}`;
  const h = fnv1a32(seedStr);              // unsigned 32-bit
  const code = h.toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  return `BB-${code.slice(0, 4)}-${code.slice(4, 6)}`;
}
```
- Same inputs on the same IST calendar day give the same reference ID.
- **Reference mark:** 25 cells, 5 × 5. Fill bits come from a second FNV-1a hash of the reference ID string, so there are enough bits. The mark is deterministic and identical in the DOM and in the PDF.
- Copy: "Reference ID" and "Estimate reference." The mark is a *reference mark for this estimate*. It is not a traceability system.

### 8.6 Sanity checks (locked)

| Scenario | Panels | Subtotal | GST | Total |
|---|---|---|---|---|
| **Default: Custom 4 × 6 m (24 m²), 20 mm, waste on** | 104 | ₹81,400 | ₹14,652 | **₹96,050** |
| Square 24 m², 20 mm, waste on | 104 | ₹81,362 | ₹14,645 | **₹96,010** |
| Custom 4 × 6 m, 10 mm | 104 | ₹69,752 | ₹12,555 | ₹82,310 |
| Custom 4 × 6 m, 30 mm | 104 | ₹104,800 | ₹18,864 | ₹123,660 |

The UI must show **104 panels and ₹96,050** at default settings.

---

## 9. PDF spec

Generate with jsPDF. A4, mm units. Triggered by the download button. Saved as `BubbleBricks-Estimate-{REF}.pdf`.

**Currency glyph:** jsPDF's built-in Helvetica has no ₹. Use `Rs.` in the PDF only. Keep `₹` on the web.

**Layout:**
1. **Header band** (0 to 62mm): `--deep` fill with a lighter `--deep-2` strip. Wordmark "BubbleBricks", Helvetica-Bold 22, at (18, 28). Below it, "ILLUSTRATIVE PILOT ESTIMATE" in `--aqua-light`, 10pt.
2. **Three decorative bubbles** top right, layered solid circles: aqua body, light highlight, white specular. The glass look in print.
3. **Reference block** left: "Estimate reference" 9pt, then the ID in Courier-Bold 12, lime. Right-aligned: "Generated {date} · Asia/Kolkata". **No validity date.**
4. **CONFIGURATION** table:
   - Wall shape (Square or Custom) and dimensions
   - Wall area
   - Panel thickness with the neutral tier note
   - Panel module (500 × 500 mm)
   - Cutting waste (on or off)
   - Panels required
   - Edge trim, with the perimeter assumption spelled out: "Perimeter is an estimate. Square-wall assumption unless custom dimensions are entered."
5. **COST BREAKDOWN:** each line with label, 8pt grey sub-line, amount right-aligned in `Rs.`.
6. **Subtotal, GST, TOTAL.** Total row in a `--deep` filled bar, lime figure.
7. **Reference mark:** 5 × 5 filled rectangles (aqua filled, pale empty), 3.4mm cells. ID beneath in 7pt grey.
8. **Disclaimer,** right-aligned, 7.5pt, wrapped: "Illustrative pilot pricing. Not a commercial offer and not binding. No validated acoustic, fire, durability or installation performance is claimed. Dimensions, waste and perimeter are assumptions to be confirmed at sample stage."

**Print stylesheet:**
```css
@media print {
  nav, canvas, .cursor, .grain, .preloader, .marquee, .back-to-top { display: none !important; }
  body { background: #fff; color: #062A33; }
  .glass { background: #fff; backdrop-filter: none; border: 1px solid #ccc; box-shadow: none; }
  .estimate-card { break-inside: avoid; }
}
```

---

## 10. Economics slider (§6.04, row 22)

```
CONTROL       Panels per month
RANGE         0 to 200, step 5
DEFAULT       100          (matches the deck's illustrative month exactly)
SNAP          on release, if |v − 50| ≤ 3, snap to 50 (break-even)
DRIVES        revenue  = v × 750
              variable = v × 450
              fixed    = 15,000    (constant, does not scale with v)
              surplus  = revenue − variable − fixed

CHART         Three horizontal bars, width as % of the 200-panel maximum:
                Revenue        aqua fill, 100% opacity
                Variable cost  aqua fill, 30% opacity
                Fixed cost     flat hairline stroke, does not grow with v
              Values right-aligned, JetBrains Mono, tabular.

MARKER        Pinned at v = 50 on the x-axis.
              Dashed vertical hairline.
              Label: BREAK-EVEN · 50 PANELS / MONTH
              Slides in from the right with pop easing on enter.

SURPLUS       ≥ 0: lime, label "OPERATING SURPLUS"
              < 0: --warn, label "OPERATING DEFICIT", 6px shake once, no loop

READOUT       "100 panels → ₹75,000 revenue − ₹45,000 variable − ₹15,000 fixed
                = ₹15,000 operating surplus"   (verbatim, tabular figures)
              The readout is also an aria-live region, debounced to 300ms.

REDUCED       Slider still works. Bars jump to value. No count-up, no
              marker slide, no shake. Figures final on change.
```

**Required:** at the default of 100, every figure on screen matches the deck exactly. The first load *is* the deck's illustrative month.

**Input:** `<input type="range">` with a proper `<label>`. Keyboard arrows work natively.

---

## 11. Accessibility

- `<html lang="en">`, semantic landmarks, one `<h1>`, ordered heading levels.
- Skip link to `<main>` as the first focusable element.
- All interactive elements are real `<button>` or `<a>`.
- Visible focus ring everywhere: `outline: 2px solid var(--aqua); outline-offset: 3px`. Never `outline: none` without a replacement.
- Body text contrast ≥ 4.5:1 against its actual backdrop, measured after the scrim.
- Text under 14px uses `--ink-3` or higher (§4.1).
- Canvas, marquee, cursor, and easter egg are `aria-hidden="true"`.
- Estimate PDF button announces success via `aria-live`.
- `prefers-reduced-motion` respected globally: Lenis disabled, canvas drift off, pinning off, marquees off, count-ups show final value, cursor off, preloader shows final frame. The page must still be beautiful and complete.
- Fully keyboard navigable in logical order.
- Touch targets ≥ 44px.
- Tier buttons and wall-shape radios are keyboard-operable with visible focus.

---

## 12. Performance

### 12.1 Budgets
- LCP < 2.5s on 4G.
- Page weight < 900 KB including fonts and CDN libraries.
- No layout shift: reserve space for the estimator card, the stat, and all glass panels.

### 12.2 Rules
- Canvas: DPR capped at 2. rAF paused when the tab is hidden or the hero is offscreen. Bubble count scales with viewport.
- All scroll listeners passive and rAF-throttled. IntersectionObserver for reveals, not scroll math.
- `will-change` only on actively animating elements, removed after.
- **`backdrop-filter` cap: 6 elements at once.** Count at render. Overflow elements get solid `rgba` fills.
- Test on a mid-range Android.

### 12.3 Fallback for constrained devices

```css
@media (max-width: 900px), (pointer: coarse), (prefers-reduced-motion: reduce) {
  .grain        { display: none; }
  .bg-drift     { animation: none; }
  .glass,
  .glass-inner  { backdrop-filter: none; -webkit-backdrop-filter: none;
                  background: rgba(11,58,71,.72); }
}
```

---

## 13. Motion state machine

This is the rule for concurrency. It replaces any "two motions" guidance.

```
STATE "loading"        html[data-state="loading"]
  Running:   preloader bubble fill and counter
  Paused:    hero canvas, cursor, gradient drift, marquee,
             all scroll reveals, all IntersectionObservers
  Duration:  ≤ 1600ms, then transition to "idle"

STATE "idle"           html[data-state="idle"]
  Ambient (at most ONE visible in the viewport at any moment):
             hero canvas drift  OR  footer marquee  OR  validation pulse
             By design these never share a viewport. The rule is a guard.
  Reactive (fine pointer only):
             cursor lerp, card spotlight, tilt, hover sheen, pop
  Scroll-driven (always):
             progress bar, nav shrink, reveals, pin, draw-on-scroll line
  Interaction (momentary, always allowed):
             button pop, easter-egg pop, ripple

STATE "tab-hidden"     document.visibilityState === "hidden"
  Pause:     every rAF loop (canvas, cursor, gradient, Lenis, GSAP ticker)
  Resume:    on visibilitychange to "visible", pick up where paused

STATE "reduced-motion" prefers-reduced-motion: reduce
  Allowed:   opacity transitions, instant state changes
  Disabled:  transform loops, pinning, marquees, count-ups, cursor,
             canvas drift, preloader animation (show final frame)
  Bars, totals, reference IDs: final values only, no animation

NEVER:
  - Two looping ambient animations visible in the same viewport region
  - A scroll-triggered reveal running while the preloader is still up
  - A hover animation that continues after the pointer leaves
```

---

## 14. Meta, SEO, and social

```html
<title>BubbleBricks: modular interior panels from recovered bubble wrap (concept)</title>
<meta name="description" content="BubbleBricks is a concept-stage, reuse-led proposal exploring modular interior panels made from selected recovered bubble wrap. Illustrative pilot economics, a wall-area estimator, and an open validation plan. No validated prototype performance is claimed.">
<meta name="theme-color" content="#062A33">
<meta property="og:type" content="website">
<meta property="og:image" content="/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="BubbleBricks: concept-stage modular interior panels from recovered bubble wrap.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="alternate icon" href="/favicon.ico">
```

- **JSON-LD:** `Organization` only. Do **not** add `Product` schema. There is no product, and structured data claiming one is a false claim.
- **`favicon.svg`:** single bubble on `--deep`.
- **`og-image.svg`:** 1200 × 630, deep gradient, three bubbles, wordmark, `CONCEPT / PROPOSED PILOT` chip, one-line descriptor. The source file.
- **`og-image.png`:** rasterised from the SVG at build. The shipped file. Do not rely on SVG rendering in link cards.

---

## 15. Copy guardrails

Final checklist for every string:

- [ ] No fabricated metrics, testimonials, logos, certifications, partners, or press.
- [ ] No lorem ipsum anywhere, including placeholders. Use `[[PLACEHOLDER]]` format.
- [ ] Every ₹ figure sits within one line of the word *illustrative*.
- [ ] Every external statistic has its source within one line.
- [ ] "No validated prototype performance is claimed yet" appears in the hero, the process section, and the footer at minimum.
- [ ] Nothing is described as completed. All process, collection, prototype, test, and result language is future or conditional.
- [ ] The word "soundproof" appears nowhere.
- [ ] The 41.36 lakh figure is never presented as bubble-wrap-specific.
- [ ] The word "quote" and "quotation" appear nowhere. Use "estimate."
- [ ] The word "traceable" appears nowhere.
- [ ] The word "valid" does not describe the estimate.
- [ ] Rodhika's role is `[[ROLE]]`, not an invented title.

---

## 16. Output format and handoff

### 16.1 Files, in this exact order, complete

1. `/css/styles.css`
2. `/index.html`
3. `/js/app.js`
4. `/js/estimator.js`
5. `/favicon.svg` (inline SVG source)
6. `/og-image.svg` (inline SVG source)
7. `/README.md`: build notes. `favicon-32.png`, `favicon.ico`, and `og-image.png` must be rasterised from the SVGs before deploy. Include a one-line command for each:
   - `sips` (macOS) or `rsvg-convert` for PNG rasterisation
   - `sharp` (Node) as the cross-platform option
   - ICO from the 32px PNG via ImageMagick

### 16.2 Rules
- No abbreviations. Forbidden: `// rest of code`, `...`, "similarly for the others."
- Do not skip or merge sections to save space.
- **Stop at the first failure.** If a spec item is ambiguous, stop and ask. Do not invent a default.
- Run the QA script (§17) before declaring done.

---

## 17. QA script

Run these before declaring done.

```bash
# 1. Forbidden phrases: must return zero lines
grep -rniE \
  'soundproof|fire-rated|certified|acoustic panel|100% recycled|eco-friendly panels|sustainable solution|traceable|quote|quotation' \
  index.html js/ css/

# 2. "tested" and "proven" appear only in negated sentences
grep -rniE 'tested|proven' index.html js/ css/ | grep -viE 'untested|not tested|no validated|not proven'

# 3. Required disclaimer present at least 3 times
grep -c 'No validated prototype performance' index.html    # expect ≥ 3

# 4. Reference ID is BB-prefixed
grep -c 'BB-' js/estimator.js    # expect ≥ 1

# 5. No hover-only tooltip on tier buttons
grep -n 'tier.*title=' index.html js/app.js    # expect 0 lines

# 6. Source URL present
grep -c 'MoEFCC' index.html    # expect ≥ 1, and the URL must return HTTP 200

# 7. Manual math check (default Custom 4 × 6 m, 20 mm, waste on)
# area        = 24 m²
# gross       = 24 × 1.08 = 25.92
# panels      = ceil(25.92 ÷ 0.25) = ceil(103.68) = 104
# revenue     = 104 × 750 = 78,000
# perimeter   = 2 × (4 + 6) = 20.0 m
# trim        = 20.0 × 95 = 1,900
# handling    = 1,500
# subtotal    = 78,000 + 1,900 + 1,500 = 81,400
# GST 18%     = 14,652
# total       = 96,052 → round to ₹10 → 96,050
# The UI must display 104 panels and ₹96,050 at default settings.
```

**Also verify manually:**
- Open devtools, block `fonts.googleapis.com`, reload. The page must still look correct. If not, fail.
- Force `prefers-reduced-motion: reduce`. All final values visible, nothing looping, PDF still works.
- Open from `file://`. No console errors.

---

## 18. Acceptance checklist

- [ ] Opens from `file://` with no console errors, and from a static host.
- [ ] Preloader exits within 1.6s and never blocks interaction.
- [ ] Hero canvas runs at 60fps on a mid-range laptop and pauses offscreen.
- [ ] Hero canvas is hidden in low-power mode, with a static gradient remaining.
- [ ] All 35 animations in §7 are present, each with a working reduced-motion fallback.
- [ ] Process rail pins and scrolls horizontally on desktop. Becomes a vertical timeline below 900px and under reduced motion.
- [ ] Nav collapses to hamburger below 1100px. Nav labels equal section titles.
- [ ] Economics slider: range 0 to 200, default 100, snap to 50 near break-even, readout verbatim.
- [ ] Economics at default: revenue ₹75,000, variable ₹45,000, fixed ₹15,000, surplus ₹15,000.
- [ ] Estimator default (Custom 4 × 6 m, 20 mm, waste on): 104 panels, ₹96,050 total.
- [ ] Square 24 m² at 20 mm: 104 panels, ₹96,010 total.
- [ ] Changing area or wall dimensions updates bubble grid, line items, total, reference ID, and reference mark.
- [ ] Changing tier updates unit price, line items, and all three inline tier totals.
- [ ] Waste toggle changes panel count by the expected 8%.
- [ ] Tier buttons show totals inline. No hover-only tooltips.
- [ ] Reference ID stable for the same inputs on the same IST day.
- [ ] PDF downloads, opens, and contains: header band, bubbles, reference ID and mark, configuration with neutral tier notes, perimeter assumption, cost breakdown, total, and full disclaimer. `₹` is not corrupted anywhere in the PDF. "Valid to" does not appear.
- [ ] Keyboard: everything reachable, focus visible, slider arrows work, download button announces success.
- [ ] Reduced-motion mode: fully readable, all final values shown, nothing drifting.
- [ ] Mobile 360px: no horizontal scroll, nav sheet works, estimator stacks, PDF still generates.
- [ ] Mobile emulation (Moto G4 profile): Lighthouse Performance ≥ 90.
- [ ] Lighthouse desktop: Performance ≥ 90, Accessibility 100, Best Practices ≥ 95, SEO ≥ 95.
- [ ] Zero instances of forbidden phrases (§15, §17 check 1).
- [ ] Source URL present in the footer and returns HTTP 200. Otherwise the stat is hidden behind its pending chip.
- [ ] Team cards present, placeholders marked `[[ ]]` with TODO comments.
- [ ] Favicon fallbacks and PNG OG image present.

---

## 19. Resolved defaults (flag, don't ask)

1. **Team cards:** initials in glass spheres, no photos. Rodhika Agarwal leads, spans 2 columns, role is `[[ROLE]]`.
2. **Estimator default:** Custom 4 × 6 m (24 m²), 20 mm, waste on. Gives ₹96,050. Square mode still gives ₹96,010 at 24 m².
3. **Estimator area cap:** 60 m² (260 panels with waste). Economics cap: 200 panels per month.
4. **Perimeter:** Custom default uses the actual rectangle. Square mode uses 4√area. Both labelled as estimates in the UI and PDF.
5. **Currency:** `Rs.` in the PDF, `₹` on the web.
6. **Naming:** "Estimate" throughout. No validity window. "Reference" replaces "passport" and "quote."
7. **Sections:** no section beyond §6. If something seems missing, put it in the footer, not a new section.
8. **Stat gate:** the 41.36 lakh figure ships only with a verified live source URL.
9. **Concurrency:** governed by §13 only.

---

## Build order

1. Tokens, glass and bubble recipes, font stacks.
2. Static layout of all sections with real copy.
3. Global motion layer: preloader, nav, cursor, reveals, Lenis and GSAP glue.
4. Process pin and draw-on-scroll.
5. Economics slider and chart (§10).
6. Estimator (§8), reference ID and mark.
7. PDF (§9).
8. Accessibility and reduced-motion pass.
9. Performance pass and constrained-device fallbacks (§12).
10. Claims-policy audit (§17 script and §15 checklist).

Ship when §18 is fully ticked.

