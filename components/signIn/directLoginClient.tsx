"use client";
import { signOut, signIn } from "next-auth/react";
import { useEffect, useRef } from "react";
import { clearClientAuthState } from "brancy/helper/clientSignOut";
import Loading from "../notOk/loading";
import { IRefreshToken } from "brancy/models/interfaces";
type DirectLogin = {
  res: IRefreshToken;
  redirectUrl: string;
  instagramerId: number;
};
export default function DirectLoginClient({ res, redirectUrl, instagramerId }: DirectLogin) {
  const hasRun = useRef(false);
  const currentIndex = res.role.instagramerIds.indexOf(instagramerId);
  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    (async () => {
      await clearClientAuthState();
      await signOut({ redirect: false });
      const result = await signIn("direct-token", {
        token: res.token,
        expireTime: res.expireTime,
        socketAccessToken: res.socketAccessToken,
        currentIndex: currentIndex,
        instagramerIds: JSON.stringify(res.role.instagramerIds),
        redirect: false,
      });
      if (result?.ok) {
        window.location.replace(redirectUrl || "/");
      } else {
        console.error("Direct login failed:", result?.error);
        window.location.replace("/");
      }
    })();
  }, []);

  return <Loading />;
}
