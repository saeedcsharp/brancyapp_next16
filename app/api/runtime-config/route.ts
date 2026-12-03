import { NextResponse } from "next/server";
import { getAppDomain } from "brancy/helper/apiBaseUrl";

export const dynamic = "force-dynamic";

export function GET() {
  const config = {
    appDomain: getAppDomain(),
  };

  const payload = JSON.stringify(config).replace(/</g, "\\u003c");

  return new NextResponse(`window.__APP_CONFIG__=${payload};`, {
    status: 200,
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    },
  });
}
