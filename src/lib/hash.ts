import crypto from "crypto";

const SALT = process.env.HASH_SALT || "dev-salt";

export function hashPassword(password: string): string {
  const h = crypto.createHmac("sha256", SALT);
  h.update(password);
  return h.digest("hex");
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

