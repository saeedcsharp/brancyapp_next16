import { readFileSync } from "fs";
import { headers } from "next/headers";
import NextAuth from "next-auth";
import { getInternalApiBaseUrl } from "brancy/helper/apiBaseUrl";
import CredentialsProvider from "next-auth/providers/credentials";

function normalizeUser(input: any) {
  const normalizedId = Number(input?.Id ?? input?.id ?? 0);
  const rawPackageExpireTime = input?.packageExpireTime;
  const normalizedPackageExpireTime = typeof rawPackageExpireTime === "number" ? rawPackageExpireTime : undefined;

  return {
    ...input,
    id: normalizedId,
    Id: normalizedId,
    error: input?.error ?? null,
    instagramerIds: input?.instagramerIds ?? [],
    accessToken: input?.accessToken ?? "",
    socketAccessToken: input?.socketAccessToken ?? "",
    currentIndex: input?.currentIndex ?? -1,
    lastUpdate: input?.lastUpdate ?? 0,
    isShopperOrInfluencer: input?.isShopperOrInfluencer ?? false,
    pk: input?.pk ?? 0,
    isShopper: input?.isShopper ?? false,
    isInfluencer: input?.isInfluencer ?? false,
    profileUrl: input?.profileUrl ?? "",
    username: input?.username ?? "",
    fullName: input?.fullName ?? "",
    loginByFb: input?.loginByFb ?? false,
    loginByInsta: input?.loginByInsta ?? false,
    packageExpireTime: normalizedPackageExpireTime,
    roles: input?.roles ?? [],
    isPartner: input?.isPartner ?? false,
    expireTime: input?.expireTime ?? 0,
    sessionId: input?.sessionId ?? "",
    commentPermission: input?.commentPermission ?? false,
    insightPermission: input?.insightPermission ?? false,
    messagePermission: input?.messagePermission ?? false,
    publishPermission: input?.publishPermission ?? false,
    website: input?.website ?? null,
    biography: input?.biography ?? null,
  };
}

function getSecret(): string {
  try {
    return readFileSync("/run/secrets/brancyapp_jwt_token", "utf8").trim();
  } catch {
    return process.env.NEXTAUTH_SECRET || "9feJvapw9jpevAe9p8phvpaivIaWehv89paHVewf";
  }
}

