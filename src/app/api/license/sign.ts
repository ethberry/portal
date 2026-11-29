import { encodeAbiParameters, type Hex, keccak256 } from "viem";
import { privateKeyToAccount } from "viem/accounts";

// The wire format is described in ethberry/license-packages#359 (v2; the v1 signature is gone).

export const TAG = "ethberry-license-v2";

// How long an answer is valid, in seconds.
export const TTL = 3600;

export interface ILicenseAnswer {
  signature: Hex;
  nonce: string;
  status: string;
  validUntil: number;
  test: boolean;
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

export const hashLicense = (nonce: Hex, licenseKey: string, status: string, validUntil: number, test: boolean): Hex =>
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
      [TAG, nonce, licenseKey, status, BigInt(validUntil), test],
    ),
  );

export async function signLicense(params: ISignLicenseParams): Promise<ILicenseAnswer> {
  const { privateKey, nonce, licenseKey, status, test, now = Date.now() } = params;
  const account = privateKeyToAccount(privateKey);
  const validUntil = Math.floor(now / 1000) + TTL;

  const signature = await account.signMessage({
    message: { raw: hashLicense(nonce as Hex, licenseKey, status, validUntil, test) },
  });

  return { signature, nonce, status, validUntil, test };
}
