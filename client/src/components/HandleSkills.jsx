import { useState, useEffect } from "react";

export const HandleSkills = ({ fieldId })=>{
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
    return(
        <div>
            <form onSubmit={addSkill} className=" p-[2%] rounded-2xl m-[3%] bg-linear-165 from-blue-400 from-10% to-blue-900 to-95% border-2 border-blue-300/20">
                <h2 className="text-[3.4vh] font-semibold mb-[2%] mt-[2%]">Got a new skill!?</h2>
                <input type="text" value={name} onChange={(e)=>{setName(e.target.value)}} placeholder="New skill" 
                    className="rounded-xl p-2 text-[1vw] bg-linear-170 from-[#70b5b5] to-green-800 w-[90%]"/>
                <button className="rounded-2xl mt-[2%] w-[50%] h-[6vh] bg-blue-400">Add skill</button>
            </form>

            <ul 
                className="m-[3%] p-[3%] rounded-2xl bg-linear-165 from-blue-400 from-10% to-blue-900 to-95% border-2     border-blue-300/20">
                <h2 className="text-[4vh] font-bold">SKILLS</h2>
                {
                    skills.map((skill) => (
                        <li key={skill.id} className="text-[2vh]">• {skill.name}</li>
                    ))
                }
            </ul>
        </div>
    )
}