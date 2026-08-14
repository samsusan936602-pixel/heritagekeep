import assert from "node:assert/strict";
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  writeFile,
} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  extractRemoteImageUrls,
  localFileName,
  rewriteProductSource,
} from "../../scripts/product-image-utils.mjs";
import * as productImageUtils from "../../scripts/product-image-utils.mjs";
import * as localizer from "../../scripts/localize-product-images.mjs";
import * as verifier from "../../scripts/verify-product-images.mjs";

const shopifyUrl =
  "https://cdn.shopify.com/s/files/1/0000/files/Photo%20Box.jpg?v=1";
const jpegBody = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x00, 0xff, 0xd9,
]);
const completeJpegBody = jpegBody;

async function readOriginalImageSource() {
  const manifest = JSON.parse(
    await readFile(
      new URL("../../public/images/products/manifest.json", import.meta.url),
      "utf8",
    ),
  );
  return manifest.map(({ source }) => JSON.stringify(source)).join("\n");
}

test("extractRemoteImageUrls returns sorted unique Shopify HTTPS URLs", () => {
  const source = [
    `images: ["${shopifyUrl}"]`,
    `duplicate: '${shopifyUrl}'`,
    'other: "https://example.com/not-a-product.jpg"',
    'insecure: "http://cdn.shopify.com/not-secure.jpg"',
    'second: "https://cdn.shopify.com/s/files/1/0000/files/Album.webp?v=2"',
  ].join("\n");

  assert.deepEqual(extractRemoteImageUrls(source), [
    "https://cdn.shopify.com/s/files/1/0000/files/Album.webp?v=2",
    shopifyUrl,
  ]);
});

test("extractRemoteImageUrls finds all original production product images", async () => {
  const source = await readOriginalImageSource();

  assert.equal(extractRemoteImageUrls(source).length, 121);
});

test("production marking-pen images use the source store's real Shopify assets", async () => {
  const source = await readOriginalImageSource();
  const urls = extractRemoteImageUrls(source);

  assert.ok(
    urls.includes(
      "https://cdn.shopify.com/s/files/1/0535/4713/9270/products/large216_73a8f91f-15e6-4ff8-b2d2-22fe4d2c2485.jpg?v=1654536424",
    ),
  );
  assert.ok(
    urls.includes(
      "https://cdn.shopify.com/s/files/1/0535/4713/9270/products/large216_52cd6d69-37be-4316-ac6f-27de8a585148.jpg?v=1654532508",
    ),
  );
});

test("localFileName creates a deterministic slug, URL hash, and verified extension", () => {
  assert.equal(
    localFileName(
      "https://cdn.shopify.com/x/Photo%20Box.jpg?v=1",
      "image/jpeg",
      jpegBody,
    ),
    "photo-box-bb2c7b87.jpg",
  );
  assert.notEqual(
    localFileName(
      "https://cdn.shopify.com/x/Photo%20Box.jpg?v=1",
      "image/jpeg",
      jpegBody,
    ),
    localFileName(
      "https://cdn.shopify.com/x/Photo%20Box.jpg?v=2",
      "image/jpeg",
      jpegBody,
    ),
  );
});

test("localFileName rejects non-HTTPS and unsupported image URLs", () => {
  assert.throws(
    () => localFileName("http://cdn.shopify.com/x/photo.jpg"),
    /Unsupported protocol: http:/,
  );
  assert.throws(
    () => localFileName("https://cdn.shopify.com/x/photo.svg"),
    /Unsupported image type: \.svg/,
  );
});

test("detectImageContentType identifies image bytes independently of URL extension", () => {
  assert.equal(productImageUtils.detectImageContentType(jpegBody), "image/jpeg");
});

test("detectImageContentType rejects truncated image containers", () => {
  assert.equal(
    productImageUtils.detectImageContentType(Buffer.from([0xff, 0xd8, 0xff])),
    null,
  );
  assert.equal(
    productImageUtils.detectImageContentType(
      Buffer.from("89504e470d0a1a0a", "hex"),
    ),
    null,
  );
  assert.equal(
    productImageUtils.detectImageContentType(Buffer.from("GIF89a", "ascii")),
    null,
  );
  assert.equal(
    productImageUtils.detectImageContentType(
      Buffer.concat([
        Buffer.from("RIFF", "ascii"),
        Buffer.from([0xff, 0xff, 0xff, 0x7f]),
        Buffer.from("WEBP", "ascii"),
      ]),
    ),
    null,
  );
});

