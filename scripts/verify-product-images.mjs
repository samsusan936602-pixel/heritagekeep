import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  detectImageContentType,
  imageExtensionForContentType,
} from "./product-image-utils.mjs";

const scriptPath = fileURLToPath(import.meta.url);
const repositoryRoot = path.resolve(path.dirname(scriptPath), "..");
const defaultProductSourcePath = path.join(
  repositoryRoot,
  "lib",
  "data",
  "products.ts",
);
const defaultProductImageDirectory = path.join(
  repositoryRoot,
  "public",
  "images",
  "products",
);

export function extractImageReferences(source) {
  const references = [];
  const imagesPattern = /\bimages:\s*\[([^\]]*)\]/g;

  for (const imagesMatch of source.matchAll(imagesPattern)) {
    for (const valueMatch of imagesMatch[1].matchAll(/(["'])(.*?)\1/g)) {
      references.push(valueMatch[2]);
    }
  }

  return references;
}

export function isSafeProductImageReference(reference) {
  return (
    typeof reference === "string" &&
    /^\/images\/products\/[a-z0-9][a-z0-9-]*\.(?:jpe?g|png|gif|webp)$/.test(
      reference,
    )
  );
}

export function productImagePathSetsMatch(references, manifest) {
  const referencePaths = new Set(references);
  const manifestPaths = new Set(
    manifest.map((entry) =>
      typeof entry === "string" ? entry : entry?.localPath,
    ),
  );

  return (
    referencePaths.size === references.length &&
    manifestPaths.size === manifest.length &&
    referencePaths.size === manifestPaths.size &&
    [...referencePaths].every((reference) => manifestPaths.has(reference))
  );
}

function isShopifyHttpsSource(source) {
  try {
    const url = new URL(source);
    return url.protocol === "https:" && url.hostname === "cdn.shopify.com";
  } catch {
    return false;
  }
}

export async function verifyProductImages({
  productSourcePath = defaultProductSourcePath,
  productImageDirectory = defaultProductImageDirectory,
} = {}) {
  const manifestPath = path.join(productImageDirectory, "manifest.json");
  const source = await readFile(productSourcePath, "utf8");
  const products = source.match(/^    id: "/gm)?.length ?? 0;
  const imageReferences = extractImageReferences(source);
  const remoteProductImages = imageReferences.filter((reference) =>
    /^https?:\/\//i.test(reference),
  ).length;
  const missingFiles = new Set();
  const invalidFiles = new Set();

  let manifest = [];
  try {
    manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    if (!Array.isArray(manifest)) {
      throw new Error("manifest root must be an array");
    }
  } catch (error) {
    console.error(`manifest: ${error instanceof Error ? error.message : error}`);
    invalidFiles.add("manifest.json");
  }

  const manifestByPath = new Map();
  for (const entry of manifest) {
    if (
      !entry ||
      !isSafeProductImageReference(entry.localPath) ||
      !isShopifyHttpsSource(entry.source)
    ) {
      invalidFiles.add(entry?.localPath || "manifest.json");
      continue;
    }
    if (manifestByPath.has(entry.localPath)) {
      invalidFiles.add("manifest.json");
    }
    manifestByPath.set(entry.localPath, entry);
  }

  if (!productImagePathSetsMatch(imageReferences, manifest)) {
    const referenceSet = new Set(imageReferences);
    const manifestSet = new Set(manifest.map((entry) => entry?.localPath));
    for (const reference of referenceSet) {
      if (!manifestSet.has(reference)) {
        invalidFiles.add(reference);
      }
    }
    for (const manifestReference of manifestSet) {
      if (!referenceSet.has(manifestReference)) {
        invalidFiles.add(manifestReference || "manifest.json");
      }
    }
    if (
      referenceSet.size !== imageReferences.length ||
      manifestSet.size !== manifest.length
    ) {
      invalidFiles.add("manifest.json");
    }
  }

  const resolvedImageDirectory = path.resolve(productImageDirectory);
  for (const reference of imageReferences) {
    if (!isSafeProductImageReference(reference)) {
      invalidFiles.add(reference);
      continue;
    }

    const fileName = reference.slice("/images/products/".length);
    const filePath = path.resolve(resolvedImageDirectory, fileName);
    if (path.dirname(filePath) !== resolvedImageDirectory) {
      invalidFiles.add(reference);
      continue;
    }

    try {
      const body = await readFile(filePath);
      const fileStats = await stat(filePath);
      const manifestEntry = manifestByPath.get(reference);
      const detectedContentType = detectImageContentType(body);
      const expectedExtension = detectedContentType
        ? imageExtensionForContentType(detectedContentType)
        : null;

      if (
        !detectedContentType ||
        path.extname(filePath).toLowerCase() !== expectedExtension ||
        !manifestEntry ||
        manifestEntry.bytes !== fileStats.size ||
        manifestEntry.contentType !== detectedContentType
      ) {
        invalidFiles.add(reference);
      }
    } catch (error) {
      if (error && typeof error === "object" && error.code === "ENOENT") {
        missingFiles.add(reference);
      } else {
        invalidFiles.add(reference);
      }
    }
  }

  return {
    products,
    imageReferences: imageReferences.length,
    remoteProductImages,
    missingLocalFiles: missingFiles.size,
    invalidImageFiles: invalidFiles.size,
  };
}

async function main() {
  const metrics = await verifyProductImages();
  for (const [name, value] of Object.entries(metrics)) {
    console.log(`${name}=${value}`);
  }

  const expected = {
    products: 81,
    imageReferences: 121,
    remoteProductImages: 0,
    missingLocalFiles: 0,
    invalidImageFiles: 0,
  };

  if (Object.entries(expected).some(([name, value]) => metrics[name] !== value)) {
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === scriptPath) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
