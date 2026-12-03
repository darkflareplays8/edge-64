const MAGIC_BYTES = [
  { mime: "image/png", bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { mime: "image/jpeg", bytes: [0xff, 0xd8, 0xff] },
  { mime: "image/gif", bytes: [0x47, 0x49, 0x46, 0x38] },
  { mime: "image/webp", bytes: [0x52, 0x49, 0x46, 0x46], offset: 0, extra: { bytes: [0x57, 0x45, 0x42, 0x50], offset: 8 } },
  { mime: "image/avif", bytes: [0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66], offset: 4 },
];

function matches(view, pattern, offset = 0) {
  for (let i = 0; i < pattern.length; i++) {
    if (view[offset + i] !== pattern[i]) return false;
  }
  return true;
}

export function sniffMimeType(bytes) {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (const entry of MAGIC_BYTES) {
    const offset = entry.offset ?? 0;
    if (matches(view, entry.bytes, offset)) {
      if (entry.extra) {
        if (matches(view, entry.extra.bytes, entry.extra.offset)) return entry.mime;
        continue;
      }
      return entry.mime;
    }
  }
  return null;
}

function toBase64(bytes) {
  let binary = "";
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < view.length; i++) {
    binary += String.fromCharCode(view[i]);
  }
  return btoa(binary);
}

function fromBase64(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function imageUrlToBase64(url, init) {
  const res = await fetch(url, init);
  if (!res.ok) {
    throw new Error(`edge64: fetch failed with status ${res.status}`);
  }
  const buffer = await res.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const contentType = res.headers.get("content-type");
  const mime = contentType && contentType.startsWith("image/") ? contentType.split(";")[0] : sniffMimeType(bytes);
  if (!mime) {
    throw new Error("edge64: could not determine image MIME type");
  }
  const base64 = toBase64(bytes);
  return {
    mime,
    base64,
    dataUri: `data:${mime};base64,${base64}`,
  };
}

export function base64ToBytes(input) {
  const base64 = input.startsWith("data:") ? input.slice(input.indexOf(",") + 1) : input;
  return fromBase64(base64);
}

export function bytesToDataUri(bytes, mimeHint) {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const mime = mimeHint ?? sniffMimeType(view);
  if (!mime) {
    throw new Error("edge64: could not determine image MIME type");
  }
  return `data:${mime};base64,${toBase64(view)}`;
}
