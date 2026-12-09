import { supabase } from "@/lib/supabase";

export type LicenseSession = {
  token: string;
  expiresAt: string;
  license: { id: string; plan: string; expiresAt: string | null; active: boolean; editorType: EditorType };
};

export type EditorType = "single" | "page";

export type LicenseStatus = {
  license: LicenseSession["license"];
  token?: string;
  expiresAt?: string;
};

const SESSION_KEYS: Record<EditorType, string> = {
  single: "editflow-license-session",
  page: "editflow-page-editor-license-session",
};
const PREFERRED_EDITOR_KEY = "editflow-preferred-editor";

export function getPreferredEditor(): EditorType {
  try {
    const saved = localStorage.getItem(PREFERRED_EDITOR_KEY);
    if (saved === "single" || saved === "page") return saved;
    if (loadSession("page") && !loadSession("single")) return "page";
  } catch {}
  return "single";
}

export function rememberEditor(editorType: EditorType) {
  try { localStorage.setItem(PREFERRED_EDITOR_KEY, editorType); } catch {}
}

export class LicenseServiceError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = "LicenseServiceError";
  }
}

function clientError(message: string, status?: number) { return new LicenseServiceError(message, status); }

async function call<T>(name: string, body?: Record<string, unknown>, method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" = "POST", token?: string): Promise<T> {
  if (!supabase) throw clientError("License service is not configured.");
  const { data, error } = await supabase.functions.invoke(name, {
    method,
    body,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (error) {
    let serverMessage: string | undefined;
    const response = (error as { context?: Response }).context;
    if (response) {
      try {
        const result = (await response.clone().json()) as { error?: string };
        serverMessage = result.error;
      } catch {}
    }
    throw clientError(serverMessage ?? data?.error ?? error.message, response?.status);
  }
  if (data?.error) throw clientError(data.error);
  return data as T;
}

export function loadSession(editorType: EditorType = "single"): LicenseSession | null {
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_KEYS[editorType]) ?? "null") as LicenseSession | null;
    if (!saved || (saved.license.editorType ?? "single") !== editorType) return null;
    return { ...saved, license: { ...saved.license, editorType } };
  } catch { return null; }
}

export function saveSession(session: LicenseSession, editorType: EditorType = session.license.editorType) {
  localStorage.setItem(SESSION_KEYS[editorType], JSON.stringify({ ...session, license: { ...session.license, editorType } }));
}
export function clearSession(editorType: EditorType = "single") { localStorage.removeItem(SESSION_KEYS[editorType]); }

export async function activateLicense(accessCode: string, deviceId: string, appVersion: string, editorType: EditorType = "single") {
  const result = await call<LicenseSession>("activate-license", { accessCode, deviceId, appVersion, editorType });
  const returnedType = result.license?.editorType ?? "single";
  if (returnedType !== editorType) throw clientError(`This access code is for the ${returnedType === "page" ? "Page" : "Single"} editor.`, 403);
  const session = { ...result, license: { ...result.license, editorType } };
  saveSession(session, editorType);
  rememberEditor(editorType);
  return session;
}

export async function getLicenseStatus(token: string, editorType?: EditorType) {
  const status = await call<LicenseStatus>("license-status", undefined, "GET", token);
  if (editorType && status.license.editorType !== editorType) {
    throw clientError(`This session is not for the ${editorType === "page" ? "Page" : "Single"} editor.`, 403);
  }
  return status;
}

export function isLicenseDenied(error: unknown) {
  return error instanceof LicenseServiceError && [401, 403, 404].includes(error.status ?? 0);
}

export async function refreshLicense(accessCode: string, deviceId: string, appVersion: string, editorType: EditorType = "single") {
  const result = await call<LicenseSession>("refresh-license", { accessCode, deviceId, appVersion, editorType });
  const returnedType = result.license?.editorType ?? "single";
  if (returnedType !== editorType) throw clientError(`This access code is for the ${returnedType === "page" ? "Page" : "Single"} editor.`, 403);
  const session = { ...result, license: { ...result.license, editorType } };
  saveSession(session, editorType);
  return session;
}

export function createDeviceId() {
  const existing = localStorage.getItem("editflow-device-id");
  if (existing) return existing;
  const id = crypto.randomUUID();
  localStorage.setItem("editflow-device-id", id);
  return id;
}
