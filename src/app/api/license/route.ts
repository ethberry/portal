import type { NextRequest } from "next/server";
import { z } from "zod";

import { supabase } from "../../../db/supabase";
import { getEnv } from "../../../lib/env";
import { signLicense } from "./sign";

const UNIQUE_VIOLATION = "23505";

// The nonce is 32 bytes as 0x-prefixed hex; it is signed and echoed exactly as sent.
const requestSchema = z.object({
  licenseKey: z.string().min(1),
  nonce: z.string().regex(/^0x[0-9a-fA-F]{64}$/),
});

export async function POST(req: NextRequest) {
  const body: unknown = await req.json().catch(() => null);
  const result = requestSchema.safeParse(body);

  if (!result.success) {
    return Response.json({ message: "invalidRequest" }, { status: 400 });
  }

  const { licenseKey, nonce } = result.data;

  const { data: licenseEntity } = await supabase //
    .from("license")
    .select()
    .eq("uuid", licenseKey)
    .single();

  if (!licenseEntity) {
    return Response.json({ message: "licenseNotFound" }, { status: 404 });
  }

  // The unique constraint on nonce makes the insert the check, so two requests with one nonce cannot both pass.
  // Case is folded because 0xAB and 0xab are one bytes32 value.
  const { error } = await supabase //
    .from("nonce")
    .insert({
      nonce: nonce.toLowerCase(),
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
