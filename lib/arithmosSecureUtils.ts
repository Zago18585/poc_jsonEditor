import { createCipheriv, createDecipheriv } from "crypto";
import { gzipSync, gunzipSync } from "zlib";

// ---------------------------------------------------------------------------
// Constants – mirror SharedSD.EncryptionKey / SharedSD.EncryptionIV
// ---------------------------------------------------------------------------
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY ?? "";
const ENCRYPTION_IV = process.env.ENCRYPTION_IV ?? "";
const JSON_ENCODING: BufferEncoding = "utf-8";

// ---------------------------------------------------------------------------
// ArithmosSecureUtils
// ---------------------------------------------------------------------------

/**
 * Encode → Zip → Encrypt → Base64
 */
export function encodeProcess(
  originalString: string,
  doEncode: boolean,
  doZip: boolean,
  doEncrypt: boolean
): string {
  if (!doEncode && !doZip && !doEncrypt) return originalString;

  let data: Buffer<ArrayBufferLike> = Buffer.from(originalString, "utf-8");

  if (doEncode) {
    const base64 = data.toString("base64");
    data = Buffer.from(base64, "utf-8");
  }

  if (doZip) {
    data = gzipCompress(data);
  }

  if (doEncrypt) {
    const base64Str = data.toString("base64");
    data = Buffer.from(aesEncryptString(base64Str), "utf-8");
  }

  return data.toString("base64");
}

/**
 * Base64 → Decrypt → Unzip → Decode
 */
export function decodeProcess(
  encodedString: string,
  doDecrypt: boolean,
  doUnzip: boolean,
  doDecode: boolean
): string {
  if (!doDecrypt && !doUnzip && !doDecode) return encodedString;

  let data: Buffer<ArrayBufferLike> = Buffer.from(encodedString, "base64");

  if (doDecrypt) {
    const encryptedBase64 = data.toString("utf-8");
    const decryptedBase64 = aesDecryptString(encryptedBase64);
    data = Buffer.from(decryptedBase64, "base64");
  }

  if (doUnzip) {
    data = gzipDecompress(data);
  }

  if (doDecode) {
    const base64Str = data.toString("utf-8");
    data = Buffer.from(base64Str, "base64");
  }

  return data.toString("utf-8");
}

/** AES-256-CBC / PKCS7 encrypt – returns Base64 ciphertext */
function aesEncryptString(plainText: string): string {
  const key = Buffer.from(ENCRYPTION_KEY, "utf-8");
  const iv = Buffer.from(ENCRYPTION_IV, "utf-8");
  const cipher = createCipheriv("aes-256-cbc", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plainText, "utf-8"),
    cipher.final(),
  ]);
  return encrypted.toString("base64");
}

/** AES-256-CBC / PKCS7 decrypt – accepts Base64 ciphertext */
function aesDecryptString(cipherTextBase64: string): string {
  const key = Buffer.from(ENCRYPTION_KEY, "utf-8");
  const iv = Buffer.from(ENCRYPTION_IV, "utf-8");
  const decipher = createDecipheriv("aes-256-cbc", key, iv);
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(cipherTextBase64, "base64")),
    decipher.final(),
  ]);
  return decrypted.toString("utf-8");
}

function gzipCompress(data: Buffer<ArrayBufferLike>): Buffer<ArrayBufferLike> {
  return Buffer.from(gzipSync(data));
}

function gzipDecompress(data: Buffer<ArrayBufferLike>): Buffer<ArrayBufferLike> {
  return Buffer.from(gunzipSync(data));
}

// ---------------------------------------------------------------------------
// EncryptionService  (mirrors the C# EcryptionService class)
// ---------------------------------------------------------------------------

export class EncryptionService {
  private readonly key: Buffer;
  private readonly iv: Buffer;

  constructor(
    encryptionKey: string = ENCRYPTION_KEY,
    encryptionIV: string = ENCRYPTION_IV
  ) {
    this.key = Buffer.from(encryptionKey, JSON_ENCODING);
    this.iv = Buffer.from(encryptionIV, JSON_ENCODING);
  }

  encrypt(plainText: string): string {
    const cipher = createCipheriv("aes-256-cbc", this.key, this.iv);
    const encrypted = Buffer.concat([
      cipher.update(plainText, "utf-8"),
      cipher.final(),
    ]);
    return encrypted.toString("base64");
  }

  decrypt(cipherText: string): string {
    const decipher = createDecipheriv("aes-256-cbc", this.key, this.iv);
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(cipherText, "base64")),
      decipher.final(),
    ]);
    return decrypted.toString("utf-8");
  }
}
