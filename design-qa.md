# Homepage Visual Upgrade — Design QA

Date: 2026-08-14

## Scope

- Homepage hero image and responsive crop
- Brand story editorial image
- Hero call-to-action contrast
- Footer payment mark presentation
- Related accessibility and metadata fixes found during the launch review

## Visual truth and rendered evidence

| Surface | Source visual truth | Browser evidence |
| --- | --- | --- |
| Hero | `public/images/heritagekeep-hero-archive-worktable.png` (1672 × 941) | `output/playwright/hero-desktop.png` at 1440 × 1000 and `output/playwright/hero-mobile.png` at 390 × 844 |
| Brand story | `public/images/heritagekeep-brand-story-conservation.png` (1448 × 1086) | `output/playwright/brand-story-desktop.png` at 1440 × 1000 and `output/playwright/brand-story-mobile.png` at 390 × 844 |
| Payment marks | `components/payment/PaymentIcons.tsx` | `output/playwright/footer-desktop.png` at 1440 × 1000 and `output/playwright/footer-mobile.png` at 390 × 844 |

The source assets and desktop renders were inspected together in `output/playwright/design-comparison.png` rather than as isolated screenshots.

## Iteration history

### Iteration 1

- P2: the secondary hero CTA inherited a dark text color and lost contrast over the image.
- P2: the mobile hero crop placed too much empty copy-safe area in view and hid most archival details.

Fixes:

- Added hero-specific primary and secondary CTA styles using the existing gold, paper, mahogany, and walnut design tokens.
- Added responsive background positions so mobile reveals the archival objects while desktop retains the centered composition.

### Iteration 2

- No actionable P0, P1, or P2 issues found.
- Hero copy remains legible at both viewports and both CTAs have clear hover and focus behavior.
- Brand story crop preserves the conservation gloves, photographs, album, and negative space without colliding with the expertise badge.
- Seven payment marks render as equal-size SVG cards, contain no SVG text elements, and wrap cleanly on mobile.

## Fidelity checks

- Typography: existing serif/sans hierarchy preserved.
- Color: existing Heritage Keep tokens used; no new palette introduced.
- Spacing: hero and editorial section rhythm preserved at desktop and mobile widths.
- Image quality: local high-resolution assets render without stretching or visible compression artifacts.
- Copy: existing production copy preserved.
- Accessibility: decorative backgrounds remain CSS backgrounds; password reveal controls have explicit labels; CTA focus-visible styles remain available.

## Verification notes

- The local browser environment reported Shopify image optimization errors because the test proxy resolved the CDN hostname to a reserved/private test address. This does not originate from the new local hero or brand-story assets and is not a scoped code defect.
- No form submission or external data transmission was performed during browser QA.

final result: passed
