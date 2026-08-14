import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  extractRemoteImageUrls,
  localFileName,
  rewriteProductSource,
} from "./product-image-utils.mjs";

const repositoryRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const productSourcePath = path.join(repositoryRoot, "lib", "data", "products.ts");
const productImageDirectory = path.join(
  repositoryRoot,
  "public",
  "images",
  "products",
);
const concurrency = 6;

async function downloadImage(source, stagingDirectory) {
  const response = await fetch(source, {
    redirect: "follow",
    signal: AbortSignal.timeout(120_000),
    headers: { "user-agent": "HeritageKeep image localizer/1.0" },
  });

  if (response.status !== 200) {
    throw new Error(`HTTP ${response.status}`);
  }

  const contentType = response.headers.get("content-type")?.split(";", 1)[0].trim();
  if (!contentType?.toLowerCase().startsWith("image/")) {
    throw new Error(`invalid content-type ${contentType || "<missing>"}`);
  }

  const body = Buffer.from(await response.arrayBuffer());
  if (body.byteLength === 0) {
    throw new Error("empty response body");
  }

  const fileName = localFileName(source, contentType, body);
  await writeFile(path.join(stagingDirectory, fileName), body);

  return {
    source,
    localPath: `/images/products/${fileName}`,
    bytes: body.byteLength,
    contentType,
  };
}

async function downloadAll(sources, stagingDirectory) {
  const results = new Array(sources.length);
  const failures = [];
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < sources.length) {
      const index = nextIndex++;
      const source = sources[index];

      try {
        results[index] = await downloadImage(source, stagingDirectory);
        process.stdout.write(`downloaded ${index + 1}/${sources.length}\r`);
      } catch (error) {
        failures.push({ source, error });
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, sources.length) }, () => worker()),
  );
  process.stdout.write("\n");

  if (failures.length > 0) {
    for (const { source, error } of failures) {
      console.error(`${source}: ${error instanceof Error ? error.message : error}`);
    }
    throw new Error(`${failures.length} image download(s) failed`);
  }

  return results;
}

async function main() {
  const source = await readFile(productSourcePath, "utf8");
  const remoteUrls = extractRemoteImageUrls(source);

  if (remoteUrls.length !== 121) {
    throw new Error(`Expected 121 unique Shopify image URLs, found ${remoteUrls.length}`);
  }

  const stagingDirectory = await mkdtemp(
    path.join(repositoryRoot, "public", "images", ".products-staging-"),
  );

  try {
    const manifest = await downloadAll(remoteUrls, stagingDirectory);
    if (new Set(manifest.map(({ localPath }) => localPath)).size !== manifest.length) {
      throw new Error("Deterministic local filenames are not unique");
    }
    await writeFile(
      path.join(stagingDirectory, "manifest.json"),
      `${JSON.stringify(manifest, null, 2)}\n`,
      "utf8",
    );

    await mkdir(path.dirname(productImageDirectory), { recursive: true });
    await rename(stagingDirectory, productImageDirectory);

    const mapping = new Map(
      manifest.map(({ source: remote, localPath }) => [remote, localPath]),
    );
    const rewritten = rewriteProductSource(source, mapping);
    if (extractRemoteImageUrls(rewritten).length !== 0) {
      throw new Error("Product source rewrite left remote Shopify image URLs");
    }
    await writeFile(productSourcePath, rewritten, "utf8");

    const totalBytes = manifest.reduce((sum, entry) => sum + entry.bytes, 0);
    console.log(`images=${manifest.length}`);
    console.log(`bytes=${totalBytes}`);
    console.log(`manifest=${path.relative(repositoryRoot, path.join(productImageDirectory, "manifest.json"))}`);
  } finally {
    await rm(stagingDirectory, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
