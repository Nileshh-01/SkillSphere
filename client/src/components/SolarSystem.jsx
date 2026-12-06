export const SolarSystem = ({ fields, onSunClick, onPlanetClick })=>{
    return(
        <div className="relative h-screen w-screen bg-[#060913] flex items-center justify-center">
            {/* sun */}
            {/* <button 
                className="h-38 w-38 bg-amber-50 rounded-full cursor-pointer transition-transform duration-300 hover:scale-110"
                style={{
                background:
                    "radial-gradient(circle at 35% 35%, #fef08a, #f59e0b 60%, #ea580c 100%)",
                boxShadow:
                    "0 0 45px rgba(251, 191, 36, 0.7), 0 0 100px rgba(234, 88, 12, 0.4)",
                }}
                onClick={onSunClick}
                >
                SUN
            </button> */}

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
        </div>
    )
}