const handler = NextAuth({
  secret: getSecret(),
  providers: [
    CredentialsProvider({
      id: "google-oauth",
      name: "Google OAuth",
      credentials: {
        code: { label: "Google Authorization Code", type: "text" },
      },
      async authorize(credentials) {
        const googleCode = credentials?.code;
        if (!googleCode) throw new Error("Google authorization code is required");
        // Temporary debugging only: remove once Google login works.
        if (process.env.NODE_ENV === "development") console.log("[AUTH] Google code:", googleCode);

        try {
          const reqHeaders = await headers();
          const apiBase = getInternalApiBaseUrl(reqHeaders.get("host"));
          const clientIp = reqHeaders.get("cf-connecting-ip") || reqHeaders.get("x-real-ip") || "";
          const ipQuery = clientIp ? `?ip=${encodeURIComponent(clientIp)}` : "";
          console.log(`[AUTH] GoogleLogin: sending request to ${apiBase}sso/GoogleLogin, ipQuery: "${ipQuery}"`);
          const res = await fetch(`${apiBase}sso/GoogleLogin${ipQuery}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ code: googleCode }),
          }).catch((e) => {
            console.error("[AUTH] GoogleLogin: request NOT completed:", e.cause?.code ?? e.message);
            throw e;
          });
          console.log(`[AUTH] GoogleLogin: request completed with HTTP ${res.status}`);

          if (res.status !== 200) {
            const errorMessage = await res.json();
            const err = errorMessage["info"];
            console.error("[AUTH] GoogleLogin: rejected by backend:", err?.responseType, err?.message);
            throw new Error(err.responseType || "Google authentication failed");
          }

          const loginResultInfo2 = await res.json();
          const loginResultInfo = loginResultInfo2["value"];
          const userRoll = loginResultInfo["role"];
          const instagramerIds: number[] = userRoll["instagramerIds"];
          const currntIndex = instagramerIds != null && instagramerIds.length > 0 ? 0 : -1;

          // Fetch full instagramer account info so session has packageExpireTime, permissions, etc.
          let instagramerData: any = {};
          if (currntIndex >= 0) {
            try {
              const acctRes = await fetch(`${apiBase}sso/GetMyInstagramers`, {
                headers: {
                  Authorization: loginResultInfo.token,
                  instagramerId: String(instagramerIds[currntIndex]),
                },
              });
              if (acctRes.ok) {
                const acctJson = await acctRes.json();
                const acctList = acctJson?.value;
                if (Array.isArray(acctList) && acctList.length > currntIndex) {
                  instagramerData = acctList[currntIndex];
                }
              }
            } catch (e) {
              console.warn("[AUTH] Failed to fetch instagramer account info:", e);
            }
          }

          return normalizeUser({
            ...userRoll,
            ...instagramerData,
            id: loginResultInfo.id,
            instagramerIds,
            accessToken: loginResultInfo.token,
            currentIndex: currntIndex,
            socketAccessToken: loginResultInfo.socketAccessToken,
            expireTime: loginResultInfo.expireTime,
            sessionId: loginResultInfo.sessionId,
          });
        } catch (error: any) {
          throw new Error(error.message || "Google authentication failed");
        }
      },
    }),
    CredentialsProvider({
      name: "Cred",
      credentials: {
        preuserToken: { label: "PreUserToken" },
        verificationCode: { label: "Verification code" },
      },
      async authorize(credentials) {
        const myVerificationCode = credentials?.verificationCode ?? "";
        const Authorization = credentials?.preuserToken ?? "";
        const reqHeaders = await headers();
        const apiBase = getInternalApiBaseUrl(reqHeaders.get("host"));
        const clientIp = reqHeaders.get("cf-connecting-ip") || reqHeaders.get("x-real-ip") || "";
        const ipQuery = clientIp ? `&ip=${encodeURIComponent(clientIp)}` : "";
        const res = await fetch(`${apiBase}sso/UserLoginVerifyCode?verificationCode=${myVerificationCode}${ipQuery}`, {
          headers: {
            Authorization,
          },
        });

        if (res.status !== 200) {
          const errorMessage = await res.json();
          const err = errorMessage["info"];
          console.log("Google OAuth error:", err.responseType);
          throw new Error(err.responseType);
        }

        const loginResultInfo2 = await res.json();
        const loginResultInfo = loginResultInfo2["value"];
        const userRoll = loginResultInfo["role"];
        const instagramerIds: number[] = userRoll["instagramerIds"];
        const currntIndex = instagramerIds != null && instagramerIds.length > 0 ? 0 : -1;

        // Fetch full instagramer account info so session has packageExpireTime, permissions, etc.
        let instagramerData: any = {};
        if (currntIndex >= 0) {
          try {
            const acctRes = await fetch(`${apiBase}sso/GetMyInstagramers`, {
              headers: {
                Authorization: loginResultInfo.token,
                instagramerId: String(instagramerIds[currntIndex]),
              },
            });
            if (acctRes.ok) {
              const acctJson = await acctRes.json();
              const acctList = acctJson?.value;
              if (Array.isArray(acctList) && acctList.length > currntIndex) {
                instagramerData = acctList[currntIndex];
              }
            }
          } catch (e) {
            console.warn("[AUTH] Failed to fetch instagramer account info:", e);
          }
        }

        return normalizeUser({
          ...userRoll,
          ...instagramerData,
          id: loginResultInfo.id,
          instagramerIds,
          accessToken: loginResultInfo.token,
          currentIndex: currntIndex,
          socketAccessToken: loginResultInfo.socketAccessToken,
          expireTime: loginResultInfo.expireTime,
          sessionId: loginResultInfo.sessionId,
        });
      },
    }),
    CredentialsProvider({
      id: "direct-token",
      name: "DirectToken",
      credentials: {
        token: { label: "Token" },
        expireTime: { label: "ExpireTime" },
        socketAccessToken: { label: "SocketAccessToken" },
        currentIndex: { label: "CurrentIndex" },
        instagramerIds: { label: "instagramerIds" },
      },
      async authorize(credentials) {
        // اینجا چیزی که از RefreshToken API گرفتی رو مستقیم نرمالایز کن
        // (چون قبلاً توی page.tsx گرفتیش، فقط باید به اینجا پاسش بدی)
        if (!credentials?.token) throw new Error("Token is required");
        let instagramerIds: number[] = [];
        try {
          instagramerIds = JSON.parse(credentials.instagramerIds ?? "[]");
        } catch {
          instagramerIds = [];
        }
        return normalizeUser({
          accessToken: credentials.token,
          expireTime: Number(credentials.expireTime),
          socketAccessToken: credentials.socketAccessToken,
          currentIndex: Number(credentials.currentIndex),
          lastUpdate: 0,
          instagramerIds,
          // بقیه فیلدها (roles, username, ...) رو هم باید از یه fetch جدا بگیری
          // مثلاً همون GetMyInstagramers یا یه endpoint مشابه با همین token
        });
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (trigger === "update") {
        const incoming = session?.user ?? session ?? {};
        const updated = normalizeUser({ ...token, ...incoming });
        return updated;
      }
      return normalizeUser({ ...token, ...user });
    },
    async session({ session, token }) {
      session.user = normalizeUser(token);
      return session;
    },
  },
});

export const dynamic = "force-dynamic";
export { handler as GET, handler as POST };
