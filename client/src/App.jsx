import './App.css'
import { useState, useEffect, act } from 'react';

import { AddFields } from './components/AddFields';
import { HandleSkills } from './components/HandleSkills';
import { SolarSystem } from './components/SolarSystem';
import { SystemSwitcher } from './components/SystemSwitcher';
import { AddSystems } from './components/AddSystems'
import { Login } from './components/Login';
import { apiFetch } from "./utils/api.js";

import { DEMO_STORAGE_KEY, createInitialDemoData, loadDemoData, getDemoSuggestions, toSlug} from "./data/demoData.js";

function App() {
  
  const [fields,setFields] = useState([]);
  const [showAddField,setShowAddField] = useState(false);
  const [selectedField,setSelectedField] = useState(null);
  const [skillsVersion, setSkillsVersion] = useState(0);
  const [systems, setSystems] = useState([]);
  const [activeSystemId, setActiveSystemId] = useState(null);
  const [showAddSystem, setShowAddSystem] = useState(false);
  const [loadingSystems, setLoadingSystems] = useState(true);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [demoData, setDemoData] = useState(loadDemoData);
  const [demoSystemId, setDemoSystemId] = useState(() => loadDemoData().systems[0]?.id ?? null);
  const [showAuthModal, setShowAuthModal] = useState(false);


  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await apiFetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };
    checkAuth();
  }, []);

  const handleLogout = async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      setSystems([]);
      setFields([]);
      setSelectedField(null);
      setActiveSystemId(null);
      setShowAddField(false); 
      setShowAddSystem(false);
    }
  };



  const isDemo = !user && !authLoading;
  useEffect(() => {
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(demoData));
    } catch {
      // Ignoring storage quota errors
    }
  }, [demoData]);

  const visibleSystems = isDemo ? demoData.systems : systems;
  const visibleSystemId = isDemo ? demoSystemId : activeSystemId;
  const visibleSystem = visibleSystems.find((s) => s.id === visibleSystemId) || null;
  const visibleFields = isDemo ? demoData.fields.filter((f) => f.system_id === visibleSystemId) : fields;
  const selectedDemoSkills = isDemo && selectedField ? demoData.skills.filter((sk) => sk.field_id === selectedField.id) : [];

  // Guest CRUD handlers (mirror your Express responses)
  const makeId = (prefix) => typeof crypto !== "undefined" && crypto.randomUUID ? `${prefix}-${crypto.randomUUID()}` : `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const addDemoSystem = ({ name, goal }) => {
    const slug = toSlug(name);
    if (demoData.systems.some((s) => s.slug === slug)) {
      return { ok: false, error: "System already exists" };
    }
    const newSystem = {
      id: makeId("demo-sys"),
      name: name.trim(),
      slug,
      goal: goal?.trim() || null,
      created_at: new Date().toISOString(),
    };
    setDemoData((prev) => ({
      ...prev,
      systems: [...prev.systems, newSystem],
    }));
    setDemoSystemId(newSystem.id);
    setSelectedField(null);
    return { ok: true, data: newSystem };
  };

  const deleteDemoSystem = (systemId) => {
    const removedFieldIds = new Set(
      demoData.fields.filter((f) => f.system_id === systemId).map((f) => f.id)
    );
    const remainingSystems = demoData.systems.filter((s) => s.id !== systemId);

    setDemoData((prev) => ({
      systems: prev.systems.filter((s) => s.id !== systemId),
      fields: prev.fields.filter((f) => f.system_id !== systemId),
      skills: prev.skills.filter((sk) => !removedFieldIds.has(sk.field_id)),
    }));

    if (demoSystemId === systemId) setDemoSystemId(remainingSystems[0]?.id ?? null);
    setSelectedField(null);
  };

  const addDemoField = ({ name, color }) => {
    if (!visibleSystemId) return { ok: false, error: "Select a system first" };
    const slug = toSlug(name);
    const exists = demoData.fields.some((f) => f.system_id === visibleSystemId && f.slug === slug);

    if (exists) {
      return { ok: false, error: "That field already exists in this system" };
    }
    const newField = {
      id: makeId("demo-field"),
      system_id: visibleSystemId,
      name: name.trim(),
      slug,
      color: color || "#38bdf8",
      created_at: new Date().toISOString(),
    };
    setDemoData((prev) => ({ ...prev, fields: [...prev.fields, newField] }));
    return { ok: true, data: newField };
  };

  const deleteDemoField = (fieldId) => {
    setDemoData((prev) => ({
      ...prev,
      fields: prev.fields.filter((f) => f.id !== fieldId),
      skills: prev.skills.filter((sk) => sk.field_id !== fieldId),
    }));
    if (selectedField?.id === fieldId) setSelectedField(null);
  };

  const addDemoSkill = (fieldId, name) => {
    const slug = toSlug(name);
    const exists = demoData.skills.some(
      (sk) => sk.field_id === fieldId && sk.slug === slug
    );
    if (exists) {
      return { ok: false, error: "Skill already exists" };
    }
    const newSkill = {
      id: makeId("demo-sk"),
      field_id: fieldId,
      name: name.trim(),
      slug,
      practice_count: 0,
      last_practiced_at: null,
    };
    setDemoData((prev) => ({ ...prev, skills: [...prev.skills, newSkill] }));
    return { ok: true, data: newSkill };
  };

  const logDemoPractice = (skillId) => {
    const practicedAt = new Date().toISOString();
    setDemoData((prev) => ({
      ...prev,
      skills: prev.skills.map((sk) =>
        sk.id === skillId
          ? {
              ...sk,
              last_practiced_at: practicedAt,
              practice_count: (sk.practice_count || 0) + 1,
            }
          : sk
      ),
    }));
  };

  const resetDemo = () => {
    const fresh = createInitialDemoData();
    setDemoData(fresh);
    setDemoSystemId(fresh.systems[0]?.id ?? null);
    setSelectedField(null);
  };


  const handleSelectSystem = (id)=>{
    if (isDemo) setDemoSystemId(id);
    else setActiveSystemId(id);
    setSelectedField(null);
    setShowAddField(false);
    setShowAddSystem(false);
  }
  const handleCreatedSystem = (newSystem)=>{
    setSystems([...systems,newSystem]);
    setActiveSystemId(newSystem.id);
    setShowAddSystem(false);
  }
  const handleDeleteSystem = async (id)=>{
    if (isDemo) return deleteDemoSystem(id);
    try {
      const response = await apiFetch(`/api/systems/${id}`, {method: "DELETE"});
      const data = await response.json();
      if(response.ok){
        const remainingSystems = systems.filter((system)=> system.id!=id);
        setSystems(remainingSystems);

        if(id==activeSystemId){
          setActiveSystemId(remainingSystems[0]?.id || null);
          setSelectedField(null);
        }
      }
    } catch (error) {
      
    }
  }
  const refreshSkills = () => setSkillsVersion((v) => v + 1);

  useEffect(()=>{
    setLoadingSystems(false);
    if (!user) return;
    const loadPrevSystems = async ()=>{
      try {
        const res = await apiFetch("/api/systems");
        const data = await res.json();
        if (!res.ok) return;
        setSystems(data);

        if (data.length > 0) setActiveSystemId(data[0].id);
        
      } catch (error) {
        console.log(error);
      } finally {
        setLoadingSystems(false);
      }
    }

    loadPrevSystems()
  },[user])


  useEffect(()=>{
    if (!user || !activeSystemId) {
      setFields([]);
      return;
    }
    const loadFields = async ()=>{
      try {
        const response = await apiFetch(`/api/systems/${activeSystemId}/fields`);
        const data = await response.json();
        if (!response.ok) return;
        setFields(data)
      } catch (error) {
        console.log(error);
      }
    }
    loadFields();
  },[user, activeSystemId]);

  const handleAddField = (newField)=>{
    setFields([...fields,newField]);
    setShowAddField(false);
  }

  const handleDeletefield = async (id)=>{
    if (isDemo) return deleteDemoField(id);
    try {
      const result = await apiFetch(`/api/fields/${id}`,{method: "DELETE"});
      if(!result.ok) {
        console.log("Couldn't delete field")
      }else{
        alert("field deleted");
        setFields(fields.filter((field)=> field.id!==id));
        setSelectedField(null);
      }
    } catch (error) {
      console.log(error)
    }
  }
  const planetAccent = selectedField?.color || "#38bdf8";
  const activeSystem = systems.find((s) => s.id === activeSystemId) || null;
  
  if (authLoading) {
    return (
      <div className="h-screen w-screen bg-[#060913] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-slate-400">
        Loading universe...
      </div>
    );
  }

  
  return (
    <>
      <div className="fixed top-4 right-4 z-30">
        {user ? (
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-300 backdrop-blur-md">
            <span>{user.name}</span>
            <span className="text-white/20">|</span>
            <button type="button" onClick={handleLogout} className="text-slate-400 hover:text-rose-300 transition-colors cursor-pointer">
              Logout
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-300 backdrop-blur-md">
            <span className="text-amber-300/90">Demo · saved locally</span>
            <span className="text-white/20">|</span>
            <button type="button" onClick={resetDemo} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
              Reset
            </button>
            <span className="text-white/20">|</span>
            <button type="button" onClick={() => setShowAuthModal(true)} className="font-medium text-sky-400 hover:text-sky-300 transition-colors cursor-pointer">
              Sign In
            </button>
          </div>
        )}
      </div>


      {/* <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-300 backdrop-blur-md">
        <span>{user.name}</span>
        <span className="text-white/20">|</span>
        <button
          type="button"
          onClick={handleLogout}
          className="text-slate-400 hover:text-rose-300 transition-colors cursor-pointer"
        >
          Logout
        </button>
      </div> */}
      <SystemSwitcher systems={visibleSystems} activeSystem={visibleSystem} onSelectSystem={handleSelectSystem} onDeleteSystem={handleDeleteSystem} onOpenCreateModal={() => setShowAddSystem(true)}></SystemSwitcher>
      <SolarSystem 
        fields={visibleFields} 
        onPlanetClick={(planet)=>{setShowAddField(false);setSelectedField(planet);}} 
        onSunClick={()=>{setSelectedField(null); if (!visibleSystemId) setShowAddSystem(true); else setShowAddField(true);}}
        selectedField={selectedField}
        onBackgroundClick={() => setSelectedField(null)}
        skillsVersion={skillsVersion}
        activeSystem={visibleSystem}
        isDemo={isDemo}
        demoSkills={isDemo ? demoData.skills : []}
  >
          
      </SolarSystem>

      {showAddSystem && (
        <AddSystems
          onSystemCreated={handleCreatedSystem} onClose={() => setShowAddSystem(false)} isDemo={isDemo} onDemoAddSystem={addDemoSystem} visibleFields={visibleFields}
        />
      )}
      {
        showAddField && (
          <div onClick={() => setShowAddField(false)}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs flex items-center justify-center"
          >
            <div onClick={(e) => e.stopPropagation()}
              className="relative bg-transparent border border-white/15 rounded-2xl p-6 w-full max-w-md text-white shadow-2xl"
            >
              <button onClick={() => setShowAddField(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
              <h2 className="text-lg font-semibold mb-4">Create New Field</h2>

              <AddFields addField={handleAddField} systemId={visibleSystemId} isDemo={isDemo} onDemoAddField={addDemoField} onClose={() => setShowAddField(false)}/>
            </div>
          </div>
        )
      }

      {selectedField && (
      <aside
        className="fixed top-3 right-3 bottom-3 left-3 sm:left-auto sm:w-[370px] z-40 flex flex-col overflow-hidden rounded-3xl bg-[#090d1a]/82 backdrop-blur-2xl border border-white/[0.09] text-slate-100 shadow-[0_24px_80px_rgba(0,0,0,0.8)]"
      >
        {/* glow tinted to the clicked planet's color */}
        <div
          className="pointer-events-none absolute -top-20 -right-12 h-56 w-56 rounded-full blur-3xl opacity-40"
          style={{
            background: `radial-gradient(circle, ${planetAccent}, transparent 70%)`,
          }}
        />
        {/* highlight along the top  */}
        <div
          className="h-px w-full shrink-0"
          style={{
            background: `linear-gradient(90deg, transparent, ${planetAccent}, transparent)`,
          }}
        />

        {/* Header */}
        <div className="relative shrink-0 flex items-center justify-between gap-3 px-6 pt-5 pb-4 border-b border-white/[0.07]">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className="w-9 h-9 rounded-full shrink-0 ring-1 ring-white/20"
              style={{
                background: `radial-gradient(circle at 30% 30%, #ffffff88, ${planetAccent} 55%, #000000cc 100%)`,
                boxShadow: `0 0 18px color-mix(in srgb, ${planetAccent} 55%, transparent)`,
              }}
            />
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-slate-400">
                Orbital Sector
              </p>
              <h2 className="text-xl font-semibold tracking-tight text-white truncate">
                {selectedField.name}
              </h2>
            </div>
          </div>

          <button
            onClick={() => setSelectedField(null)}
            aria-label="Close panel"
            className="w-8 h-8 shrink-0 flex items-center justify-center rounded-full bg-white/[0.05] text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="relative flex-1 min-h-0 overflow-y-auto px-6 py-5">
          <HandleSkills fieldId={selectedField.id} accent={planetAccent} onSkillsChange={refreshSkills} 
            isDemo={isDemo} demoSkills={selectedDemoSkills} demoSuggestions={isDemo ? getDemoSuggestions(selectedField.slug, selectedDemoSkills) : []}
            onDemoAddSkill={(skillName) => addDemoSkill(selectedField.id, skillName)}
            onDemoLogPractice={logDemoPractice}/>
        </div>

        
        <div className="relative shrink-0 px-6 py-4 border-t border-white/[0.07] bg-black/25">
          <button
            onClick={() => handleDeletefield(selectedField.id)}
            className="w-full py-2.5 px-4 rounded-xl text-sm font-medium text-rose-300/90 bg-rose-500/[0.08] hover:bg-rose-500/20 border border-rose-400/20 hover:border-rose-400/40 transition-all cursor-pointer"
          >
            Delete {selectedField.name}
          </button>
        </div>
      </aside>
    )}

    {showAuthModal && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
        onClick={() => setShowAuthModal(false)}
      >
        <div
          className="relative w-full max-w-md"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setShowAuthModal(false)}
            aria-label="Close sign in"
            className="absolute top-4 right-4 z-20 w-8 h-8 flex items-center justify-center rounded-full bg-white/[0.06] text-slate-400 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            ✕
          </button>
          <Login
            onAuthSuccess={(loggedInUser) => {
              setUser(loggedInUser);
              setShowAuthModal(false);
              setSelectedField(null);
              setShowAddField(false);
              setShowAddSystem(false);
            }}
          />
        </div>
      </div>
    )}
    </>
  )
}

export default App
