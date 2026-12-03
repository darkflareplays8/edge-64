export type SniffedMime =
  | "image/png"
  | "image/jpeg"
  | "image/gif"
  | "image/webp"
  | "image/avif";

export function sniffMimeType(bytes: Uint8Array | ArrayBuffer): SniffedMime | null;

export interface ImageFetchResult {
  mime: string;
  base64: string;
  dataUri: string;
}

export function imageUrlToBase64(
  url: string,
  init?: RequestInit
): Promise<ImageFetchResult>;

export function base64ToBytes(input: string): Uint8Array;

export function bytesToDataUri(
  bytes: Uint8Array | ArrayBuffer,
  mimeHint?: string
): string;
