# edge64

Edge/Workers-native base64 &lt;-&gt; image conversion. Uses only `fetch`, `atob`/`btoa` and `ArrayBuffer` — no Node `fs`, `axios`, or `request` assumptions, so it runs on Cloudflare Workers, Deno, browsers, and Node alike.

## Why

Existing packages (`image-to-base64`, `base64-img`, `node-base64-image`) assume a Node environment with filesystem access. This library targets edge runtimes first, with MIME type detection from magic bytes rather than trusting file extensions or `content-type` headers alone.

## Install

```
npm install edge64
```

## Usage

```js
import { imageUrlToBase64, base64ToBytes, bytesToDataUri, sniffMimeType } from "edge64";

const { mime, base64, dataUri } = await imageUrlToBase64("https://example.com/cat.png");

const bytes = base64ToBytes(dataUri);

const uri = bytesToDataUri(bytes);
```

## API

- `sniffMimeType(bytes)` — detect `image/png`, `image/jpeg`, `image/gif`, `image/webp`, `image/avif` from magic bytes. Returns `null` if unrecognized.
- `imageUrlToBase64(url, init?)` — fetches a URL and returns `{ mime, base64, dataUri }`.
- `base64ToBytes(input)` — accepts a raw base64 string or a full data URI, returns `Uint8Array`.
- `bytesToDataUri(bytes, mimeHint?)` — builds a data URI, sniffing the MIME type if not provided.

## Status

Early scaffold (0.0.2). Magic-byte sniffing covers PNG, JPEG, GIF, WebP, AVIF. Not yet published — tests and more format coverage still to come.

## Docs

Full documentation: https://docs.proflare.dev/npm/edge-64/

## License

MIT
