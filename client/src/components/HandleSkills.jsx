import { useState, useEffect } from "react";

export const HandleSkills = ({ fieldId, accent = "#38bdf8" })=>{
    const [skills, setSkills] = useState([]);
    const [name, setName] = useState("");

    useEffect(()=>{
        const fetchSkills = async()=>{
            try {
                const response = await fetch(`http://localhost:4000/api/fields/${fieldId}/skills`);
                const data = await response.json();
                if(response.ok) setSkills(data);
            } catch (error) {
                console.log("Error fetching skills", error);
            }
        }
        fetchSkills();
    },[fieldId])

    const addSkill = async (e)=>{
        e.preventDefault();

        try {
            const response = await fetch(`http://localhost:4000/api/fields/${fieldId}/skills`,{
                method: "POST",
                headers: {"Content-type": "application/json"},
                body: JSON.stringify({name: name})
            })

            const data = await response.json();
            if(response.ok){
                setName("")
                setSkills([...skills,data])
            }else{
                console.log("Error adding skill",data.error)
            }
        } catch (error) {
            console.log("Error sending request to backend", error);
        }
    }
    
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
          onChange={(e) => setSkills(e.target.value)}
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

    {/*divider */}
    <div className="h-px bg-white/[0.07]" />

    {/* skills List */}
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
          {skills.map((skill) => (
            <li
              key={skill.id}
              className="group flex items-center justify-between gap-3 rounded-xl bg-white/[0.035] hover:bg-white/[0.07] border border-white/[0.07] hover:border-white/15 px-3.5 py-2.5 transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* glowing moon */}
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: accent,
                    boxShadow: `0 0 8px ${accent}`,
                  }}
                />
                <span className="text-sm font-medium text-slate-100 truncate">
                  {skill.name}
                </span>
              </div>

              <span className="text-[10px] uppercase tracking-wider text-slate-500 group-hover:text-slate-300 transition-colors">
                Active
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  </div>
);
}