import {
  access,
  mkdir,
  mkdtemp,
  readFile,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  extractRemoteImageUrls,
  localFileName,
  rewriteProductSource,
} from "./product-image-utils.mjs";
import {
  extractImageReferences,
  isSafeProductImageReference,
  productImagePathSetsMatch,
} from "./verify-product-images.mjs";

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
const defaultConcurrency = 6;

async function pathExists(targetPath) {
  try {
    await access(targetPath);
    return true;
  } catch (error) {
    if (error && typeof error === "object" && error.code === "ENOENT") {
      return false;
    }
    throw error;
  }
}

async function readExistingManifest(productImageDirectory) {
  try {
    const manifest = JSON.parse(
      await readFile(path.join(productImageDirectory, "manifest.json"), "utf8"),
    );
    if (!Array.isArray(manifest)) {
      throw new Error("Existing product image manifest root must be an array");
    }
    return manifest;
  } catch (error) {
    if (error && typeof error === "object" && error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

function resolveRemoteUrls(source, existingManifest, expectedImageCount) {
  const sourceUrls = extractRemoteImageUrls(source);
  if (sourceUrls.length === expectedImageCount) {
    return sourceUrls;
  }

  if (sourceUrls.length !== 0) {
    throw new Error(
      `Expected ${expectedImageCount} or 0 Shopify image URLs, found ${sourceUrls.length}`,
    );
  }

  const manifestSource = existingManifest
    .map((entry) => entry?.source)
    .filter((value) => typeof value === "string")
    .map((value) => JSON.stringify(value))
    .join("\n");
  const manifestUrls = extractRemoteImageUrls(manifestSource);
  if (manifestUrls.length !== expectedImageCount) {
    throw new Error(
      `Expected ${expectedImageCount} unique manifest sources, found ${manifestUrls.length}`,
    );
  }
  return manifestUrls;
}

async function downloadImage(source, stagingDirectory, fetchImpl) {
  const response = await fetchImpl(source, {
    redirect: "follow",
    signal: AbortSignal.timeout(120_000),
    headers: { "user-agent": "HeritageKeep image localizer/1.0" },
  });

  if (response.status !== 200) {
    throw new Error(`HTTP ${response.status}`);
  }

  const contentType = response.headers
    .get("content-type")
    ?.split(";", 1)[0]
    .trim()
    .toLowerCase();
  if (!contentType?.startsWith("image/")) {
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

async function downloadAll(
  sources,
  stagingDirectory,
  fetchImpl,
  concurrency,
  reportProgress,
) {
  const results = new Array(sources.length);
  const failures = [];
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < sources.length) {
      const index = nextIndex++;
      const source = sources[index];

      try {
        results[index] = await downloadImage(source, stagingDirectory, fetchImpl);
        reportProgress?.(index + 1, sources.length);
      } catch (error) {
        failures.push({ source, error });
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, sources.length) }, () => worker()),
  );

  if (failures.length > 0) {
    for (const { source, error } of failures) {
      console.error(`${source}: ${error instanceof Error ? error.message : error}`);
    }
    throw new Error(`${failures.length} image download(s) failed`);
  }

  return results;
}

function rewriteExistingLocalPaths(source, existingManifest, newManifest) {
  const newPathBySource = new Map(
    newManifest.map((entry) => [entry.source, entry.localPath]),
  );
  const oldToNew = new Map(
    existingManifest
      .filter(
        (entry) =>
          typeof entry?.source === "string" &&
          typeof entry?.localPath === "string" &&
          newPathBySource.has(entry.source),
      )
      .map((entry) => [entry.localPath, newPathBySource.get(entry.source)]),
  );

  return source.replace(/(["'])(.*?)\1/g, (match, quote, value) => {
    const replacement = oldToNew.get(value);
    return replacement ? `${quote}${replacement}${quote}` : match;
  });
}

function validateRewrittenProductImages(source, manifest) {
  const references = extractImageReferences(source);
  const manifestPaths = manifest.map((entry) => entry?.localPath);
  const allPathsAreSafe =
    references.every(isSafeProductImageReference) &&
    manifestPaths.every(isSafeProductImageReference);

  if (!allPathsAreSafe || !productImagePathSetsMatch(references, manifest)) {
    throw new Error(
      "Rewritten product image references do not match the new manifest",
    );
  }
}

export async function publishLocalizedImages({
  stagingDirectory,
  productImageDirectory,
  productSourcePath,
  rewrittenSource,
  afterImageSwap,
}) {
  const transactionId = path.basename(stagingDirectory);
  const imageBackup = `${productImageDirectory}.backup-${transactionId}`;
  const sourceBackup = `${productSourcePath}.backup-${transactionId}`;
  const sourceTemporary = `${productSourcePath}.new-${transactionId}`;
  let imageBackedUp = false;
  let imageInstalled = false;
  let sourceBackedUp = false;
  let sourceInstalled = false;

  await writeFile(sourceTemporary, rewrittenSource, "utf8");

  try {
    if (await pathExists(productImageDirectory)) {
      await rename(productImageDirectory, imageBackup);
      imageBackedUp = true;
    }
    await rename(stagingDirectory, productImageDirectory);
    imageInstalled = true;

    await afterImageSwap?.();

    await rename(productSourcePath, sourceBackup);
    sourceBackedUp = true;
    await rename(sourceTemporary, productSourcePath);
    sourceInstalled = true;
  } catch (publishError) {
    const rollbackErrors = [];

    try {
      if (sourceInstalled) {
        await rm(productSourcePath, { force: true });
      }
      if (sourceBackedUp) {
        await rename(sourceBackup, productSourcePath);
      }
    } catch (error) {
      rollbackErrors.push(error);
    }

    try {
      if (imageInstalled) {
        await rm(productImageDirectory, { recursive: true, force: true });
      }
      if (imageBackedUp) {
        await rename(imageBackup, productImageDirectory);
      }
    } catch (error) {
      rollbackErrors.push(error);
    }

    await rm(sourceTemporary, { force: true });
    if (rollbackErrors.length > 0) {
      throw new AggregateError(
        [publishError, ...rollbackErrors],
        "Image localization publish failed and rollback was incomplete",
      );
    }
    throw publishError;
  }

  await rm(sourceBackup, { force: true });
  await rm(imageBackup, { recursive: true, force: true });
}

export async function localizeProductImages({
  productSourcePath = defaultProductSourcePath,
  productImageDirectory = defaultProductImageDirectory,
  expectedImageCount = 121,
  fetchImpl = fetch,
  concurrency = defaultConcurrency,
  reportProgress,
  afterImageSwap,
} = {}) {
  if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 6) {
    throw new Error(`Concurrency must be an integer from 1 to 6, received ${concurrency}`);
  }

  const source = await readFile(productSourcePath, "utf8");
  const existingManifest = await readExistingManifest(productImageDirectory);
  const remoteUrls = resolveRemoteUrls(
    source,
    existingManifest,
    expectedImageCount,
  );

  await mkdir(path.dirname(productImageDirectory), { recursive: true });
  const stagingDirectory = await mkdtemp(
    path.join(path.dirname(productImageDirectory), ".products-staging-"),
  );

  try {
    const manifest = await downloadAll(
      remoteUrls,
      stagingDirectory,
      fetchImpl,
      concurrency,
      reportProgress,
    );
    if (new Set(manifest.map(({ localPath }) => localPath)).size !== manifest.length) {
      throw new Error("Deterministic local filenames are not unique");
    }
    await writeFile(
      path.join(stagingDirectory, "manifest.json"),
      `${JSON.stringify(manifest, null, 2)}\n`,
      "utf8",
    );

    const remoteMapping = new Map(
      manifest.map(({ source: remote, localPath }) => [remote, localPath]),
    );
    let rewritten = rewriteProductSource(source, remoteMapping);
    rewritten = rewriteExistingLocalPaths(rewritten, existingManifest, manifest);
    if (extractRemoteImageUrls(rewritten).length !== 0) {
      throw new Error("Product source rewrite left remote Shopify image URLs");
    }
    validateRewrittenProductImages(rewritten, manifest);

    await publishLocalizedImages({
      stagingDirectory,
      productImageDirectory,
      productSourcePath,
      rewrittenSource: rewritten,
      afterImageSwap,
    });

    return {
      manifest,
      totalBytes: manifest.reduce((sum, entry) => sum + entry.bytes, 0),
    };
  } finally {
    await rm(stagingDirectory, { recursive: true, force: true });
  }
}

async function main() {
  const result = await localizeProductImages({
    reportProgress(completed, total) {
      process.stdout.write(`downloaded ${completed}/${total}\r`);
    },
  });
  process.stdout.write("\n");
  console.log(`images=${result.manifest.length}`);
  console.log(`bytes=${result.totalBytes}`);
  console.log(
    `manifest=${path.relative(repositoryRoot, path.join(defaultProductImageDirectory, "manifest.json"))}`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === scriptPath) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
