# HeritageKeep Homepage Visual Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace generic homepage marketing imagery with an original HeritageKeep visual system, refine payment marks, and resolve the outstanding launch-review issues.

**Architecture:** Store final campaign imagery as optimized local assets in `public/images/` and reference it from the existing homepage sections without changing their content structure. Keep fixes localized to the affected metadata, form, accessibility, payment, and image-allowlist files, then validate with static searches and the production build.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 3, inline SVG, built-in ImageGen.

---

### Task 1: Add approved campaign assets

**Files:**
- Create: `public/images/heritagekeep-hero-archive-worktable.png`
- Create: `public/images/heritagekeep-brand-story-conservation.png`

- [ ] **Step 1: Preserve the selected Hero generation**

Copy `C:\Users\app\.codex\generated_images\019ffee3-a9aa-7ff3-819d-833ac57cd634\exec-eccb0a7b-c27c-43ef-91e3-8a4f9945fdca.png` to `public/images/heritagekeep-hero-archive-worktable.png` without deleting the generated original.

- [ ] **Step 2: Generate the BrandStory companion**

Generate one 4:3 editorial conservation-workspace photograph using the approved walnut, mahogany, antique-gold, paper, and parchment direction. Keep the lower-right area clear for the expertise badge and exclude products, readable writing, logos, and watermarks.

- [ ] **Step 3: Save and inspect the companion asset**

Copy the generated result to `public/images/heritagekeep-brand-story-conservation.png`. Inspect both files for expected composition and confirm their dimensions with:

```powershell
Add-Type -AssemblyName System.Drawing
Get-ChildItem public/images/heritagekeep-*.png | ForEach-Object {
  $image = [System.Drawing.Image]::FromFile($_.FullName)
  "{0}: {1}x{2}" -f $_.Name, $image.Width, $image.Height
  $image.Dispose()
}
```

Expected: Hero is landscape near 16:9; BrandStory is near 4:3; both open successfully.

### Task 2: Replace Unsplash campaign references

**Files:**
- Modify: `components/sections/HeroSection.tsx`
- Modify: `components/sections/BrandStory.tsx`
- Modify: `next.config.ts`

- [ ] **Step 1: Verify the current references exist**

Run:

```powershell
rg -n "images\.unsplash\.com" components next.config.ts
```

Expected: three matches: Hero, BrandStory, and the Next.js allowlist.

- [ ] **Step 2: Point the two sections at local assets**

Use these exact background URLs:

```tsx
backgroundImage: "url(/images/heritagekeep-hero-archive-worktable.png)"
```

```tsx
backgroundImage: "url(/images/heritagekeep-brand-story-conservation.png)"
```

Keep the existing Hero overlay and use a responsive background position that protects centered copy. Keep the BrandStory badge clear of the visual subject.

- [ ] **Step 3: Remove the unused Unsplash allowlist**

Delete only this entry from `next.config.ts`:

```ts
{ protocol: "https", hostname: "images.unsplash.com" },
```

- [ ] **Step 4: Verify Unsplash is gone from active code**

Run:

```powershell
rg -n "images\.unsplash\.com" app components config lib next.config.ts
```

Expected: no matches.

### Task 3: Resolve launch-review form and metadata issues

**Files:**
- Modify: `app/auth/login/page.tsx`
- Modify: `app/auth/register/page.tsx`
- Modify: `app/checkout/page.tsx`
- Modify: `app/product/[slug]/page.tsx`

- [ ] **Step 1: Verify the audit currently fails**

Run:

```powershell
rg -n "you@example\.com|Product Not Found|title: product\.title" app
```

Expected: three example-email matches and two product metadata exceptions.

- [ ] **Step 2: Remove disallowed email literals**

Replace each `placeholder="you@example.com"` with:

```tsx
placeholder="Email address"
```

- [ ] **Step 3: Add state-aware password-button labels**

Add this attribute to the login and registration password visibility buttons:

```tsx
aria-label={showPassword ? "Hide password" : "Show password"}
```

- [ ] **Step 4: Correct product metadata branding**

Use:

```ts
if (!product) return { title: `Product Not Found — ${siteConfig.name}` };
```

and:

```ts
openGraph: {
  title: `${product.title} — ${siteConfig.name}`,
  description: product.description.slice(0, 160),
  images: product.images.slice(0, 1),
},
```

- [ ] **Step 5: Verify the issues are resolved**

Run:

```powershell
rg -n "you@example\.com" app
rg -n "aria-label=\{showPassword \? \"Hide password\" : \"Show password\"\}" app/auth
rg -n "Product Not Found.*siteConfig\.name|product\.title.*siteConfig\.name" 'app/product/[slug]/page.tsx'
```

Expected: zero example-email matches, two password-label matches, and two branded metadata matches.

### Task 4: Refine payment marks

**Files:**
- Modify: `components/payment/PaymentIcons.tsx`

- [ ] **Step 1: Verify the current SVG text violation**

Run:

```powershell
rg -n "<text" components/payment/PaymentIcons.tsx
```

Expected: one Google Pay `<text>` match.

- [ ] **Step 2: Normalize the mark container and SVG cards**

Use one shared presentation across all seven inline SVGs:

```tsx
const markClass = "h-8 w-12 rounded-md border border-parchment bg-white shadow-sm";
```

Each SVG keeps a `viewBox="0 0 48 32"`, `role="img"`, and its existing accessible brand name. Replace the Google Pay `<text>` with path-based colored symbol geometry. Harmonize internal padding and optical scale across Visa, Mastercard, American Express, PayPal, Apple Pay, Google Pay, and Discover without adding adjacent brand text.

- [ ] **Step 3: Verify SVG structure**

Run:

```powershell
$svgCount = (Select-String -Path components/payment/PaymentIcons.tsx -Pattern '<svg ').Count
$textCount = (Select-String -Path components/payment/PaymentIcons.tsx -Pattern '<text').Count
"svg=$svgCount text=$textCount"
```

Expected: `svg=7 text=0`.

### Task 5: Validate production and visual quality

**Files:**
- Verify only; no planned source changes unless a visible regression is found.

- [ ] **Step 1: Run static launch scans**

Run:

```powershell
rg -n -i "console\.(log|debug)|\bdebugger\b|twitter\.com|facebook\.com|instagram\.com|youtube\.com|30[ -]?day|coming soon|lorem ipsum" app components config lib public
rg -n -o -i "[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}" app components config lib public
```

Expected: only the permitted Terms arbitration 30-day text and `support@heritagekeep.com` email addresses.

- [ ] **Step 2: Run the production build**

Run:

```powershell
npx next build
```

Expected: exit code 0, TypeScript passes, and static generation reports `104/104`.

- [ ] **Step 3: Inspect desktop and mobile rendering**

Open the homepage in the Codex browser and inspect desktop and mobile widths. Confirm Hero text contrast and copy-safe cropping, BrandStory badge clearance, payment-mark alignment, and no overflow.

- [ ] **Step 4: Review final Git diff**

Run:

```powershell
git diff --check
git status --short
git diff --stat
```

Expected: only the approved assets, homepage imagery, payment marks, metadata, form hints, accessibility labels, and Next.js allowlist changed.
