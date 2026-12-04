import "server-only";
import PocketBase from "pocketbase";

const globalForPocketBase = globalThis as typeof globalThis & {
  pocketBaseClient?: PocketBase;
};

export const db =
  globalForPocketBase.pocketBaseClient ??
  new PocketBase(process.env.POCKETBASE_URL || "http://127.0.0.1:8090");

db.autoCancellation(false);
globalForPocketBase.pocketBaseClient = db;

export async function authenticate() {
  const email = process.env.POCKETBASE_SUPERUSER_EMAIL;
  const password = process.env.POCKETBASE_SUPERUSER_PASSWORD;

  if (!process.env.POCKETBASE_URL || !email || !password) {
    throw new Error(
      "Set POCKETBASE_URL, POCKETBASE_SUPERUSER_EMAIL, and POCKETBASE_SUPERUSER_PASSWORD."
    );
  }

  if (!db.authStore.isValid) {
    await db.collection("_superusers").authWithPassword(email, password);
  }
}
