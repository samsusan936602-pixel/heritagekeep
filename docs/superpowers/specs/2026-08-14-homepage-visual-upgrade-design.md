# HeritageKeep Homepage Visual Upgrade

## Goal

Replace the generic Unsplash marketing imagery with a cohesive, original HeritageKeep visual system while preserving all authentic Shopify product photography. Resolve the launch-review issues discovered alongside the visual upgrade.

## Approved Visual Direction

The selected Hero direction is the first generated concept: a dark walnut archival worktable framed by family photographs, paper records, archival folders, a linen album, and white conservation gloves.

- Source generation: `exec-eccb0a7b-c27c-43ef-91e3-8a4f9945fdca.png`
- Intended slot: full-width homepage Hero background
- Composition: artifacts remain at the edges and lower corners; the central 55% stays dark and low-detail for the centered headline and calls to action
- Mood: museum-grade, intimate, dignified, trustworthy
- Palette: mahogany, walnut, antique gold, paper, and parchment from the existing design system
- Hard constraints: no product fabrication, no readable writing, no logos, no watermark, and no social-media styling

## Supporting BrandStory Image

Generate one new 4:3 editorial photograph in the approved visual language for the BrandStory section. It will show a conservation workspace with anonymous family photographs, cotton gloves, neutral archival paper, and a linen album. It must not depict or imply a specific sellable product.

The image should remain lighter than the Hero so it reads well on the paper-colored section, with the main subject positioned away from the lower-right expertise badge.

## Asset Integration

- Store final assets under `public/images/` with stable descriptive filenames.
- Reference assets by local `/images/...` URLs.
- Remove both production Unsplash references.
- Remove `images.unsplash.com` from `next.config.ts` after no active code uses it.
- Keep all product imagery and product data unchanged.

## Payment Marks

Refine `PaymentIcons` into a consistent seven-mark row:

- Equal card dimensions, corner radius, border weight, spacing, and optical scale
- Inline SVG only; no external image assets
- No SVG `<text>` nodes and no adjacent visible brand labels
- Preserve recognizable brand color and symbol geometry using paths and shapes
- Retain `role="img"` and individual accessible names
- Support wrapping cleanly on narrow screens

## Launch-Review Fixes

1. Replace the three `you@example.com` input hints with neutral, non-email placeholder copy.
2. Include `siteConfig.name` in the product-not-found metadata title and product Open Graph title.
3. Add state-aware accessible labels to both password visibility buttons.
4. Preserve the existing global `focus-visible` treatment and all image `alt` text.

## Interaction And Responsive Behavior

- Keep the existing Hero content, animation, buttons, and 85vh minimum height.
- Use `background-position` and the existing overlay to protect copy contrast at mobile and desktop sizes.
- Keep BrandStory layout and expertise badge behavior unchanged.
- Payment marks remain decorative-looking but accessible, with no interaction added.

## Verification

- Run `npx next build` and confirm 104/104 static pages.
- Confirm no active Unsplash references remain.
- Confirm no disallowed email literals remain outside `support@heritagekeep.com`.
- Confirm PaymentIcons contains seven SVGs and zero `<text>` nodes.
- Confirm password icon buttons expose accessible names.
- Re-run the terminal-review searches for debug output, social links, 30-day returns, visible placeholder language, metadata titles, and accessibility tokens.
- Inspect the homepage at desktop and mobile widths for cropping, copy contrast, payment-mark alignment, and BrandStory badge overlap.

## Out Of Scope

- Real product photography and catalog data
- Company-name, address, and phone placeholders awaiting owner-provided values
- Checkout, authentication, or backend behavior
- Deployment or pushing to a remote repository
