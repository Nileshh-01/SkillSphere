import { useState, useEffect } from "react";
import { DORMANCY_DAYS, getSkillStatus } from "../utils/dormancy.js";

export const HandleSkills = ({ fieldId, accent = "#38bdf8", onSkillsChange, isDemo, demoSkills, demoSuggestions, onDemoAddSkill, onDemoLogPractice }) => {
  const [skills, setSkills] = useState([]);
  const [name, setName] = useState("");
  const [loggingId, setLoggingId] = useState(null);
  
  const [suggestions, setSuggestions] = useState([])
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [addingSuggestion, setAddingSuggestion] = useState(null);
  const [aiError, setAiError] = useState("");

  const visibleSkills = isDemo ? demoSkills : skills

  useEffect(() => {
    setSuggestions([]);
    setAiError("");
    if (isDemo) return;

    const fetchSkills = async () => {
      try {
        const response = await fetch(`http://localhost:4000/api/fields/${fieldId}/skills`);
        if (!response.ok) return;
        const data = await response.json();
        setSkills(data);
      } catch (error) {
        console.log("Error fetching skills", error);
      }
    };
    fetchSkills();
    setSuggestions([]);
  }, [fieldId, isDemo]);

  const addSkill = async (e) => {
    e.preventDefault();
    const trimmed = name.trim(); 
    if (!trimmed) return;

    if (isDemo) {
      const res = onDemoAddSkill?.(trimmed);
      if (res?.ok) {
        setName("");
        setAiError("");
      } else if (res?.error) {
        setAiError(res.error);
      }
      return;
    }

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
    if (isDemo) {
      onDemoLogPractice?.(skillId);
      return;
    }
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

  const fetchSuggestions = async()=>{
    setAiError("");

    if (isDemo) {
      if (demoSuggestions.length === 0) {
        setAiError("All sample suggestions added. Sign in for live Gemini roadmaps.");
        return;
      }
      setSuggestions(demoSuggestions);
      return;
    }

    setLoadingSuggestions(true);

    try {
      console.log("fetching...")
      const response = await fetch(`http://localhost:4000/api/fields/${fieldId}/suggestions`,
        {method: "POST",
          headers: {"Content-Type": "applications/json"},
          body: JSON.stringify({})
        });
      const data = await response.json();
      setSuggestions(data.suggestions || []);
      console.log(data);
    } catch (error) {
      console.log(error);
      setAiError(error.message);
    }finally{
      setLoadingSuggestions(false)
    }
  }


  const acceptSuggestion = async (suggestion) => {
    if (isDemo) {
      const res = onDemoAddSkill?.(suggestion.name);
      if (res?.ok) {
        setSuggestions((prev) =>
          prev.filter((item) => item.name !== suggestion.name)
        );
      }
      return;
    }
    setAddingSuggestion(suggestion.name);
    try {
      const response = await fetch(
        `http://localhost:4000/api/fields/${fieldId}/skills`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: suggestion.name }),
        }
      );
      const data = await response.json();

      if (response.ok) {
        setSkills((prev) => [
          ...prev,
          { ...data, last_practiced_at: null, practice_count: 0 },
        ]);
        setSuggestions((prev) =>
          prev.filter((item) => item.name !== suggestion.name)
        );
        onSkillsChange?.();
      }
    } catch (error) {
      console.log("Error adding suggested skill", error);
    } finally {
      setAddingSuggestion(null);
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
            Skills
          </h3>
          {/* <button onClick={fetchSuggestions} className="rounded-2xl p-2 cursor-pointer" style={{backgroundColor: accent}}>
            Skills suggestion
          </button> */}
          
          <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.06] text-slate-300 border border-white/[0.08]">
            {visibleSkills.length}
          </span>
        </div>
        
        <button type="button" onClick={fetchSuggestions} disabled={loadingSuggestions} className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-950 transition-all hover:brightness-110 active:scale-95 cursor-pointer disabled:opacity-50"
          style={{
            backgroundColor: accent,
            boxShadow: `0 0 14px color-mix(in srgb, ${accent} 30%, transparent)`,
          }}
        >
          {loadingSuggestions ? "Thinking..." : "✦ Suggest Next"}
        </button>

        {aiError && (
          <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            {aiError}
          </p>
        )}

        {!loadingSuggestions && suggestions.length > 0 && (
          <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400">
                Recommended Next
              </p>
              <button
                type="button"
                onClick={() => setSuggestions([])}
                className="text-[11px] text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                Clear
              </button>
            </div>

            <div className="space-y-2">
              {suggestions.map((suggestion) => (
                <div
                  key={suggestion.name}
                  className="rounded-xl border border-white/[0.08] bg-[#090d1a]/70 p-3 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium text-white">
                          {suggestion.name}
                        </span>
                        <span className="rounded-full border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[10px] uppercase tracking-wider text-slate-300">
                          {suggestion.tier}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                        {suggestion.reason}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={addingSuggestion === suggestion.name}
                      onClick={() => acceptSuggestion(suggestion)}
                      className="shrink-0 px-2.5 py-1 rounded-lg text-xs font-medium border border-white/15 bg-white/[0.06] hover:bg-white/15 text-slate-100 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {addingSuggestion === suggestion.name ? "..." : "+ Add"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}


        {visibleSkills.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-8 text-center">
            <p className="text-sm text-slate-400">No moons in orbit yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Add your first skill above to launch one.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
          {visibleSkills.map((skill) => {
            const status = getSkillStatus(skill.last_practiced_at);
            const isActive = status.state === "active";
            const isDormant = status.isDormant;


            const energyPercent = status.daysAgo === null ? 0 : Math.max(0, Math.min(100, ((DORMANCY_DAYS - status.daysAgo) / DORMANCY_DAYS) * 100));

            return (
              <li
                key={skill.id}
                className={`relative overflow-hidden rounded-xl border px-3.5 py-3 transition-all ${
                  isDormant
                    ? "border-dashed border-amber-400/35 bg-amber-500/[0.06] hover:bg-amber-500/[0.1]"
                    : isActive
                      ? "border-white/10 bg-white/[0.04] hover:bg-white/[0.07] hover:border-white/20"
                      : "border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05]"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Status indicator: glowing orb vs amber warning ring vs hollow dot */}
                    {isDormant ? (
                      <span className="relative flex h-2.5 w-2.5 shrink-0">
                        <span className="absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-50 animate-ping" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-amber-400 bg-amber-950" />
                      </span>
                    ) : isActive ? (
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: accent,
                          boxShadow: `0 0 10px ${accent}`,
                        }}
                      />
                    ) : (
                      <span className="w-2.5 h-2.5 rounded-full shrink-0 border border-slate-500 bg-transparent" />
                    )}

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p
                          className={`text-sm font-medium truncate ${
                            isDormant ? "text-amber-100/90" : "text-slate-100"
                          }`}
                        >
                          {skill.name}
                        </p>

                        {isDormant && (
                          <span className="shrink-0 rounded-full bg-amber-400/15 border border-amber-400/35 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-amber-300">
                            Dormant
                          </span>
                        )}
                      </div>

                      <p
                        className={`mt-0.5 text-[11px] ${
                          isDormant ? "text-amber-300/75" : "text-slate-400"
                        }`}
                      >
                        {status.label}
                        {skill.practice_count > 0 && ` · ${skill.practice_count}x`}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={loggingId === skill.id}
                    onClick={() => logPractice(skill.id)}
                    className={`shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer disabled:opacity-50 ${
                      isDormant
                        ? "bg-amber-400/15 hover:bg-amber-400/25 border-amber-400/40 text-amber-200"
                        : "bg-white/[0.06] hover:bg-white/15 border-white/10 text-slate-200"
                    }`}
                  >
                    {loggingId === skill.id
                      ? "..."
                      : isDormant
                        ? "Revive"
                        : "+ Practice"}
                  </button>
                </div>

                {/* 30-day bar at the bottom */}
                <div className="mt-2.5 h-1 w-full rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: isDormant ? "100%" : `${energyPercent}%`,
                      backgroundColor: isDormant ? "rgba(251, 191, 36, 0.25)" : accent,
                      boxShadow: isActive ? `0 0 8px ${accent}` : "none",
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
        )}
      </div>
    </div>
  );
};