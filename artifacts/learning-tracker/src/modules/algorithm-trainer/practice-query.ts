import type { PracticeRecord } from "../../../../../modules/algorithm-trainer/model";
export const previewStorageKey = "design-preview-practicum-v1";
function previewRecords(): PracticeRecord[] {
  try {
    return JSON.parse(sessionStorage.getItem(previewStorageKey) ?? "[]");
  } catch {
    return [];
  }
}
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/algorithm-trainer${path}`, {
    ...init,
    headers: { "Content-Type": "application/json" },
  });
  if (response.status === 401)
    window.dispatchEvent(new Event("auth:unauthorized"));
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(
      body?.error ??
        "Progress is unavailable. Keep your draft, export it and retry.",
    );
  }
  return response.json();
}

export function practiceOptions(preview: boolean) {
  return {
    queryKey: ["algorithm-trainer", preview],
    queryFn: ({ signal }: { signal: AbortSignal }) =>
      preview
        ? Promise.resolve(previewRecords())
        : request<PracticeRecord[]>("", { signal }),
    retry: false,
  };
}
