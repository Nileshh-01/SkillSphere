import { apiFetch } from "../utils/api.js";

export const AddSystems = ({ onSystemCreated, onClose, isDemo = false, onDemoAddSystem }) => {
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Give your solar system a name.");
      return;
    }

    if (isDemo) {
      const res = onDemoAddSystem?.({ name: name.trim(), goal: goal.trim() || null });
      if (!res?.ok) return setError(res?.error || "Could not create solar system.");
      onClose?.();
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("http://localhost:4000/api/systems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          goal: goal.trim() || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Could not create solar system.");
        return;
      }

      onSystemCreated(data);
    } catch (err) {
      console.log("Error creating system:", err);
      setError("Could not reach the server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
    >
      
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-3xl bg-[#090d1a]/92 backdrop-blur-2xl border border-white/[0.1] text-slate-100 shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
      >
        {/* Top accent line */}
        <div
          className="h-px w-full"
          style={{
            background:
              "linear-gradient(90deg, transparent, #38bdf8, transparent)",
          }}
        />

        <div className="p-6">
          <div className="flex items-start justify-between gap-3 mb-5">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-slate-400">
                New Universe
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-white">
                Create Solar System
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="w-8 h-8 flex items-center justify-center rounded-full bg-white/[0.05] text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="system-name"
                className="block text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400"
              >
                System Name
              </label>
              <input
                id="system-name"
                type="text"
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Coding, Digital Art, Music..."
                className="w-full rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/50 focus:bg-white/[0.07] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="system-goal"
                className="block text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400"
              >
                Goal <span className="text-slate-500 normal-case tracking-normal">(optional)</span>
              </label>
              <input
                id="system-goal"
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="e.g. Become a full-stack web developer"
                className="w-full rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/50 focus:bg-white/[0.07] transition-colors"
              />
              <p className="text-[11px] text-slate-500">
                Used to guide future AI skill suggestions for this system.
              </p>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-300 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-950 bg-sky-400 hover:brightness-110 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                style={{
                  boxShadow: "0 0 18px rgba(56, 189, 248, 0.35)",
                }}
              >
                {submitting ? "Creating..." : "Launch System"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};