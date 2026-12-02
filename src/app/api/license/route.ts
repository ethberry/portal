import type { NextRequest } from "next/server";
import { z } from "zod";

import { supabase } from "../../../db/supabase";
import { getEnv } from "../../../lib/env";
import { isLookupFailure } from "./lookup";
import { signLicense } from "./sign";

const UNIQUE_VIOLATION = "23505";

// The nonce is 32 bytes as plain lower-case hex (64 chars, no 0x); anything else is a 400. It is stored, signed and
// echoed as sent.
const requestSchema = z.object({
  // A malformed key is a 400 here, so the lookup below fails only on a real database error.
  licenseKey: z.uuid(),
  nonce: z.string().regex(/^[0-9a-f]{64}$/),
});

export async function POST(req: NextRequest) {
  const body: unknown = await req.json().catch(() => null);
  const result = requestSchema.safeParse(body);

  if (!result.success) {
    return Response.json({ message: "invalidRequest" }, { status: 400 });
  }

  const { licenseKey, nonce } = result.data;

  const { data: licenseEntity, error: lookupError } = await supabase //
    .from("license")
    .select()
    .eq("uuid", licenseKey)
    .single();

  if (isLookupFailure(lookupError)) {
    console.error("Failed to read license", { code: lookupError?.code });
    return Response.json({ message: "databaseError" }, { status: 500 });
  }

  if (!licenseEntity) {
    return Response.json({ message: "licenseNotFound" }, { status: 404 });
  }

  // The unique constraint on nonce makes the insert the check, so two requests with one nonce cannot both pass.
  const { error } = await supabase //
    .from("nonce")
    .insert({
      nonce,
      license_uuid: licenseEntity.uuid,
    });

  if (error?.code === UNIQUE_VIOLATION) {
    return Response.json({ message: "nonceExpired" }, { status: 400 });
  }

  if (error) {
    console.error("Failed to store nonce", { code: error.code });
    return Response.json({ message: "databaseError" }, { status: 500 });
  }

  const answer = signLicense({
    privateKey: getEnv("LICENSE_ED25519_PRIVATE_KEY"),
    nonce,
    licenseKey,
    status: licenseEntity.status,
  });

  return Response.json(answer);
}
