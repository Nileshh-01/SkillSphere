import { useState, useEffect } from "react";
import { getSkillStatus } from "../utils/dormancy.js";

export const Planets = ({ planet, idx, time, onPlanetClick, onPauseChange, skillsVersion })=>{

    const [skills,setSkills]  = useState([]);
    useEffect(()=>{
        const getSkills = async()=>{
            try {
                const response = await fetch(`http://localhost:4000/api/fields/${planet.id}/skills`);
                const data = await response.json();
                setSkills(data);
            } catch (error) {
                console.log(error);
            }
        }
        getSkills();
    },[planet.id, skillsVersion]);

    const tilt = 0.45;
    const radX = 140 + idx * 90;
    const radY = radX * tilt;

    const speed = 12 / (1 + idx * 0.45); // degrees per second 
    const degAngle = (35 + idx * 137.5 + time * speed) % 360;
    const angle = (Math.PI * degAngle) / 180;

    const x = radX * Math.cos(angle);
    const y = radY * Math.sin(angle)
    const depth = Math.sin(angle); // -1 (back) to +1 (front)
    const depthScale = 0.95 + (depth + 1) * 0.23;
    const zIndex = depth > 0 ? 20 : 5;

    const color = planet.color || "#38bdf8";

    // const radXMoons = 40 + idx*20;
    // const radYMoons = 20 + idx*7;
    const radXMoons = 48 * skills.length;
    const radYMoons = 17 * skills.length;
    const moonSpeed = 25;

    return(
        <>
            {/* orbit rings */}
            <div
                className="absolute rounded-[50%] border border-white/10 pointer-events-none"
                style={{
                width: `${radX * 2}px`,
                height: `${radY * 2}px`,
                }}
            />
                {/* planet center */}
                <div
                    className="absolute flex items-center justify-center"
                    style={{
                    zIndex,
                    transform: `translate(${x}px, ${y}px) scale(${depthScale})`,
                    }}
                    onMouseEnter={() => onPauseChange(true)}
                    onMouseLeave={() => onPauseChange(false)}
                >
                {/* actual planet */}
                <button
                    onClick={() => onPlanetClick(planet)}
                    className="relative z-10 flex flex-col items-center cursor-pointer group text-white"
                >
                    {/* planet styling */}
                    <div
                        className="w-12 h-12 rounded-full transition-transform duration-200 group-hover:scale-125"
                        style={{
                        width: `${Math.min(skills.length ? 20+ skills.length * 15 : 22 , 70)}px`,
                        height: `${Math.min(skills.length ? 20+ skills.length * 15 : 22 , 70)}px`,
                        // height: `${skills.length ? 20+ skills.length * 15 : 22}px`,
                        background: `radial-gradient(circle at 30% 30%, #ffffff66, ${color} 55%, #000000aa 100%)`,
                        boxShadow: `0 0 20px ${color}66`,
                        }}
                    />
                    <span className="absolute top-full mt-2 text-xs text-slate-200 tracking-wide whitespace-nowrap">
                        {planet.name}
                    </span>

                </button>

                {/* moon orbit */}
                {skills.length>0 &&
                    <div
                        className="absolute rounded-[50%] border border-white/15 pointer-events-none"
                        style={{
                        width: `${radXMoons * 2}px`,
                        height: `${radYMoons * 2}px`,
                        }}
                    />
                }

                {
                    skills.map((moon,moonIdx)=>{
                        const initialAngle = (360/skills.length) * moonIdx;
                        const degAngleMoon = (initialAngle + moonSpeed * time);
                        const angleMoon = Math.PI * degAngleMoon / 180;

                        const xMoon = radXMoons * Math.cos(angleMoon);
                        const yMoon = radYMoons * Math.sin(angleMoon);
                        const moonDepth = Math.sin(angleMoon);
                        const moonScale = 0.8 + (moonDepth + 1) * 0.2;
                        const moonZIdx = moonDepth > 0 ? 21 : 4;

                        const status = getSkillStatus(moon.last_practiced_at);

                        const moonBg = status.state === "active" ? "bg-white" : status.state === "dormant" ? "bg-slate-600 opacity-45": "bg-slate-300 opacity-75";
                        const moonGlow = status.state === "active"  ? `0 0 14px ${color}, 0 0 4px #ffffff` : status.state === "unlogged" ? `0 0 6px ${color}66` : "none";
                        
                        const isDormant = status.isDormant;
                        const isActive = (status.state === "active");
                        return (
                            <div
                                key={moon.id}
                                className={`absolute flex items-center justify-center rounded-full cursor-pointer transition-[background-color,border-color,box-shadow,opacity] duration-300 
                                ${
                                isDormant
                                    ? "w-3 h-3 bg-[#090d1a] border-[1.5px] border-amber-400/80"
                                    : isActive
                                    ? "w-3 h-3 bg-white"
                                    : "w-2.5 h-2.5 bg-slate-400/70"
                                }`}
                                style={{
                                zIndex: moonZIdx,
                                transform: `translate(${xMoon}px, ${yMoon}px) scale(${moonScale})`,
                                boxShadow: isDormant
                                    ? "0 0 10px rgba(251, 191, 36, 0.45)"
                                    : isActive
                                    ? `0 0 14px ${color}, 0 0 5px #ffffff`
                                    : "none",
                                }}
                                onClick={() => onPlanetClick(planet)}
                            >
                                {/* Faint pulse on dormant moons */}
                                {isDormant && (
                                <span className="pointer-events-none absolute -inset-1 rounded-full border border-dashed border-amber-400/50 animate-pulse" />
                                )}

                                <span
                                className={`absolute top-full mt-1 text-[10px] whitespace-nowrap pointer-events-none 
                                    ${
                                    isDormant
                                    ? "text-amber-300/85"
                                    : isActive
                                        ? "text-white font-medium"
                                        : "text-slate-400"
                                }`}
                                >
                                {moon.name}
                                </span>
                            </div>
                            );
                    })
                }

            </div>
        </>
    )
}
