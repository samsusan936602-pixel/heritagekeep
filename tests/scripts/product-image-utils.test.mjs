import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  extractRemoteImageUrls,
  localFileName,
  rewriteProductSource,
} from "../../scripts/product-image-utils.mjs";
import * as productImageUtils from "../../scripts/product-image-utils.mjs";

const shopifyUrl =
  "https://cdn.shopify.com/s/files/1/0000/files/Photo%20Box.jpg?v=1";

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

test("localFileName creates a deterministic slug, URL hash, and original extension", () => {
  assert.equal(
    localFileName("https://cdn.shopify.com/x/Photo%20Box.jpg?v=1"),
    "photo-box-bb2c7b87.jpg",
  );
  assert.notEqual(
    localFileName("https://cdn.shopify.com/x/Photo%20Box.jpg?v=1"),
    localFileName("https://cdn.shopify.com/x/Photo%20Box.jpg?v=2"),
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
  const jpegBody = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);

  assert.equal(productImageUtils.detectImageContentType(jpegBody), "image/jpeg");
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
