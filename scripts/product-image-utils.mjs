import { createHash } from "node:crypto";
import path from "node:path";

const supportedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);
const quotedShopifyImagePattern =
  /(["'])(https:\/\/cdn\.shopify\.com\/[^"']+)\1/g;

export function extractRemoteImageUrls(source) {
  const urls = [];

  for (const match of source.matchAll(quotedShopifyImagePattern)) {
    urls.push(match[2]);
  }

  return [...new Set(urls)].sort();
}

export function localFileName(sourceUrl) {
  const url = new URL(sourceUrl);
  if (url.protocol !== "https:") {
    throw new Error(`Unsupported protocol: ${url.protocol}`);
  }

  const extension = path.posix.extname(url.pathname).toLowerCase();
  if (!supportedExtensions.has(extension)) {
    throw new Error(`Unsupported image type: ${extension}`);
  }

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

export function detectImageContentType(body) {
  const bytes = Buffer.from(body);

  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) {
    return "image/png";
  }
  if (
    bytes.length >= 6 &&
    ["GIF87a", "GIF89a"].includes(bytes.toString("ascii", 0, 6))
  ) {
    return "image/gif";
  }
  if (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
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