test("localFileName uses verified JPEG encoding when a webp URL serves JPEG bytes", () => {
  assert.match(
    localFileName(
      "https://cdn.shopify.com/x/Photo%20Box.webp?v=1",
      "image/jpeg",
      jpegBody,
    ),
    /^photo-box-[a-f0-9]{8}\.jpg$/,
  );
});

test("localFileName rejects a response header that disagrees with file magic", () => {
  assert.throws(
    () =>
      localFileName(
        "https://cdn.shopify.com/x/photo.webp",
        "image/webp",
        jpegBody,
      ),
    /Content-Type image\/webp does not match detected image\/jpeg/,
  );
});

test("localized image extensions agree with manifest content type and file magic", async () => {
  const manifest = JSON.parse(
    await readFile(
      new URL("../../public/images/products/manifest.json", import.meta.url),
      "utf8",
    ),
  );
  const extensionByType = new Map([
    ["image/jpeg", ".jpg"],
    ["image/png", ".png"],
    ["image/gif", ".gif"],
    ["image/webp", ".webp"],
  ]);

  for (const entry of manifest) {
    const body = await readFile(
      new URL(`../../public${entry.localPath}`, import.meta.url),
    );
    const detectedContentType = productImageUtils.detectImageContentType(body);

    assert.equal(entry.contentType, detectedContentType, entry.localPath);
    assert.equal(
      path.posix.extname(entry.localPath),
      extensionByType.get(detectedContentType),
      entry.localPath,
    );
  }
});

test("product image references require a safe direct product-image path", () => {
  assert.equal(
    verifier.isSafeProductImageReference(
      "/images/products/photo-box-ab12cd34.jpg",
    ),
    true,
  );

  for (const reference of [
    "http://example.com/photo.jpg",
    "https://example.com/photo.jpg",
    "/images/products/../photo.jpg",
    "/images/products/./photo.jpg",
    "/images/products/sub/photo.jpg",
    "/images/products\\photo.jpg",
    "/images/products/photo.jpg?width=100",
    "\\images\\products\\photo.jpg",
  ]) {
    assert.equal(
      verifier.isSafeProductImageReference(reference),
      false,
      reference,
    );
  }
});

test("product and manifest image path sets must match in both directions", () => {
  assert.equal(
    verifier.productImagePathSetsMatch(
      ["/images/products/a.jpg", "/images/products/b.jpg"],
      [
        { localPath: "/images/products/a.jpg" },
        { localPath: "/images/products/c.jpg" },
      ],
    ),
    false,
  );
});

test("localization can run twice using manifest sources", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "hk-localize-rerun-"));
  const productSourcePath = path.join(temporaryRoot, "products.ts");
  const productImageDirectory = path.join(temporaryRoot, "products");
  const remote = "https://cdn.shopify.com/x/Photo.jpg?v=1";
  const originalSource =
    'export const products = [{ images: ["/images/products/old.jpg"] }];\n';
  const oldManifest = [
    {
      source: remote,
      localPath: "/images/products/old.jpg",
      bytes: completeJpegBody.length,
      contentType: "image/jpeg",
    },
  ];
  let fetches = 0;
  const fetchImpl = async () => {
    fetches += 1;
    return new Response(completeJpegBody, {
      status: 200,
      headers: { "content-type": "image/jpeg" },
    });
  };

  try {
    await mkdir(productImageDirectory, { recursive: true });
    await writeFile(productSourcePath, originalSource);
    await writeFile(path.join(productImageDirectory, "old.jpg"), completeJpegBody);
    await writeFile(
      path.join(productImageDirectory, "manifest.json"),
      JSON.stringify(oldManifest),
    );

    await localizer.localizeProductImages({
      productSourcePath,
      productImageDirectory,
      expectedImageCount: 1,
      fetchImpl,
    });
    await localizer.localizeProductImages({
      productSourcePath,
      productImageDirectory,
      expectedImageCount: 1,
      fetchImpl,
    });

    const manifest = JSON.parse(
      await readFile(path.join(productImageDirectory, "manifest.json"), "utf8"),
    );
    assert.equal(fetches, 2);
    assert.equal(manifest[0].source, remote);
    assert.match(manifest[0].localPath, /^\/images\/products\/photo-[a-f0-9]{8}\.jpg$/);
    assert.match(await readFile(productSourcePath, "utf8"), /photo-[a-f0-9]{8}\.jpg/);
    assert.deepEqual(
      (await readdir(temporaryRoot)).sort(),
      ["products", "products.ts"],
    );
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});

