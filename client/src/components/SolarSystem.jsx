import { useState, useRef, useEffect } from "react";
import { Planets } from "./Planets.jsx";

export const SolarSystem = ({ fields, onSunClick, onPlanetClick, skillsVersion, activeSystem })=>{
    const [time, setTime] = useState(0);
    const isPausedRef = useRef(false);

    useEffect(() => {
        let animationId;
        let lastFrame = performance.now();

        const animate = (now) => {
            const dt = Math.min((now - lastFrame) / 1000, 0.1);
            lastFrame = now;

            if (!isPausedRef.current) {
                setTime((prev) => prev + dt);
            }

            animationId = requestAnimationFrame(animate);
        };

        animationId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animationId); // cleanup 
    }, []);

    return(
        <div className="relative h-screen w-screen bg-[#060913] flex items-center justify-center">
            {/* sun */}
            <button 
                className="h-38 w-38 z-10 bg-amber-50 rounded-full cursor-pointer transition-transform duration-300 hover:scale-110"
                style={
                    {
                        boxShadow: "0px 0px 40px rgba(251, 191, 36, 0.7), 0 0 100px rgba(234, 88, 12, 0.4)",
                        background: "radial-gradient(circle at 35% 35%, #fef08a, #f59e0b 60%, #ea580c 100%)"
                    }
                }
                onClick={onSunClick}
                >
                {activeSystem?.name}
            </button>
            
            {/* planets */}
            {
                fields.map((planet,idx)=>(
                    <Planets key={planet.id}
                        planet={planet} idx={idx} time={time} onPlanetClick={onPlanetClick} onPauseChange={(paused)=>{isPausedRef.current = paused}}
                        skillsVersion={skillsVersion}
                    ></Planets>
                ))
            }

            


        </div>
    )
}