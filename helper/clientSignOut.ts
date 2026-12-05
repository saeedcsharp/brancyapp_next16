import { signOut } from "next-auth/react";
import { stopSignalR } from "brancy/helper/pushNotif";

/**
 * Clears in-memory and session-scoped client state so a subsequent sign-in
 * on the same browser never inherits data from a previous account.
 */
export async function clearClientAuthState(): Promise<void> {
  stopSignalR();

  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.clear();
  } catch {}

  try {
    if ("caches" in window) {
      await window.caches.delete("html-pages");
    }
  } catch {}
}

/**
 * Signs out of NextAuth, clears client auth/session caches, and performs a
 * full navigation to flush Next.js client router cache and React context state.
 */
export async function performClientSignOut(redirectTo = "/"): Promise<void> {
  await clearClientAuthState();
  await signOut({ redirect: false });

  if (typeof window !== "undefined") {
    window.location.replace(redirectTo);
  }
}
