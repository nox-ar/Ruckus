// Standalone API client for «انت يوتيوبر» on our own server.
// Each browser gets a stable anonymous device id so every player keeps
// their own save slot; accounts can replace this id later.

function deviceId(): string {
  const KEY = "youtuber-device-id";
  let id = localStorage.getItem(KEY);
  if (!id) {
    id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `d-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem(KEY, id);
  }
  return id;
}

async function call<T>(action: string, args: unknown): Promise<T> {
  const res = await fetch("api/actions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-device-id": deviceId(),
    },
    body: JSON.stringify({ action, args }),
  });
  if (!res.ok) throw new Error(`api ${action} failed: ${res.status}`);
  return (await res.json()) as T;
}

export const api = {
  loadGame: (_args: Record<string, never>) =>
    call<{ state: string | null }>("loadGame", {}),
  saveGame: (args: { state: string }) =>
    call<{ ok: boolean }>("saveGame", args),
  resetGame: (_args: Record<string, never>) =>
    call<{ ok: boolean }>("resetGame", {}),
};
