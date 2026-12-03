// =============================================================================
// ✏️  ONLY EDIT THIS SECTION — everything else updates automatically
// =============================================================================
const baseIRUrl = "brancy.ir";
const DEFAULT_APP_URL = "brancy.app";
const baseLocalUrl = "patran.ir";

declare global {
  interface Window {
    __APP_CONFIG__?: {
      appDomain?: string;
    };
  }
}

function buildEndpoints(domain: string) {
  return {
    api: `https://api.${domain}/`,
    media: `https://ilink.${domain}/`,
    upload: `https://uupload.${domain}/file`,
    socket: `https://minisocket.${domain}`,
    graph: `https://socket.${domain}`,
  };
}

const CONFIG = {
  // ── brancy.ir (داخل ایران) ───────────────────────────────────────────────
  ir: buildEndpoints(baseIRUrl),

  // ── patran.ir (localhost / محیط توسعه) ───────────────────────────────────
  local: buildEndpoints(baseLocalUrl),
};

// =============================================================================
// ⚙️  Implementation — do not edit below this line
// =============================================================================

const IR_HOST = "brancy.ir";
const publicDomainMap: Record<string, string> = {
  localhost: "cowkeeper.ir",
  "127.0.0.1": "cowkeeper.ir",
  "::1": "cowkeeper.ir",
  "patran.ir": "cowkeeper.ir",
  "brancy.ir": "brncy.ir",
  "brancy.app": "bran.cy",
};

function getHostname(value: string): string {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return "";

  try {
    return new URL(normalized.includes("://") ? normalized : `https://${normalized}`).hostname;
  } catch {
    return normalized.split("/")[0].split(":")[0];
  }
}

/**
 * Resolves the runtime app domain (e.g. "brancy.app" or "patran.ir").
 * Reads `APP_DOMAIN` at runtime (injected into `window.__APP_CONFIG__` on the
 * client via `/api/runtime-config`, or read directly from `process.env` on the
 * server), falling back to `NEXT_PUBLIC_BASE_APP_URL` and then `brancy.app`.
 */
export function getAppDomain(): string {
  const raw =
    typeof window !== "undefined"
      ? (window.__APP_CONFIG__?.appDomain ?? process.env.NEXT_PUBLIC_BASE_APP_URL)
      : (process.env.APP_DOMAIN ?? process.env.NEXT_PUBLIC_BASE_APP_URL);
  return getHostname(raw ?? "") || DEFAULT_APP_URL;
}

/** Resolves a link base to the public domain for the current runtime environment. */
export function resolvePublicDomain(base: string | null | undefined, runtimeHost?: string | null | undefined): string {
  const baseHostname = getHostname(base ?? "");
  const runtimeHostname = getHostname(runtimeHost ?? "");
  return publicDomainMap[runtimeHostname] ?? publicDomainMap[baseHostname] ?? baseHostname;
}

function isIrHost(hostname: string): boolean {
  const h = hostname.toLowerCase().split(":")[0];
  return h === IR_HOST || h.endsWith(`.${IR_HOST}`);
}

function isLocalHost(hostname: string): boolean {
  const h = hostname.toLowerCase().split(":")[0];
  return h === "localhost" || h === "127.0.0.1" || h === "::1";
}

// ── Server-side ───────────────────────────────────────────────────────────────
/**
 * Internal (server-to-server) API base URL resolver for use inside Docker.
 * On localhost returns the dev API, otherwise returns the internal Docker service URL.
 */
export function getInternalApiBaseUrl(host: string | null | undefined): string {
  if (!host) return "http://api:8080/";
  if (isLocalHost(host)) return CONFIG.local.api;
  return "http://api:8080/";
}

// ── Client-side ───────────────────────────────────────────────────────────────

function clientIsIr(): boolean {
  if (typeof window === "undefined") return false;
  return isIrHost(window.location.hostname);
}

function clientIsLocal(): boolean {
  if (typeof window === "undefined") return false;
  return isLocalHost(window.location.hostname);
}

function getClientConfig() {
  if (clientIsLocal()) return CONFIG.local;
  if (clientIsIr()) return CONFIG.ir;
  return buildEndpoints(getAppDomain());
}

/** Direct browser → backend API base URL. */
export function getClientApiBaseUrl(): string {
  return getClientConfig().api;
}

/** Media/image CDN base URL (replaces NEXT_PUBLIC_BASE_MEDIA_URL at runtime). */
export function getClientMediaBaseUrl(): string {
  return getClientConfig().media;
}

/** Upload endpoint URL (replaces NEXT_PUBLIC_UPLOAD_BASE_URL at runtime). */
export function getClientUploadBaseUrl(): string {
  return getClientConfig().upload;
}

/** SignalR socket base URL. */
export function getClientSocketBaseUrl(): string {
  return getClientConfig().socket;
}

/** SignalR graph base URL. */
export function getClientGraphBaseUrl(): string {
  return getClientConfig().graph;
}

/**
 * Returns true only when the selected API base URL supports direct
 * browser → backend calls (i.e. CORS is configured on that server).
 * When false, all calls should be routed through the Next.js proxy.
 */
export function supportsDirectCalls(): boolean {
  return clientIsIr() || clientIsLocal();
}

export function redirectHostUrl(): string {
  return getAppDomain();
}
