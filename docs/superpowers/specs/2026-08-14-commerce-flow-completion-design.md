# HeritageKeep Commerce Flow Completion Design

Date: 2026-08-14
Status: Approved direction, pending written-spec review

## Objective

Complete the customer-facing account and checkout experience as a polished, fully navigable frontend flow while preserving a clean boundary for later backend integration. Localize every real product image so the storefront has no runtime dependency on Shopify or another image CDN.

The affected production interface and implementation must not expose unfinished-state labels, temporary operational copy, or development reminders.

## Scope

### Included

- Add a clear account entry to the global header.
- Redesign login and registration as finished HeritageKeep experiences.
- Persist the current customer session in browser storage.
- Add logout behavior and a signed-in header state.
- Expand checkout into Contact, Shipping, Payment, and Review steps.
- Add client-side validation, submission states, and recoverable error messages.
- Persist only the completed order information required by the confirmation page.
- Replace unstable random confirmation numbers with a stable order record.
- Redesign the confirmation page to show the order summary, shipping address, totals, and payment card ending.
- Replace the current handcrafted payment marks with high-quality path-based SVG brand icons.
- Download all 121 current Shopify product image references into the repository and rewrite all 81 product records to use local paths.
- Verify desktop and mobile layouts with the authorized browser companion.

### Excluded

- Real identity verification, password storage, password recovery email, or account API.
- Real card tokenization, authorization, capture, refund, tax service, or order API.
- Account dashboard, saved-address management, and order-history screens.
- Generated or substituted product photography.

## Experience Design

### Header Account Entry

The header gains an accessible account control beside search and cart. Signed-out customers go to login. Signed-in customers see their first name and can sign out without leaving the current page. Mobile navigation exposes the same actions without reducing the prominence of shopping navigation.

### Login

The page uses a responsive editorial split layout grounded in the existing walnut, gold, paper, and parchment palette. One side communicates the account value proposition using the existing archival visual language; the other contains the form.

The form includes email, password, password visibility, remember-me, forgot-password navigation, clear inline validation, disabled/loading submission state, and an accessible status message. Successful submission establishes the local session and returns the customer to the storefront or the safe internal return path supplied in the URL.

### Registration

Registration shares the login shell and contains full name, email, password, password confirmation, terms acceptance, password visibility, and inline validation. Successful registration establishes the same session model and returns the customer to the storefront or safe internal return path.

No customer-facing copy describes either flow as simulated, unfinished, or pending backend work.

### Checkout

Checkout becomes a four-step flow:

1. Contact: email and optional phone.
2. Shipping: name, street address, optional apartment, city, state, ZIP code, and country fixed to United States.
3. Payment: cardholder name, card number, expiration, security code, and billing-address choice.
4. Review: contact, shipping, payment summary, line items, shipping, estimated tax, and total.

The order summary remains visible alongside the active step on desktop and follows the form on mobile. Step changes retain entered values. Users can go backward without losing data. Fields use semantic autocomplete attributes and visible labels. Validation messages identify the field and corrective action.

The payment step validates common card-number structure and checksum, expiration, and security-code length in the browser. The application must not persist the full card number or security code. Only the detected brand and last four digits may enter the final order record.

Submitting the review step creates a stable order record, clears the cart only after record creation succeeds, and navigates to confirmation.

### Order Confirmation

The confirmation page reads the completed order record rather than generating values during render. It displays:

- Stable order number
- Contact email
- Shipping recipient and address
- Product lines and quantities
- Subtotal, shipping, estimated tax, and total
- Payment brand and last four digits
- Continue-shopping and home actions

If the record is unavailable, the page provides a finished recovery state with navigation back to the shop; it does not expose implementation language.

## Client Data Boundaries

Two small persisted Zustand stores isolate replaceable frontend data behavior:

- Customer session: signed-in state, customer name, email, sign-in, registration, and sign-out.
- Completed order: most recent order snapshot and record-clearing behavior.

Presentation components depend on these store actions rather than reading or writing browser storage directly. A later backend integration can replace the action implementations without restructuring page layouts.

Sensitive payment inputs remain component-local and are cleared after successful order creation. Full card number and security code are never stored in Zustand, localStorage, URLs, logs, or the order record.

## Product Image Localization

All 121 unique Shopify image URLs currently referenced by `lib/data/products.ts` are downloaded to `public/images/products`.

- Files receive deterministic collision-safe names derived from their source path and query-independent identity.
- Original formats are retained when supported by Next.js.
- Every product image array is rewritten to root-relative local paths.
- A source-to-local manifest is retained as development provenance without being exposed in the interface.
- Download failure, invalid content type, or empty file blocks completion; no generic or generated product image is substituted.
- `next.config.ts` removes Shopify from `remotePatterns` once no runtime product reference remains.

## Payment Marks

Payment marks use maintained icon-library SVG paths rather than handcrafted text or approximate letterforms. The component renders Visa, Mastercard, American Express, PayPal, Apple Pay, Google Pay, and Discover with:

- Equal card dimensions and optical alignment
- Restrained neutral containers
- Officially recognizable brand colors
- Accessible names
- No SVG `<text>` elements
- Clean wrapping at mobile widths

The footer uses the compact presentation. Checkout uses a larger accepted-payment presentation appropriate to the form context.

## Error Handling

- Form validation remains inline and moves focus to the first invalid field.
- Submission controls prevent duplicate activation while processing.
- Storage unavailability produces a recoverable user-facing message and preserves entered non-sensitive values in component state.
- Image localization treats every missing or invalid source file as a build-preparation failure.
- Confirmation handles direct navigation without an order record using a complete empty state.

## Accessibility

- Every input has an associated visible label and useful autocomplete value.
- Password and account icon controls have explicit accessible names.
- Validation and submission messages use appropriate live regions.
- Keyboard focus remains visible and follows step transitions predictably.
- Payment marks expose one accessible group label and individual brand names without duplicate spoken text.
- Color contrast follows the existing HeritageKeep WCAG 2.1 AA commitment.

## Verification

Automated checks must prove:

- 81 products remain present.
- All product slugs remain unique kebab-case.
- All 121 product image references resolve to existing local files.
- No Shopify or other remote product image URL remains in production product data.
- No disallowed unfinished-product wording remains in the affected source or rendered pages.
- Payment marks contain SVG paths and no SVG `<text>` elements.
- Full payment card numbers and security codes are not persisted.
- Production build completes with 104/104 static pages.

Browser verification covers desktop and mobile for:

- Signed-out header to login
- Registration validation and success
- Login validation and success
- Signed-in header and logout
- Product image rendering on home, shop, product detail, cart, checkout, and confirmation
- Complete add-to-cart through order-confirmation journey
- Backward and forward checkout navigation without data loss
- Payment validation and masked review state
- Footer and checkout payment-mark layout

## Success Criteria

The storefront reads as a finished retail experience at every visible state. Customers can navigate from account entry or product discovery through order confirmation without encountering blank sections, broken product photography, nonfunctional primary actions, unfinished wording, or visibly provisional payment elements. The implementation remains entirely frontend-based and ready for later backend substitution at the defined store boundaries.
