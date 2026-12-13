const defaultApiUrl = "http://localhost:4000/api/v1";

export const webEnv = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? defaultApiUrl,
} as const;
