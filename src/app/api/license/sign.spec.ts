import { strict as assert } from "node:assert";
import { createPrivateKey, createPublicKey, generateKeyPairSync, verify } from "node:crypto";
import { describe, it } from "node:test";

import { licenseMessage, signLicense } from "./sign.ts";

const { privateKey, publicKey } = generateKeyPairSync("ed25519");
const privateKeyBase64 = privateKey.export({ format: "der", type: "pkcs8" }).toString("base64");

const licenseKey = "8a3c1b52-0d4e-4f7a-9b61-2c5e8f0a1d93";
const nonce = "ab".repeat(32);
const status = "ACTIVE";

// What a client verifies (ethberry/license-packages#359): the message bytes and the hex signature.
const clientVerifies = (message: string, signature: string) =>
  verify(null, Buffer.from(message, "utf8"), publicKey, Buffer.from(signature, "hex"));

// RFC 8032 section 7.1, TEST 1: a public test key, never ours. Ed25519 is deterministic, so the signature is fixed.
const RFC_SEED = "9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60";
const RFC_PKCS8_BASE64 = Buffer.concat([
  Buffer.from("302e020100300506032b657004220420", "hex"),
  Buffer.from(RFC_SEED, "hex"),
]).toString("base64");

void describe("signLicense", () => {
  void it("answers with exactly the fields of the wire format", () => {
    const answer = signLicense({ privateKey: privateKeyBase64, nonce, licenseKey, status });

    assert.deepEqual(Object.keys(answer).sort(), ["nonce", "signature", "status"]);
    assert.equal(answer.nonce, nonce);
    assert.equal(answer.status, status);
    // Plain lower-case hex of the 64-byte Ed25519 signature, no 0x.
    assert.match(answer.signature, /^[0-9a-f]{128}$/);
  });

  void it("signs the four lines so a client verifies them", () => {
    const answer = signLicense({ privateKey: privateKeyBase64, nonce, licenseKey, status });

    assert.equal(
      licenseMessage(nonce, licenseKey, status).toString("utf8"),
      `ethberry-license\n${nonce}\n${licenseKey}\n${status}`,
    );
    assert.ok(clientVerifies(`ethberry-license\n${nonce}\n${licenseKey}\n${status}`, answer.signature));
  });

  void it("binds every field into the signature", () => {
    const answer = signLicense({ privateKey: privateKeyBase64, nonce, licenseKey, status });

    assert.equal(clientVerifies(`ethberry-license\n${nonce}\n${licenseKey}\nREVOKED`, answer.signature), false);
    assert.equal(clientVerifies(`ethberry-license\n${nonce}\nother-key\n${status}`, answer.signature), false);
    assert.equal(
      clientVerifies(`ethberry-license\n${"cd".repeat(32)}\n${licenseKey}\n${status}`, answer.signature),
      false,
    );
    assert.equal(clientVerifies(`ethberry-license\n0x${nonce}\n${licenseKey}\n${status}`, answer.signature), false);
    assert.equal(clientVerifies(`ethberry-license-v2\n${nonce}\n${licenseKey}\n${status}`, answer.signature), false);
    assert.equal(clientVerifies(`ethberry-license\n${nonce}\n${licenseKey}\n${status}\n`, answer.signature), false);
  });

  void it("matches the test vector byte for byte (RFC 8032 key)", () => {
    const vectorNonce = "00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff";
    const vectorKey = "00000000-0000-4000-8000-000000000001";
    const message = licenseMessage(vectorNonce, vectorKey, "ACTIVE");

    const rfcPrivateKey = createPrivateKey({
      key: Buffer.from(RFC_PKCS8_BASE64, "base64"),
      format: "der",
      type: "pkcs8",
    });
    assert.equal(
      createPublicKey(rfcPrivateKey).export({ format: "jwk" }).x,
      "11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrwIaaPcHURo",
    );
    assert.equal(message.length, 125);
    assert.equal(
      message.toString("hex"),
      "65746862657272792d6c6963656e73650a303031313232333334343535363637373838393961616262636364646565666630303131323233333434353536363737383839396161626263636464656566660a30303030303030302d303030302d343030302d383030302d3030303030303030303030310a414354495645",
    );
    assert.equal(
      signLicense({ privateKey: RFC_PKCS8_BASE64, nonce: vectorNonce, licenseKey: vectorKey, status: "ACTIVE" })
        .signature,
      "f787952368b55740235a3516936b830d4f5603e33f41cecb8220b49f800e48c6d0eb0e177a5b6fc3ecdec96f20143076f4087cdc1d36150732867d0d72c2ab0c",
    );
  });
});
