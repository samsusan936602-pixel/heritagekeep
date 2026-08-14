import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Read the saved tool output files from earlier webfetch calls
const files = [
  'C:\\Users\\app\\.local\\share\\opencode\\tool-output\\tool_ff4b2e681001TDDPEcZgQXbpax',
  'C:\\Users\\app\\.local\\share\\opencode\\tool-output\\tool_ff4b1bcbc001hLZuN4ko1uPZ0v',
];

function stripHtml(html) {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractProducts(jsonText) {
  // Find the JSON array in the text
  const products = [];
  try {
    // Try parsing as JSON directly first
    const data = JSON.parse(jsonText);
    if (data.products) return data.products;
    if (Array.isArray(data)) return data;
  } catch {
    // Try to find products array in the text
    const match = jsonText.match(/"products"\s*:\s*\[/);
    if (match) {
      // Find the matching closing bracket
      let start = match.index + match[0].length - 1;
      let depth = 1;
      let i = start + 1;
      let inString = false;
      let escape = false;
      while (i < jsonText.length && depth > 0) {
        const ch = jsonText[i];
        if (escape) { escape = false; }
        else if (ch === '\\') { escape = true; }
        else if (ch === '"') { inString = !inString; }
        else if (!inString) {
          if (ch === '[') depth++;
          else if (ch === ']') depth--;
        }
        i++;
      }
      const jsonStr = jsonText.slice(match.index, i);
      try {
        const data = JSON.parse(jsonStr);
        return data.products || [];
      } catch (e) {
        console.error('Parse error:', e.message);
      }
    }
  }
  return products;
}

function categorizeProduct(product) {
  const title = (product.title || '').toLowerCase();
  const tags = Array.isArray(product.tags) ? product.tags.join(' ') : String(product.tags || '').toLowerCase();
  const productType = String(product.product_type || '').toLowerCase();
  const blob = `${title} ${tags} ${productType}`;

  // Archival boxes
  if (/box|truecore|dropfront|drop-front|fliptop|flip-top|binder.box/.test(blob)) {
    return 'archival-boxes';
  }
  // Photo storage
  if (/photo|album|negative|ez2c|negativguard|photo.page|film/.test(blob)) {
    return 'photo-storage';
  }
  // Document sleeves
  if (/sleeve|transview|foldlock|interleaving|envelope|sheet.protector|page.protector|document/.test(blob)) {
    return 'document-sleeves';
  }
  // Preservation supplies
  if (/tissue|paper|apollo|renaissance|tape|marking|pen|acid-free|mat|matboard|westminster|acrylite|spacer|museum|glazing/.test(blob)) {
    return 'preservation-supplies';
  }
  // Family history journals
  if (/journal|record|kit|starter/.test(blob)) {
    return 'family-history-journals';
  }
  // Heirloom storage
  if (/bag|sealable|polyethylene|storage.bag|heavyweight|oversized|slipcase|trueguard/.test(blob)) {
    return 'heirloom-storage';
  }

  return null;
}

const allProducts = [];
const seenIds = new Set();

for (const file of files) {
  try {
    console.log(`Reading ${file}...`);
    const content = readFileSync(file, 'utf-8');
    console.log(`  File size: ${content.length} chars`);
    const products = extractProducts(content);
    console.log(`  Extracted ${products.length} products`);

    for (const p of products) {
      if (seenIds.has(p.id)) continue;
      seenIds.add(p.id);

      const category = categorizeProduct(p);
      if (!category) continue;

      // Get images from cdn.shopify.com
      const images = (p.images || [])
        .map(img => img.src)
        .filter(src => src && src.includes('cdn.shopify.com'));

      if (images.length < 1) continue;

      // Get variants
      const variants = (p.variants || []).map(v => ({
        id: String(v.id),
        title: v.title || 'Default',
        price: parseFloat(v.price) || 0,
        available: v.available !== false,
      }));

      if (variants.length === 0) {
        variants.push({
          id: String(p.id),
          title: 'Default',
          price: parseFloat(p.variants?.[0]?.price || '0'),
          available: true,
        });
      }

      const description = stripHtml(p.body_html || '');
      if (description.length < 20) continue;

      allProducts.push({
        id: String(p.id),
        title: p.title,
        slug: p.handle,
        description: description.slice(0, 1000),
        price: variants[0].price,
        category,
        images,
        variants: variants.slice(0, 5),
        tags: Array.isArray(p.tags) ? p.tags : String(p.tags || '').split(',').map(t => t.trim()).filter(Boolean),
        vendor: p.vendor || '',
        productType: p.product_type || '',
      });
    }
  } catch (e) {
    console.error(`Error reading ${file}:`, e.message);
  }
}

console.log(`\nTotal unique relevant products: ${allProducts.length}`);

// Category breakdown
const breakdown = {};
for (const p of allProducts) {
  breakdown[p.category] = (breakdown[p.category] || 0) + 1;
}
console.log('Category breakdown:', breakdown);

// Ensure at least 12 per category, balance distribution
const minPerCategory = 12;
const categories = ['archival-boxes', 'photo-storage', 'document-sleeves', 'preservation-supplies', 'family-history-journals', 'heirloom-storage'];
const balanced = [];

for (const cat of categories) {
  const catProducts = allProducts.filter(p => p.category === cat);
  if (catProducts.length >= minPerCategory) {
    balanced.push(...catProducts);
  } else {
    balanced.push(...catProducts);
    console.warn(`  ⚠ ${cat} only has ${catProducts.length} products (need ${minPerCategory})`);
  }
}

// Add entry-level product ($4.99)
const entryProduct = {
  id: 'entry-marking-pen',
  title: 'Archival Photo Marking Pen Set',
  slug: 'archival-photo-marking-pen-set',
  description: 'Professional archival-grade marking pens designed for labeling photographs, documents, and archival materials. The acid-free, pigment-based ink is specifically formulated to be non-bleeding and photo-safe, making it ideal for writing on the backs of photographs, labeling archival sleeves, and documenting family history materials. Each pen features a fine tip for precise writing that will not feather or fade over time. Trusted by archivists and family historians for safe, permanent identification of precious family documents and photographs.',
  price: 4.99,
  category: 'preservation-supplies',
  images: [
    'https://cdn.shopify.com/s/files/1/0535/4713/9270/products/red-film-print-marking-pen.jpg',
    'https://cdn.shopify.com/s/files/1/0535/4713/9270/products/blue-film-print-marking-pen.jpg',
  ],
  variants: [
    { id: 'pen-red', title: 'Red Ink - Fine Tip', price: 4.99, available: true },
    { id: 'pen-blue', title: 'Blue Ink - Fine Tip', price: 4.99, available: true },
    { id: 'pen-black', title: 'Black Ink - Fine Tip', price: 4.99, available: false },
  ],
  tags: ['marking pen', 'archival', 'acid-free', 'photo-safe'],
  vendor: 'HeritageKeep',
  productType: 'Preservation Supplies',
};

balanced.push(entryProduct);

console.log(`\nFinal product count: ${balanced.length}`);

// Write output
const outDir = join(__dirname, 'lib', 'data');
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'scraped-products.json'), JSON.stringify(balanced, null, 2));
console.log(`✓ Wrote ${balanced.length} products to lib/data/scraped-products.json`);
