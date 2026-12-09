import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { PageEditorAccess } from "@/lib/page-editor";
import { activateLicense, createDeviceId, getPreferredEditor, loadSession } from "@/services/license";

export const Route = createFileRoute("/activate")({ component: ActivatePage });

const PRIMARY_PINK = "#eb22d4";

function ActivatePage() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [state, setState] = useState<"checking" | "ready">("checking");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (getPreferredEditor() === "page" || loadSession("single")) {
      // Let the home route validate the saved session for the selected editor.
      void navigate({ to: "/", replace: true });
      return;
    }
    setState("ready");
  }, [navigate]);

  async function submitSingle(event: FormEvent) {
    event.preventDefault();
    if (busy) return;

    setBusy(true);
    setMessage("");
    try {
      await activateLicense(code, createDeviceId(), import.meta.env.VITE_APP_VERSION ?? "web", "single");
      await navigate({ to: "/", replace: true });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Activation failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-zinc-950 p-6 text-white">
      <div className="w-full max-w-3xl">
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <section className="rounded-2xl border border-white/10 bg-zinc-900 p-7 shadow-2xl">
            <p className="text-xs font-semibold uppercase tracking-[.2em]" style={{ color: PRIMARY_PINK }}>EditFlow</p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[.16em] text-zinc-400">Single editor</p>
            <h1 className="mt-2 text-2xl font-semibold">Enter Access Code</h1>
            {state === "checking" ? (
              <p className="mt-3 text-zinc-400">Checking your license…</p>
            ) : (
              <form className="mt-6 space-y-4" onSubmit={submitSingle}>
                <label className="block">
                  <span className="sr-only">Single editor access code</span>
                  <input
                    value={code}
                    onChange={(event) => setCode(event.target.value.toUpperCase())}
                    placeholder="A8KD-4F9Q-LX7P"
                    required
                    maxLength={14}
                    autoComplete="off"
                    autoFocus
                    className="w-full rounded-lg border border-white/15 bg-black px-3 py-3 font-mono tracking-wider outline-none focus:border-[#eb22d4]"
                    style={{ caretColor: PRIMARY_PINK }}
                  />
                </label>
                {message && <p role="alert" className="text-sm text-red-400">{message}</p>}
                <button
                  disabled={busy}
                  className="w-full rounded-lg px-4 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                  style={{ backgroundColor: PRIMARY_PINK }}
                >
                  {busy ? "Activating…" : "Open Single editor"}
                </button>
              </form>
            )}
          </section>
          <PageEditorAccess
            onExit={() => void navigate({ to: "/", replace: true })}
            onAccess={() => void navigate({ to: "/", replace: true })}
            openOnMount={false}
          />
        </div>
      </div>
    </main>
  );
}
