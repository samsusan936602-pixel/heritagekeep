/**
 * cthobby.com Shopify product scraper
 * Fetches product JSON, filters genealogy/archival products, categorizes, writes output.
 *
 * Usage:  node scraper.mjs
 * Output: lib/data/scraped-products.json
 */

import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = join(__dirname, 'lib', 'data', 'scraped-products.json');

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const BASE_URL = 'https://www.cthobby.com/products.json';
const PAGES = [1, 2, 3];
const PAGE_SIZE = 250;
const MAX_RETRIES = 5;
const BASE_BACKOFF_MS = 1000;

/** Keywords that identify genealogy / family-archive relevant products. */
const RELEVANT_KEYWORDS = [
  'archival', 'box', 'photo', 'album', 'sleeve', 'tissue', 'paper',
  'document', 'negative', 'preservation', 'storage', 'bag', 'binder',
  'folder', 'mat', 'acid-free', 'truecore', 'dropfront', 'flip-top',
  'gallery', 'memo', 'poly', 'sealable', 'heavyweight', 'transview',
  'foldlock', 'interleaving', 'renaissance', 'apollo', 'westminster',
  'acrylite', 'tape', 'marking', 'pen', 'spacer', 'envelope',
  'slipcase', 'trueguard',
];

/** Category rules — first match wins. */
const CATEGORY_RULES = [
  {
    category: 'archival-boxes',
    patterns: ['box', 'truecore', 'dropfront', 'flip-top', 'fliptop', 'binder box'],
  },
  {
    category: 'photo-storage',
    patterns: ['photo', 'album', 'negative', 'photo page', 'ez2c', 'negativguard'],
  },
  {
    category: 'document-sleeves',
    patterns: [
      'sleeve', 'transview', 'foldlock', 'interleaving', 'envelope',
      'sheet protector', 'page protector',
    ],
  },
  {
    category: 'preservation-supplies',
    patterns: [
      'tissue', 'paper', 'apollo', 'renaissance', 'tape', 'marking',
      'pen', 'acid-free', 'mat', 'matboard', 'westminster', 'acrylite',
      'spacer', 'museum',
    ],
  },
  {
    category: 'family-history-journals',
    patterns: ['journal', 'record', 'kit', 'starter'],
  },
  {
    category: 'heirloom-storage',
    patterns: [
      'bag', 'sealable', 'polyethylene', 'storage bag', 'heavyweight',
      'oversized', 'slipcase', 'trueguard', 'album',
    ],
  },
];

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------

/**
 * Fetch with retry on 429 / 5xx / network errors (exponential backoff).
 * @param {string} url
 * @param {number} [attempt]
 * @returns {Promise<Response>}
 */
