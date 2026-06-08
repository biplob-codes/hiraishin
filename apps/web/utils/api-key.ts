import crypto from "crypto";

const PREFIX = "whsec_";

export interface GeneratedApiKey {
  apiKey: string;
  keyHash: string;
  prefix: string;
}

export function generateApiKey(): GeneratedApiKey {
  const rawBytes = crypto.randomBytes(32);
  const rawKey = rawBytes.toString("base64url");

  const apiKey = `${PREFIX}${rawKey}`;

  const keyHash = crypto.createHash("sha256").update(rawKey).digest("hex");

  const prefix = `${PREFIX}${rawKey.slice(0, 6)}`;

  return { apiKey, keyHash, prefix };
}
