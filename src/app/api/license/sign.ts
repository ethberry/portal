import { encodeAbiParameters, type Hex, keccak256 } from "viem";
import { privateKeyToAccount } from "viem/accounts";

// The wire format is described in ethberry/license-packages#359.

export const V2_TAG = "ethberry-license-v2";

// How long a v2 answer is valid, in seconds.
export const V2_TTL = 3600;

export interface ILicenseAnswer {
  signature: Hex;
  nonce: string;
  status: string;
  validUntil: number;
  test: boolean;
  signatureV2: Hex;
}

export interface ISignLicenseParams {
  privateKey: Hex;
  nonce: string;
  licenseKey: string;
  status: string;
  test: boolean;
  // Unix time in milliseconds; a parameter so tests can fix it.
  now?: number;
}

// v1: keep byte for byte, old clients (e.g. Atlas Archive) verify exactly this.
export const hashV1 = (nonce: Hex, licenseKey: string, status: string): Hex =>
  keccak256(
    encodeAbiParameters([{ type: "bytes32" }, { type: "string" }, { type: "string" }], [nonce, licenseKey, status]),
  );

export const hashV2 = (nonce: Hex, licenseKey: string, status: string, validUntil: number, test: boolean): Hex =>
  keccak256(
    encodeAbiParameters(
      [
        { type: "string" },
        { type: "bytes32" },
        { type: "string" },
        { type: "string" },
        { type: "uint64" },
        { type: "bool" },
      ],
      [V2_TAG, nonce, licenseKey, status, BigInt(validUntil), test],
    ),
  );

export async function signLicense(params: ISignLicenseParams): Promise<ILicenseAnswer> {
  const { privateKey, nonce, licenseKey, status, test, now = Date.now() } = params;
  const account = privateKeyToAccount(privateKey);
  const validUntil = Math.floor(now / 1000) + V2_TTL;

  const signature = await account.signMessage({ message: { raw: hashV1(nonce as Hex, licenseKey, status) } });
  const signatureV2 = await account.signMessage({
    message: { raw: hashV2(nonce as Hex, licenseKey, status, validUntil, test) },
  });

  // v1 fields first and unchanged (the nonce is echoed as the client sent it), v2 fields beside them.
  return { signature, nonce, status, validUntil, test, signatureV2 };
}