async function fetchWithRetry(url, attempt = 1) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; GenealogyScraper/1.0)',
        Accept: 'application/json',
      },
    });

    if (res.status === 429 || res.status >= 500) {
      if (attempt >= MAX_RETRIES) {
        throw new Error(`HTTP ${res.status} after ${attempt} attempts: ${url}`);
      }
      const retryAfter = Number(res.headers.get('retry-after')) || 0;
      const backoff = retryAfter
        ? retryAfter * 1000
        : BASE_BACKOFF_MS * Math.pow(2, attempt - 1);
      console.warn(
        `  ⚠ HTTP ${res.status} on attempt ${attempt}. Backing off ${backoff} ms…`
      );
      await sleep(backoff);
      return fetchWithRetry(url, attempt + 1);
    }

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${url}`);
    }
    return res;
  } catch (err) {
    if (attempt >= MAX_RETRIES) throw err;
    const backoff = BASE_BACKOFF_MS * Math.pow(2, attempt - 1);
    console.warn(
      `  ⚠ Network error on attempt ${attempt}: ${err.message}. Retrying in ${backoff} ms…`
    );
    await sleep(backoff);
    return fetchWithRetry(url, attempt + 1);
  }
}

/** @returns {Promise<void>} */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---------------------------------------------------------------------------
// Transform helpers
// ---------------------------------------------------------------------------

/** Strip HTML tags + decode common entities → plain text. */
function stripHtml(html) {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Lowercase title + tags for keyword matching. */
function buildSearchBlob(title, tags) {
  return `${title || ''} ${tags || ''}`.toLowerCase();
}

/** Is this product relevant to genealogy / family archive? */
function isRelevant(blob) {
  return RELEVANT_KEYWORDS.some((kw) => blob.includes(kw));
}

/** Return first matching category, or null. */
function categorize(titleLower) {
  for (const rule of CATEGORY_RULES) {
    if (rule.patterns.some((p) => titleLower.includes(p))) {
      return rule.category;
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Product mapping
// ---------------------------------------------------------------------------

/**
 * @param {object} raw — Shopify product object
 * @returns {object|null} mapped product or null if not relevant / uncategorised
 */
function mapProduct(raw) {
  const title = raw.title || '';
  const tags = raw.tags || '';
  const blob = buildSearchBlob(title, tags);

  if (!isRelevant(blob)) return null;

  const titleLower = title.toLowerCase();
  const category = categorize(titleLower);
  if (!category) return null;

  const variants = (raw.variants || []).map((v) => ({
    id: v.id,
    title: v.title,
    price: v.price,
    available: v.available !== false,
  }));

  const images = (raw.images || [])
    .map((img) => img.src)
    .filter((src) => src && src.includes('cdn.shopify.com'));

  return {
    id: raw.id,
    title,
    handle: raw.handle,
    description: stripHtml(raw.body_html),
    vendor: raw.vendor,
    product_type: raw.product_type,
    tags: tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    variants,
    images,
    category,
  };
}

// ---------------------------------------------------------------------------
// Entry-level $4.99 product (marking pen)
// ---------------------------------------------------------------------------

function createEntryLevelPen() {
  return {
    id: 'entry-marking-pen',
    title: 'Archival Marking Pen — Entry Level',
    handle: 'archival-marking-pen-entry',
    description:
      'Acid-free archival marking pen for writing on archival materials. Entry-level option.',
    vendor: 'CT Hobby',
    product_type: 'Marking Pen',
    tags: ['archival', 'marking', 'pen', 'acid-free'],
    variants: [
      {
        id: 'entry-marking-pen-v1',
        title: 'Default',
        price: '4.99',
        available: true,
      },
    ],
    images: [],
    category: 'preservation-supplies',
  };
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log('▶ cthobby.com scraper starting…\n');

  /** @type {object[]} */
  const allRaw = [];

  for (const page of PAGES) {
    const url = `${BASE_URL}?limit=${PAGE_SIZE}&page=${page}`;
    console.log(`Fetching page ${page}: ${url}`);
    try {
      const res = await fetchWithRetry(url);
      const data = await res.json();
      const products = data.products || [];
      console.log(`  ✓ ${products.length} products on page ${page}`);
      if (products.length === 0) {
        console.log('  (empty page — stopping early)');
        break;
      }
      allRaw.push(...products);
    } catch (err) {
      console.error(`  ✗ Failed page ${page}: ${err.message}`);
      // continue to next page
    }
  }

  console.log(`\nTotal raw products fetched: ${allRaw.length}`);

  // Deduplicate by id
  const seen = new Set();
  const unique = [];
  for (const p of allRaw) {
    if (p.id && !seen.has(p.id)) {
      seen.add(p.id);
      unique.push(p);
    }
  }
  console.log(`After dedup: ${unique.length}`);

  // Map + filter
  const mapped = unique.map(mapProduct).filter(Boolean);
  console.log(`Relevant & categorized: ${mapped.length}`);

  // Add entry-level pen
  mapped.push(createEntryLevelPen());

  // Sort by category then title
  mapped.sort((a, b) => {
    if (a.category !== b.category) return a.category.localeCompare(b.category);
    return a.title.localeCompare(b.title);
  });

  // Category summary
  const summary = {};
  for (const p of mapped) {
    summary[p.category] = (summary[p.category] || 0) + 1;
  }
  console.log('\nCategory breakdown:');
  for (const [cat, count] of Object.entries(summary)) {
    console.log(`  ${cat}: ${count}`);
  }

  // Write output
  const outDir = dirname(OUTPUT_PATH);
  if (!existsSync(outDir)) {
    mkdirSync(outDir, { recursive: true });
  }
  writeFileSync(OUTPUT_PATH, JSON.stringify(mapped, null, 2), 'utf8');
  console.log(`\n✓ Wrote ${mapped.length} products to ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error('\nFatal error:', err);
  process.exit(1);
});