test("localization rolls back images and product source after a swap failure", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "hk-localize-rollback-"));
  const productSourcePath = path.join(temporaryRoot, "products.ts");
  const productImageDirectory = path.join(temporaryRoot, "products");
  const remote = "https://cdn.shopify.com/x/Photo.jpg?v=1";
  const originalSource =
    'export const products = [{ images: ["/images/products/old.jpg"] }];\n';
  const oldManifest = [
    {
      source: remote,
      localPath: "/images/products/old.jpg",
      bytes: completeJpegBody.length,
      contentType: "image/jpeg",
    },
  ];

  try {
    await mkdir(productImageDirectory, { recursive: true });
    await writeFile(productSourcePath, originalSource);
    await writeFile(path.join(productImageDirectory, "old.jpg"), completeJpegBody);
    await writeFile(
      path.join(productImageDirectory, "manifest.json"),
      JSON.stringify(oldManifest),
    );

    await assert.rejects(
      localizer.localizeProductImages({
        productSourcePath,
        productImageDirectory,
        expectedImageCount: 1,
        fetchImpl: async () =>
          new Response(completeJpegBody, {
            status: 200,
            headers: { "content-type": "image/jpeg" },
          }),
        afterImageSwap: async () => {
          throw new Error("injected publish failure");
        },
      }),
      /injected publish failure/,
    );

    assert.equal(await readFile(productSourcePath, "utf8"), originalSource);
    assert.deepEqual(
      JSON.parse(
        await readFile(path.join(productImageDirectory, "manifest.json"), "utf8"),
      ),
      oldManifest,
    );
    assert.deepEqual(
      (await readdir(temporaryRoot)).sort(),
      ["products", "products.ts"],
    );
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});

test("localization rejects uncovered local product paths before publishing", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "hk-localize-contract-"));
  const productSourcePath = path.join(temporaryRoot, "products.ts");
  const productImageDirectory = path.join(temporaryRoot, "products");
  const remote = "https://cdn.shopify.com/x/Photo.jpg?v=1";
  const originalSource = [
    "export const products = [{",
    '  images: ["/images/products/old.jpg", "/images/products/uncovered.jpg"],',
    "}];",
    "",
  ].join("\n");
  const oldManifest = [
    {
      source: remote,
      localPath: "/images/products/old.jpg",
      bytes: completeJpegBody.length,
      contentType: "image/jpeg",
    },
  ];

  try {
    await mkdir(productImageDirectory, { recursive: true });
    await writeFile(productSourcePath, originalSource);
    await writeFile(path.join(productImageDirectory, "old.jpg"), completeJpegBody);
    await writeFile(
      path.join(productImageDirectory, "uncovered.jpg"),
      completeJpegBody,
    );
    await writeFile(
      path.join(productImageDirectory, "manifest.json"),
      JSON.stringify(oldManifest),
    );

    await assert.rejects(
      localizer.localizeProductImages({
        productSourcePath,
        productImageDirectory,
        expectedImageCount: 1,
        fetchImpl: async () =>
          new Response(completeJpegBody, {
            status: 200,
            headers: { "content-type": "image/jpeg" },
          }),
      }),
      /rewritten product image references do not match the new manifest/i,
    );

    assert.equal(await readFile(productSourcePath, "utf8"), originalSource);
    assert.deepEqual(
      JSON.parse(
        await readFile(path.join(productImageDirectory, "manifest.json"), "utf8"),
      ),
      oldManifest,
    );
    assert.deepEqual(
      (await readdir(productImageDirectory)).sort(),
      ["manifest.json", "old.jpg", "uncovered.jpg"],
    );
    assert.deepEqual(
      (await readdir(temporaryRoot)).sort(),
      ["products", "products.ts"],
    );
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});

test("rewriteProductSource replaces only complete mapped Shopify URL values", () => {
  const versionedUrl = `${shopifyUrl}&width=800`;
  const source = [
    `images: ["${shopifyUrl}", "${versionedUrl}"]`,
    `note: "source=${shopifyUrl}"`,
  ].join("\n");
  const mapping = new Map([
    [shopifyUrl, "/images/products/photo-box-bb2c7b87.jpg"],
  ]);

  assert.equal(
    rewriteProductSource(source, mapping),
    [
      'images: ["/images/products/photo-box-bb2c7b87.jpg", ' +
        `"${versionedUrl}"]`,
      `note: "source=${shopifyUrl}"`,
    ].join("\n"),
  );
});
