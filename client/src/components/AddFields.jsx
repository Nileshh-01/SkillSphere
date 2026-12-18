import { apiFetch } from "../utils/api.js";
import { useState } from "react";

export const AddFields = ({ addField, systemId, isDemo = false, onDemoAddField, onClose }) => {
    const [name,setName] = useState("");
    const [color,setColor] = useState("#38bdf8");

    const createField = async (e)=>{
        e.preventDefault();
        if(!name || !systemId){
            console.log("Add name and select a system.")
            return;
        }

        if (isDemo) {
            const res = onDemoAddField?.({ name: name.trim(), color });
            if (!res?.ok) return console.log(res?.error || "Could not create field.");
            setName("");
            onClose?.();
            return;
        }

        try {
            const result = await fetch(`http://localhost:4000/api/systems/${systemId}/fields`,{
                method: "POST",
                headers: {"Content-Type" : "application/json"},
                body: JSON.stringify({name, color})
            });
            const data = await result.json();
            if(result.ok){
                addField(data)
                setName("")
            }else{
                console.log("error creating the planet")
            }
        } catch (error) {
            console.log("Error sending request to backend",error)
        }
    }
    return(
        <div className="">
        
            <form onSubmit={createField} id="form" className="flex flex-col bg-transparent w-[20vw] mt-2 ml-2 rounded-2xl b">
                <input type="text" value={name} onChange={(e)=>setName(e.target.value)} id="name" placeholder="Name of the field" className="text-white border-[0.07vw] rounded-xl border-white/15 p-2 m-4"/>
                <div className="p-2 m-4 border-[0.07vw] rounded-xl border-white/15">
                    <label htmlFor="color" className="text-white/50">Color</label>
                    <input type="color" value={color} onChange={(e)=>setColor(e.target.value)}  id="color" placeholder="Color" className="text-white border-[0.3vw] rounded-xl border-white/15 ml-4" style={{border: `${color}`}}/>
                </div>
                <button id="createFieldBtn" className="text-white border-[0.07vw] rounded-xl bg-red-900/20 cursor-pointer border-white/15 p-2 m-4">Create the field!</button>
            </form>
        </div>
    )
}