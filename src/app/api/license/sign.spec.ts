import { strict as assert } from "node:assert";
import { generateKeyPairSync, verify } from "node:crypto";
import { describe, it } from "node:test";

import { licenseMessage, signLicense } from "./sign.ts";

const { privateKey, publicKey } = generateKeyPairSync("ed25519");
const privateKeyBase64 = privateKey.export({ format: "der", type: "pkcs8" }).toString("base64");

const licenseKey = "8a3c1b52-0d4e-4f7a-9b61-2c5e8f0a1d93";
const nonce = `0x${"ab".repeat(32)}`;
const status = "ACTIVE";

// What a client verifies, written out from ethberry/license-packages#359.
const clientVerifies = (message: string, signature: string) =>
  verify(null, Buffer.from(message, "utf8"), publicKey, Buffer.from(signature, "base64"));

void describe("signLicense", () => {
  void it("answers with exactly the fields of the wire format", () => {
    const answer = signLicense({ privateKey: privateKeyBase64, nonce, licenseKey, status });

    assert.deepEqual(Object.keys(answer).sort(), ["nonce", "signature", "status"]);
    assert.equal(answer.nonce, nonce);
    assert.equal(answer.status, status);
    // Standard base64 of the 64-byte Ed25519 signature.
    assert.match(answer.signature, /^[A-Za-z0-9+/]{86}==$/);
  });

  void it("signs the four lines so a client verifies them", () => {
    const answer = signLicense({ privateKey: privateKeyBase64, nonce, licenseKey, status });

    assert.equal(
      licenseMessage(nonce, licenseKey, status).toString("utf8"),
      `ethberry-license-v2\n${nonce}\n${licenseKey}\n${status}`,
    );
    assert.ok(clientVerifies(`ethberry-license-v2\n${nonce}\n${licenseKey}\n${status}`, answer.signature));
  });

  void it("binds every field into the signature", () => {
    const answer = signLicense({ privateKey: privateKeyBase64, nonce, licenseKey, status });

    assert.equal(clientVerifies(`ethberry-license-v2\n${nonce}\n${licenseKey}\nREVOKED`, answer.signature), false);
    assert.equal(clientVerifies(`ethberry-license-v2\n${nonce}\nother-key\n${status}`, answer.signature), false);
    assert.equal(
      clientVerifies(`ethberry-license-v2\n0x${"cd".repeat(32)}\n${licenseKey}\n${status}`, answer.signature),
      false,
    );
    assert.equal(clientVerifies(`ethberry-license-v1\n${nonce}\n${licenseKey}\n${status}`, answer.signature), false);
    assert.equal(clientVerifies(`ethberry-license-v2\n${nonce}\n${licenseKey}\n${status}\n`, answer.signature), false);
  });
});
