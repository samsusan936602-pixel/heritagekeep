import { createHash } from "node:crypto";
import path from "node:path";

const supportedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);
const extensionByContentType = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/gif", ".gif"],
  ["image/webp", ".webp"],
]);
const quotedShopifyImagePattern =
  /(["'])(https:\/\/cdn\.shopify\.com\/[^"']+)\1/g;

export function extractRemoteImageUrls(source) {
  const urls = [];

  for (const match of source.matchAll(quotedShopifyImagePattern)) {
    urls.push(match[2]);
  }

  return [...new Set(urls)].sort();
}

export function localFileName(sourceUrl, contentType, body) {
  const url = new URL(sourceUrl);
  if (url.protocol !== "https:") {
    throw new Error(`Unsupported protocol: ${url.protocol}`);
  }

  const sourceExtension = path.posix.extname(url.pathname).toLowerCase();
  if (!supportedExtensions.has(sourceExtension)) {
    throw new Error(`Unsupported image type: ${sourceExtension}`);
  }

  const detectedContentType = detectImageContentType(body);
  if (!detectedContentType) {
    throw new Error("Unsupported or invalid image body");
  }
  const normalizedContentType = contentType?.split(";", 1)[0].trim().toLowerCase();
  if (normalizedContentType !== detectedContentType) {
    throw new Error(
      `Content-Type ${normalizedContentType || "<missing>"} does not match detected ${detectedContentType}`,
    );
  }
  const extension = imageExtensionForContentType(detectedContentType);

  const rawBase = decodeURIComponent(
    path.posix.basename(url.pathname, path.posix.extname(url.pathname)),
  );
  const base = rawBase
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const hash = createHash("sha256")
    .update(sourceUrl)
    .digest("hex")
    .slice(0, 8);

  return `${base || "product"}-${hash}${extension}`;
}

export function imageExtensionForContentType(contentType) {
  const extension = extensionByContentType.get(contentType);
  if (!extension) {
    throw new Error(`Unsupported image Content-Type: ${contentType}`);
  }
  return extension;
}

export function detectImageContentType(body) {
  const bytes = Buffer.from(body);

  if (
    bytes.length >= 4 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[bytes.length - 2] === 0xff &&
    bytes[bytes.length - 1] === 0xd9
  ) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 20 &&
    bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")) &&
    bytes
      .subarray(-12)
      .equals(Buffer.from("0000000049454e44ae426082", "hex"))
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 7 &&
    ["GIF87a", "GIF89a"].includes(bytes.toString("ascii", 0, 6)) &&
    bytes[bytes.length - 1] === 0x3b
  ) {
    return "image/gif";
  }
  if (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP" &&
    bytes.readUInt32LE(4) + 8 === bytes.length
  ) {
    return "image/webp";
  }

  return null;
}

export function rewriteProductSource(source, mapping) {
  return source.replace(
    quotedShopifyImagePattern,
    (match, quote, remoteUrl) => {
      const localPath = mapping.get(remoteUrl);
      return localPath ? `${quote}${localPath}${quote}` : match;
    },
  );
}
