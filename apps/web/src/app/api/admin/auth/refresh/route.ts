import { NextResponse } from "next/server";
import {
  clearRefreshTokenCookie,
  decodeJwtExpiryMs,
  forwardBackendAuthRequest,
  readRefreshTokenCookie,
  setRefreshTokenCookie,
  verifySameOriginRequest,
  withNoStoreHeaders,
  type BackendAuthPayload,
} from "@/lib/server/admin-bff-auth";

export async function POST(request: Request) {
  const originError = verifySameOriginRequest(request);
  if (originError) return originError;

  const refreshToken = await readRefreshTokenCookie();
  if (!refreshToken) {
    const res = NextResponse.json(
      { success: false, message: "Aktif yenileme oturumu bulunamadı." },
      { status: 401 },
    );
    clearRefreshTokenCookie(res);
    return withNoStoreHeaders(res);
  }

  const result = await forwardBackendAuthRequest<BackendAuthPayload>(
    "/auth/refresh",
    {
      method: "POST",
      body: { refreshToken },
    },
  );

  if (!result.ok || !result.data?.accessToken || !result.data?.user?.id) {
    const res = NextResponse.json(
      {
        success: false,
        message: result.message ?? "Oturum yenilenemedi.",
      },
      { status: result.status === 503 ? 503 : 401 },
    );
    if (result.status !== 503) {
      clearRefreshTokenCookie(res);
    }
    return res;
  }

  const response = NextResponse.json({
    success: true,
    data: {
      user: result.data.user,
      accessToken: result.data.accessToken,
      expiresAt: decodeJwtExpiryMs(result.data.accessToken),
    },
  });

  if (result.data.refreshToken) {
    setRefreshTokenCookie(response, result.data.refreshToken);
  }

  return withNoStoreHeaders(response);
}
