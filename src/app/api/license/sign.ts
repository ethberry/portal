import { createPrivateKey, sign } from "node:crypto";

// The wire format is described in ethberry/license-packages#359 (Ed25519).

export const TAG = "ethberry-license";

// The one place that fixes the signature encoding: plain lower-case hex of the 64 raw bytes (128 chars, no 0x).
export const encodeSignature = (signature: Buffer): string => signature.toString("hex");

export interface ILicenseAnswer {
  signature: string;
  nonce: string;
  status: string;
}

export interface ISignLicenseParams {
  // Base64 of the PKCS#8 DER Ed25519 private key (env LICENSE_ED25519_PRIVATE_KEY).
  privateKey: string;
  nonce: string;
  licenseKey: string;
  status: string;
}

// The signed message: the UTF-8 bytes of these four lines, joined by "\n", with no trailing newline.
export const licenseMessage = (nonce: string, licenseKey: string, status: string): Buffer =>
  Buffer.from([TAG, nonce, licenseKey, status].join("\n"), "utf8");

export function signLicense(params: ISignLicenseParams): ILicenseAnswer {
  const { privateKey, nonce, licenseKey, status } = params;
  const key = createPrivateKey({ key: Buffer.from(privateKey, "base64"), format: "der", type: "pkcs8" });

  // Ed25519 takes no digest algorithm: null.
  const signature = encodeSignature(sign(null, licenseMessage(nonce, licenseKey, status), key));

  return { signature, nonce, status };
}
