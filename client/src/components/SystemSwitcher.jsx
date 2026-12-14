import { useState } from "react";

export const SystemSwitcher = ({systems = [], activeSystem, onSelectSystem, onDeleteSystem, onOpenCreateModal}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (id) => {
    onSelectSystem(id);
    setIsOpen(false);
  };

  const handleDelete = (e, system) => {
    e.stopPropagation();
    const confirmed = window.confirm(
      `Delete "${system.name}"? This will also delete all its planets, skills, and practice logs.`
    );
    if (confirmed) {
      onDeleteSystem(system.id);
    }
  };

  const handleCreateClick = () => {
    setIsOpen(false);
    onOpenCreateModal();
  };

  return (
    <>
      {/* Clicking outside backdrop when dropdown is open */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div className="fixed top-4 left-4 z-30">
        {/* dropdown */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#090d1a]/82 backdrop-blur-2xl border border-white/[0.1] hover:border-white/20 text-slate-100 shadow-[0_12px_40px_rgba(0,0,0,0.65)] transition-all cursor-pointer min-w-[210px] max-w-[270px]"
        >
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0 bg-sky-400"
            style={{ boxShadow: "0 0 10px rgba(56, 189, 248, 0.8)" }}
          />

          <div className="flex-1 min-w-0 text-left">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400 leading-none">
              {/* Solar System */}
            </p>
            <p className="mt-1 text-sm font-semibold text-white truncate leading-tight">
              {activeSystem ? activeSystem.name : "No System Yet"}
            </p>
            {activeSystem?.goal && (
              <p className="mt-0.5 text-[11px] text-slate-400 truncate leading-tight">
                {activeSystem.goal}
              </p>
            )}
          </div>
        
        {/* dropdown icon */}
          <svg
            className={`w-4 h-4 shrink-0 text-slate-400 transition-transform duration-400 ${
              isOpen ? "rotate-180 text-white" : ""
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <div className="mt-2 w-[270px] overflow-hidden rounded-2xl bg-[#090d1a]/92 backdrop-blur-2xl border border-white/[0.1] text-slate-100 shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
            <div className="max-h-64 overflow-y-auto p-1.5 space-y-1">
              {systems.length === 0 ? (
                <p className="px-3 py-4 text-center text-xs text-slate-400">
                  No solar systems created yet.
                </p>
              ) : (
                systems.map((system) => {
                  const isActive = system.id === activeSystem?.id;

                  return (
                    <div
                      key={system.id}
                      onClick={() => handleSelect(system.id)}
                      className={`group flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-all cursor-pointer ${
                        isActive ? "bg-white/[0.08] border-sky-400/35 text-white"
                          : "bg-transparent border-transparent hover:bg-white/[0.05] text-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 
                            ${
                                isActive ? "bg-sky-400" : "bg-slate-600"
                            }`}
                          style={
                            isActive ? { boxShadow: "0 0 8px rgba(56, 189, 248, 0.8)" } : undefined
                          }
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">
                            {system.name}
                          </p>
                          {system.goal && (
                            <p className="text-[11px] text-slate-400 truncate">
                              {system.goal}
                            </p>
                          )}
                        </div>
                      </div>
                          
                    {/* delete (trash) button */}
                      <button
                        type="button"
                        onClick={(e) => handleDelete(e, system)}
                        aria-label={`Delete ${system.name}`}
                        className="shrink-0 p-1 rounded-lg text-slate-500 opacity-0 group-hover:opacity-100 hover:text-rose-400 hover:bg-rose-500/15 transition-all cursor-pointer"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="h-px bg-white/[0.08]" />

            <div className="p-1.5">
              <button
                type="button"
                onClick={handleCreateClick}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-sky-300 bg-sky-400/[0.08] hover:bg-sky-400/15 border border-sky-400/20 hover:border-sky-400/40 transition-all cursor-pointer"
              >
                <span>+ New Solar System</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};