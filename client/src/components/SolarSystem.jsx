import { useState, useRef, useEffect } from "react";
import { Planets } from "./Planets.jsx";

export const SolarSystem = ({ fields, selectedField, onSunClick, onPlanetClick, onBackgroundClick, skillsVersion, activeSystem, isDemo, demoSkills })=>{
    const [time, setTime] = useState(0);
    const isPausedRef = useRef(false);
    const [{ planetTime, moonTime }, setClock] = useState({
        planetTime: 0,
        moonTime: 0,
    });
    const [isDesktop, setIsDesktop] = useState(() => window.innerWidth >= 640);

    const isHoveredRef = useRef(false);
    const isZoomedRef = useRef(false);

    const selectedIdx = selectedField ? fields.findIndex((f) => f.id === selectedField.id) : -1;
    const isZoomed = selectedIdx !== -1;

    useEffect(() => {
        const onResize = () => setIsDesktop(window.innerWidth >= 640);
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);

    useEffect(() => {
        isZoomedRef.current = isZoomed;
    }, [isZoomed]);

    useEffect(() => {
        if (!isZoomed) return;
        const onKeyDown = (e) => {
        if (e.key === "Escape") onBackgroundClick?.();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isZoomed, onBackgroundClick]);

    const getPlanetOrbit = (idx, planetTime) => {
        const tilt = 0.45;
        const radX = 140 + idx * 90;
        const radY = radX * tilt;

        const speed = 12 / (1 + idx * 0.45); // degrees per second
        const degAngle = (35 + idx * 137.5 + planetTime * speed) % 360;
        const angle = (Math.PI * degAngle) / 180;

        const x = radX * Math.cos(angle);
        const y = radY * Math.sin(angle);
        const depth = Math.sin(angle); 
        const depthScale = 0.95 + (depth + 1) * 0.23;
        const zIndex = depth > 0 ? 20 : 5;

        return { radX, radY, x, y, depthScale, zIndex };
    };

    useEffect(() => {
        let animationId;
        let lastFrame = performance.now();

        const animate = (now) => {
            const dt = Math.min((now - lastFrame) / 1000, 0.1);
            lastFrame = now;

            const advancePlanets = !isHoveredRef.current && !isZoomedRef.current;
            const advanceMoons = isZoomedRef.current || !isHoveredRef.current;

            if (advancePlanets || advanceMoons) {
                setClock((prev) => ({
                planetTime: advancePlanets ? prev.planetTime + dt : prev.planetTime,
                moonTime: advanceMoons ? prev.moonTime + dt * (isZoomedRef.current ? 0.7 : 1) : prev.moonTime,
                }));
            }

            animationId = requestAnimationFrame(animate);
        };

        animationId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animationId); // cleanup 
    }, []);


    const orbits = fields.map((_, idx) => getPlanetOrbit(idx, planetTime));
    const activeOrbit = isZoomed ? orbits[selectedIdx] : null;

    // Offset left on desktop
    const offsetX = isZoomed && isDesktop ? -185 : 0;
    const zoom = activeOrbit ? 1.75 / activeOrbit.depthScale : 1;


    const cameraTransform = activeOrbit ? `translate(${offsetX}px, 0px) scale(${zoom}) translate(${-activeOrbit.x}px, ${-activeOrbit.y}px)`
        : "translate(0px, 0px) scale(1) translate(0px, 0px)";

    return (
        <div onClick={() => isZoomed && onBackgroundClick?.()} className="relative h-screen w-screen overflow-hidden bg-[#060913] flex items-center justify-center">
        {/* Camera Stage */}
            <div
                className="relative h-full w-full flex items-center justify-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                style={{ transform: cameraTransform }}
            >
                {/* Sun */}
                <button className={`h-38 w-38 z-10 bg-amber-50 rounded-full cursor-pointer transition-all duration-500 ${
                    isZoomed? "opacity-20 hover:opacity-50": "opacity-100 hover:scale-110"
                }`}
                style={{
                    boxShadow:
                    "0px 0px 40px rgba(251, 191, 36, 0.7), 0 0 100px rgba(234, 88, 12, 0.4)",
                    background:
                    "radial-gradient(circle at 35% 35%, #fef08a, #f59e0b 60%, #ea580c 100%)",
                }}
                onClick={(e) => {
                    e.stopPropagation();
                    if (isZoomed) {
                    onBackgroundClick?.();
                    } else {
                    onSunClick?.();
                    }
                }}
                >
                    {activeSystem?.name}
                </button>

                {/* Planets */}
                {fields.map((planet, idx) => (
                <Planets key={planet.id} planet={planet} orbit={orbits[idx]} moonTime={moonTime} isZoomed={isZoomed} isSelected={selectedField?.id === planet.id} 
                    onPlanetClick={onPlanetClick} onPauseChange={(paused) => {isHoveredRef.current = paused;}} skillsVersion={skillsVersion} 
                    demoSkills={isDemo ? demoSkills.filter((sk) => sk.field_id === planet.id) : undefined} isDemo={isDemo}
                />
                ))}
            </div>
        </div>
    );
}