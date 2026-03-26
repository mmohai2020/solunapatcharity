# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a static charity website for **Soluna and Pat Charity**, a faith-based nonprofit supporting blind children, disabled individuals, orphans, and vulnerable families in Sierra Leone. There is no build system, package manager, or backend — open `index.html` directly in a browser to preview.

## Architecture

Three files make up the entire site:

- **`index.html`** — Single-page layout with sections: `#home`, `#about`, `#programs`, `#impact`, `#donate`, `#contact`, and a footer. All navigation uses anchor links with a fixed navbar (80px height offset).
- **`styles.css`** — All styling. Responsive breakpoints at 768px and 480px. Color palette is gold/amber: `#D4AC0D` (primary), `#B7950B` (secondary), `#7D6608` (dark), `#F4D03F` (light). Typography uses Google Fonts: `Playfair Display` (headings) and `Inter` (body), loaded via CDN.
- **`script.js`** — Vanilla JS, no frameworks. Initialized via `DOMContentLoaded` calling: `initNavigation()`, `initDonationForm()`, `initContactForm()`, `initSmoothScrolling()`, `initAnimations()`, `initAccessibility()`. Forms simulate submission with `setTimeout` — there is no real backend integration.

External CDN dependencies (no local copies):
- Google Fonts: Inter + Playfair Display
- Font Awesome 6.0.0 for icons

## Deployment

- **Hosting:** Netlify — auto-deploys from GitHub on every push to `master`
- **Repo:** https://github.com/mmohai2020/solunapatcharity.git
- **Local preview:** `cd D:/SolunaPatCharity && python -m http.server 3000` then open http://localhost:3000
- **Deploy workflow:** Edit files → `git add` → `git commit` → `git push` → Netlify deploys automatically

## Services & Credentials

- **Formspree ID:** `mqegkqor` — used for contact, donation interest, newsletter, and volunteer forms
- **Facebook:** https://www.facebook.com/tmiojueh
- **WhatsApp / Phone:** +44 7535 117340
- **YouTube video:** https://youtu.be/WRUWZiMv230
- **Email:** info@solunapatcharity.org

## Pending Items

1. Replace `YOUR_PAYPAL_BUTTON_ID` in index.html with real PayPal hosted button ID
2. Update Team section placeholder names/photos/bios (search `TODO: Replace avatar placeholders`)
3. Add real Twitter, Instagram, LinkedIn URLs (currently link to `#`)
4. Update fundraising amounts as goal progresses (search `TODO: Update raised/goal`)
5. Submit `sitemap.xml` to Google Search Console once domain is live

## Key Notes

- The logo `<img src="soluna.jpg">` in the navbar references the root, but the file lives at `logo/soluna.jpg`. This path mismatch means the logo does not display unless the HTML path is corrected or the file is moved.
- The donation and contact forms do **not** submit data anywhere — `e.preventDefault()` is called and a success toast is shown after a 2-second delay. Integrating a real payment processor or form backend would require modifying `initDonationForm()` and `initContactForm()` in `script.js`.
- Scroll offset for anchor navigation is hardcoded to `80px` (navbar height) in `initSmoothScrolling()`.
- `initLazyLoading()` is called outside `DOMContentLoaded` and only activates for `img[data-src]` elements — no current images use this pattern.
- The service worker block in `script.js` is commented out; there is no `sw.js` file.
