import { useState, useRef, useEffect } from "react";

export const SolarSystem = ({ fields, onSunClick, onPlanetClick })=>{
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
                className="h-38 w-38 bg-amber-50 rounded-full cursor-pointer transition-transform duration-300 hover:scale-110"
                style={
                    {
                        boxShadow: "0px 0px 40px rgba(251, 191, 36, 0.7), 0 0 100px rgba(234, 88, 12, 0.4)",
                        background: "radial-gradient(circle at 35% 35%, #fef08a, #f59e0b 60%, #ea580c 100%)"
                    }
                }
                onClick={onSunClick}
                >
                SUN
            </button>
            
            {/* planets */}
            {
                fields.map((planet,idx)=>{
                    const tilt = 0.45;
                    const radX = 140 + idx * 90;
                    const radY = radX * tilt;

                    const speed = 12 / (1 + idx * 0.45); // degrees per second (inner faster, outer slower)
                    const degAngle = (35 + idx * 137.5 + time * speed) % 360;
                    const angle = (Math.PI * degAngle) / 180;

                    const x = radX * Math.cos(angle);
                    const y = radY * Math.sin(angle)
                    const depth = Math.sin(angle); // -1 (back) to +1 (front)
                    const depthScale = 0.95 + (depth + 1) * 0.23;
                    const zIndex = depth > 0 ? 20 : 5;

                    const color = planet.color || "#38bdf8";

                    return(
                        
                        <div key={planet.id} className="contents">
                            <div
                                className="absolute rounded-[50%] border border-white/10 pointer-events-none"
                                style={{
                                    width: `${radX * 2}px`,
                                    height: `${radY * 2}px`,
                                }}
                            ></div>
                            <button 
                                onClick={()=>onPlanetClick(planet)}
                                className="absolute flex flex-col items-center cursor-pointer group text-white"
                                style={{
                                    zIndex,transform: `translate(${x}px,${y}px) scale(${depthScale})`
                                }}
                            >
                                <div
                                    className="w-12 h-12 rounded-full transition-transform duration-200 group-hover:scale-125"
                                    style={{
                                    background: `radial-gradient(circle at 30% 30%, #ffffff66, ${color} 55%, #000000aa 100%)`,
                                    boxShadow: `0 0 20px ${color}66`,
                                    }}
                                />
                                <span className="absolute top-full mt-2 text-xs text-slate-200 tracking-wide whitespace-nowrap">
                                    {planet.name}
                                </span>
                            </button>
                        </div>
                    )
                })
            }
        </div>
    )
}