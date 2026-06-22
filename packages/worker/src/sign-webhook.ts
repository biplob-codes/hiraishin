import { createHmac } from "crypto";
import crypto from "crypto";

export interface SignedWebhook {
  webhookId: string;
  webhookTimestamp: string;
  webhookSignature: string;
}

export function signWebhook(
  payload: string,
  secret: string,
  webhookId: string,
): SignedWebhook {
  const webhookTimestamp = Math.floor(Date.now() / 1000).toString();
  const signedContent = `${webhookId}.${webhookTimestamp}.${payload}`;
  const rawSecret = secret.startsWith("whsec_") ? secret.slice(6) : secret;

  const webhookSignature = createHmac(
    "sha256",
    Buffer.from(rawSecret, "base64"),
  )
    .update(signedContent, "utf8")
    .digest("base64");

  return {
    webhookId,
    webhookTimestamp,
    webhookSignature: `v1,${webhookSignature}`,
  };
}

const ALGORITHM = "aes-256-gcm";
const KEY = Buffer.from(process.env.ENCRYPTION_KEY!, "hex");

export function decryptSecret(stored: string): string {
  const data = Buffer.from(stored, "base64");
  const iv = data.subarray(0, 12);
  const authTag = data.subarray(12, 28);
  const encrypted = data.subarray(28);

  const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}
