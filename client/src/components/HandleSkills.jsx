import { useState, useEffect } from "react";
import { getSkillStatus } from "../utils/dormancy";

export const HandleSkills = ({ fieldId, accent = "#38bdf8", onSkillsChange }) => {
  const [skills, setSkills] = useState([]);
  const [name, setName] = useState("");
  const [loggingId, setLoggingId] = useState(null);

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const response = await fetch(
          `http://localhost:4000/api/fields/${fieldId}/skills`
        );
        const data = await response.json();
        if (response.ok) setSkills(data);
      } catch (error) {
        console.log("Error fetching skills", error);
      }
    };
    fetchSkills();
  }, [fieldId]);

  const addSkill = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      const response = await fetch(
        `http://localhost:4000/api/fields/${fieldId}/skills`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name.trim() }),
        }
      );

      const data = await response.json();
      if (response.ok) {
        setName("");
        setSkills((prev) => [
          ...prev,
          { ...data, last_practiced_at: null, practice_count: 0 },
        ]);
        onSkillsChange?.();
      }
    } catch (error) {
      console.log("Error sending request to backend", error);
    }
  };

  const logPractice = async (skillId) => {
    setLoggingId(skillId);
    try {
      const response = await fetch(
        `http://localhost:4000/api/skills/${skillId}/activities`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        }
      );
      const activity = await response.json();

      if (response.ok) {
        setSkills((prev) =>
          prev.map((skill) =>
            skill.id === skillId
              ? {
                  ...skill,
                  last_practiced_at: activity.practiced_at,
                  practice_count: (skill.practice_count || 0) + 1,
                }
              : skill
          )
        );
        onSkillsChange?.();
      }
    } catch (error) {
      console.log("Error logging practice", error);
    } finally {
      setLoggingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={addSkill} className="space-y-2.5">
        <label className="block text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
          Add Skill
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. TypeScript, Tailwind..."
            className="flex-1 min-w-0 rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-white/30 focus:bg-white/[0.07] transition-colors"
          />
          <button
            type="submit"
            className="shrink-0 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-950 transition-all hover:brightness-110 active:scale-95 cursor-pointer"
            style={{
              backgroundColor: accent,
              boxShadow: `0 0 18px color-mix(in srgb, ${accent} 35%, transparent)`,
            }}
          >
            Add
          </button>
        </div>
      </form>

      <div className="h-px bg-white/[0.07]" />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
            Orbiting Skills
          </h3>
          <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.06] text-slate-300 border border-white/[0.08]">
            {skills.length}
          </span>
        </div>

        {skills.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center">
            <p className="text-sm text-slate-400">No moons in orbit yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Add your first skill above to launch one.
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {skills.map((skill) => {
              const status = getSkillStatus(skill.last_practiced_at);
              const dotColor =
                status.state === "active"
                  ? accent
                  : status.state === "dormant"
                    ? "#64748b"
                    : "#94a3b8";

              return (
                <li
                  key={skill.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-all ${
                    status.isDormant
                      ? "bg-white/[0.015] border-white/[0.05] opacity-70 hover:opacity-100"
                      : "bg-white/[0.035] hover:bg-white/[0.07] border-white/[0.07] hover:border-white/15"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: dotColor,
                        boxShadow:
                          status.state === "active"
                            ? `0 0 8px ${accent}`
                            : "none",
                      }}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-100 truncate">
                        {skill.name}
                      </p>
                      <p
                        className={`text-[11px] ${
                          status.isDormant
                            ? "text-amber-300/80"
                            : "text-slate-400"
                        }`}
                      >
                        {status.isDormant
                          ? `Dormant · ${status.label}`
                          : status.label}
                        {skill.practice_count > 0 &&
                          ` · ${skill.practice_count}x`}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={loggingId === skill.id}
                    onClick={() => logPractice(skill.id)}
                    className="shrink-0 px-2.5 py-1 rounded-lg text-xs font-medium bg-white/[0.06] hover:bg-white/15 border border-white/10 text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {loggingId === skill.id ? "..." : "+ Practice"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};