import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  detectImageContentType,
  imageExtensionForContentType,
} from "./product-image-utils.mjs";

const repositoryRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const productSourcePath = path.join(repositoryRoot, "lib", "data", "products.ts");
const manifestPath = path.join(
  repositoryRoot,
  "public",
  "images",
  "products",
  "manifest.json",
);

function extractImageReferences(source) {
  const references = [];
  const imagesPattern = /\bimages:\s*\[([^\]]*)\]/g;

  for (const imagesMatch of source.matchAll(imagesPattern)) {
    for (const valueMatch of imagesMatch[1].matchAll(/(["'])(.*?)\1/g)) {
      references.push(valueMatch[2]);
    }
  }

  return references;
}

async function main() {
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

  const manifestByPath = new Map(
    manifest
      .filter((entry) => entry && typeof entry.localPath === "string")
      .map((entry) => [entry.localPath, entry]),
  );

  for (const reference of imageReferences) {
    if (!reference.startsWith("/images/products/")) {
      continue;
    }

    const relativePath = reference.slice(1).split("/").join(path.sep);
    const filePath = path.join(repositoryRoot, "public", relativePath);

    try {
      const body = await readFile(filePath);
      const fileStats = await stat(filePath);
      const manifestEntry = manifestByPath.get(reference);
      const detectedContentType = detectImageContentType(body);
      const expectedExtension = detectedContentType
        ? imageExtensionForContentType(detectedContentType)
        : null;

      if (
        body.length === 0 ||
        !detectedContentType ||
        path.extname(filePath).toLowerCase() !== expectedExtension ||
        !manifestEntry ||
        manifestEntry.bytes !== fileStats.size ||
        typeof manifestEntry.source !== "string" ||
        !manifestEntry.source.startsWith("https://cdn.shopify.com/") ||
        typeof manifestEntry.contentType !== "string" ||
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

  if (manifest.length !== imageReferences.length) {
    invalidFiles.add("manifest.json");
  }

  const metrics = {
    products,
    imageReferences: imageReferences.length,
    remoteProductImages,
    missingLocalFiles: missingFiles.size,
    invalidImageFiles: invalidFiles.size,
  };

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

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
