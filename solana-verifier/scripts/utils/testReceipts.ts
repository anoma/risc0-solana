import { createHash } from "crypto";
import { readFileSync } from "fs";
import { join } from "path";
import { Proof } from "../verify-router";

// Base field modulus of BN254
const BASE_FIELD_MODULUS =
  0x30644e72e131a029b85045b68181585d97816a916871ca8d3c208c16d87cfd47n;

export interface Receipt {
  proof: Proof;
  imageId: Uint8Array;
  journalDigest: Uint8Array;
}

/**
 * Loads a receipt from the fixtures of the Groth16 verifier's Rust tests, as
 * the arguments of the router's verify instruction.
 */
export function loadReceipt(fixture: string): Receipt {
  const source = readFileSync(
    join(__dirname, "../../programs/groth_16_verifier/src", fixture),
    "utf8",
  );
  const constant = (name: string) => {
    const match = source.match(
      new RegExp(`const ${name}: .+=\\s.*hex!\\("([0-9a-f]+)"\\)`),
    );
    if (!match) throw new Error(`${fixture} has no ${name}`);
    return Buffer.from(match[1], "hex");
  };

  // The seal is a 4-byte selector followed by the proof.
  const proof = constant("SEAL").subarray(4);
  return {
    proof: {
      piA: negateG1(proof.subarray(0, 64)),
      piB: new Uint8Array(proof.subarray(64, 192)),
      piC: new Uint8Array(proof.subarray(192, 256)),
    },
    imageId: new Uint8Array(constant("IMAGE_ID")),
    journalDigest: new Uint8Array(
      createHash("sha256").update(constant("JOURNAL")).digest(),
    ),
  };
}

// The verifier takes pi_a negated.
function negateG1(point: Buffer): Uint8Array {
  const y = BigInt(`0x${point.toString("hex", 32)}`);
  const negatedY = (BASE_FIELD_MODULUS - y).toString(16).padStart(64, "0");
  return new Uint8Array(
    Buffer.concat([point.subarray(0, 32), Buffer.from(negatedY, "hex")]),
  );
}
