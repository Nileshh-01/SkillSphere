import { useState, useEffect } from "react";
import { getSkillStatus } from "../utils/dormancy.js";
import { apiFetch } from "../utils/api.js";

export const Planets = ({ planet, orbit, moonTime, isZoomed, isSelected, onPlanetClick, onPauseChange, skillsVersion, isDemo, demoSkills})=>{

    const [skills,setSkills]  = useState([]);
    useEffect(()=>{
        if (isDemo) return;
        const getSkills = async()=>{
            try {
                const response = await apiFetch(`/api/fields/${planet.id}/skills`);;
                const data = await response.json();
                setSkills(Array.isArray(data) ? data : []);
            } catch (error) {
                console.log(error);
            }
        }
        getSkills();
    },[planet.id, skillsVersion, isDemo]);


    // const speed = 12 / (1 + idx * 0.45); // degrees per second 
    // const degAngle = (35 + idx * 137.5 + time * speed) % 360;
    // const angle = (Math.PI * degAngle) / 180;


    const { radX, radY, x, y, depthScale, zIndex } = orbit;
    const isDimmed = isZoomed && !isSelected;
    const color = planet.color || "#38bdf8";

    // const radXMoons = 40 + idx*20;
    // const radYMoons = 20 + idx*7;
    const visibleSkills = isDemo ? (demoSkills ?? []) : skills;

    const radXMoons = Math.min(48 * visibleSkills.length, 190);
    const radYMoons = Math.min(17 * visibleSkills.length, 76);
    const moonSpeed = 25;

    return (
    <>
      {/* Orbit ring */}
      <div
        className={`absolute rounded-[50%] border pointer-events-none transition-colors duration-500 ${
          isSelected ? "border-white/20" : isDimmed ? "border-white/[0.04]" : "border-white/10"
        }`}
        style={{
          width: `${radX * 2}px`,
          height: `${radY * 2}px`,
        }}
      />

      {/* Planet center */}
      <div
        className={`absolute flex items-center justify-center transition-opacity duration-500 ${
          isDimmed ? "opacity-20 hover:opacity-55" : "opacity-100"
        }`}
        style={{
          zIndex: isSelected ? 30 : zIndex,
          transform: `translate(${x}px, ${y}px) scale(${depthScale})`,
        }}
        onMouseEnter={() => onPauseChange(true)}
        onMouseLeave={() => onPauseChange(false)}
      >
        {/* Actual planet */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPlanetClick(planet);
          }}
          className="relative z-10 flex flex-col items-center cursor-pointer group text-white"
        >
          <div className="rounded-full transition-transform duration-200 group-hover:scale-125"
            style={{
              width: `${Math.min(visibleSkills.length ? 20 + visibleSkills.length * 10 : 22, 70)}px`,
              height: `${Math.min(visibleSkills.length ? 20 + visibleSkills.length * 10 : 22, 70)}px`,
              background: `radial-gradient(circle at 30% 30%, #ffffff66, ${color} 55%, #000000aa 100%)`,
              boxShadow: isSelected ? `0 0 32px ${color}aa` : `0 0 20px ${color}66`,
            }}
          />
          <span className="absolute top-full mt-2 text-[13px] text-slate-200 tracking-wide whitespace-nowrap">
            {planet.name}
          </span>
        </button>

        {/* Moon orbit ring */}
        {visibleSkills.length > 0 && (
          <div className={`absolute rounded-[50%] border pointer-events-none transition-colors duration-500 ${
              isSelected ? "border-white/25" : "border-white/15"
            }`}
            style={{
              width: `${radXMoons * 2}px`,
              height: `${radYMoons * 2}px`,
            }}
          />
        )}

        {/* Moons */}
        {visibleSkills.map((moon, moonIdx) => {
          const initialAngle = (360 / visibleSkills.length) * moonIdx;
          const degAngleMoon = initialAngle + moonSpeed * moonTime;
          const angleMoon = (Math.PI * degAngleMoon) / 180;

          const xMoon = radXMoons * Math.cos(angleMoon);
          const yMoon = radYMoons * Math.sin(angleMoon);
          const moonDepth = Math.sin(angleMoon);
          const moonScale = 0.8 + (moonDepth + 1) * 0.2;
          const moonZIdx = moonDepth > 0 ? 21 : 4;

          const status = getSkillStatus(moon.last_practiced_at);
          const isDormant = status.isDormant;
          const isActive = status.state === "active";
          const freshness = isActive && status.daysAgo !== null ? Math.max(0.35, 1 - status.daysAgo / 30) : 1;

          return (
            <div
              key={moon.id}
              className={`absolute flex items-center justify-center rounded-full cursor-pointer transition-[background-color,border-color,box-shadow,opacity] duration-300 ${
                isDormant ? "w-3 h-3 bg-[#090d1a] border-[1.5px] border-amber-400/80" : isActive ? "w-3 h-3 bg-white" : "w-2.5 h-2.5 bg-slate-400/70"
              }`}
              style={{
                zIndex: moonZIdx,
                transform: `translate(${xMoon}px, ${yMoon}px) scale(${moonScale})`,
                opacity: isActive ? freshness : 1,
                background: isActive ? `radial-gradient(circle at 35% 35%, #ffffff, ${color} 80%)` : undefined,
                boxShadow: isDormant ? "0 0 10px rgba(251, 191, 36, 0.45)" : isActive ? `0 0 ${Math.round(16 * freshness)}px ${color}, 0 0 4px #ffffff` : "none",
              }}
              onClick={(e) => {
                e.stopPropagation();
                onPlanetClick(planet);
              }}
            >
              {isDormant && (
                <span className="pointer-events-none absolute -inset-1 rounded-full border border-dashed border-amber-400/50 animate-pulse" />
              )}

              {/* Hide moon labels on dimmed planets */}
              {!isDimmed && (
                <span
                  className={`absolute top-full mt-1 whitespace-nowrap pointer-events-none transition-all duration-300 ${
                    isSelected ? "text-[8px]" : "text-[6px]"
                  } ${
                    isDormant ? "text-amber-300/85" : isActive ? "text-white font-medium"  : "text-slate-400"
                  }`}
                >
                  {moon.name}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
