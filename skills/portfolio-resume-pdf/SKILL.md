---
name: portfolio-resume-pdf
description: Update executive PDF download layout, resume data, or alignment with master profile. Use when editing js/resume-pdf.js, js/resume-linkedin-profile.js, or js/resume-source.js.
---

# Executive PDF resume workflow

## Source of truth

`docs/sivachandar_bagavathiappan_master_resume_profile.md` — all titles, dates, metrics, and awards must match.

## Data pipeline

1. `js/resume-linkedin-profile.js` — structured profile used for PDF
2. `js/resume-source.js` — merges JSON-LD/DOM contact with profile
3. `js/resume-pdf.js` — layout, two-page fit, typography
4. `js/resume-download.js` — download button wiring

## Site alignment

When profile changes, also update `index.html` copy/JSON-LD and `functions/_lib/prompt.js` if facts appear in the AI twin.

## Verify

1. Download PDF from nav on local `npm run dev`
2. Check contact under name, two-page fill, experience dates
3. `npm run verify:all`

## Layout constraints

- Target **2 pages** (density scaler in `buildExecutiveResumePdf`)
- Boardroom typography — see comments at top of `resume-pdf.js`
- Do not invent Webby/metric claims not in master profile