import { useSession } from "@/store/session";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body: Record<string, unknown> | null,
  ) {
    super(message);
  }
}

/** True when the request never reached the server (offline, DNS, etc.). */
export const isNetworkError = (e: unknown) => !(e instanceof ApiError);

export async function api<T>(
  path: string,
  opts: { method?: string; body?: unknown; keepalive?: boolean } = {},
): Promise<T> {
  const token = useSession.getState().token;
  const res = await fetch(`/api/${path}`, {
    method: opts.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    keepalive: opts.keepalive,
  });
  let data: Record<string, unknown> | null = null;
  try {
    data = await res.json();
  } catch {
    /* empty or non-JSON body */
  }
  if (!res.ok) {
    if (res.status === 401 && token && !path.startsWith("login")) useSession.getState().expire();
    throw new ApiError(res.status, (data?.error as string) ?? `Request failed (${res.status})`, data);
  }
  return data as T;
}
