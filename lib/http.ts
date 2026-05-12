export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function mergeHeaders(init?: RequestInit): HeadersInit {
  const h = new Headers(init?.headers);
  if (init?.body && typeof init.body === "string" && !h.has("Content-Type")) {
    h.set("Content-Type", "application/json");
  }
  return h;
}

export async function apiJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    credentials: "include",
    ...init,
    headers: mergeHeaders(init),
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { error: text || "Invalid response" };
  }
  if (!res.ok) {
    const errObj = data as { error?: string };
    const msg =
      typeof errObj?.error === "string"
        ? errObj.error
        : `Request failed (${res.status})`;
    throw new ApiError(msg, res.status, data);
  }
  return data as T;
}
