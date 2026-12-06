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
            <form onSubmit={addSkill} className=" p-[2%] rounded-2xl ml-[7%]">
                <input type="text" value={name} onChange={(e)=>{setName(e.target.value)}} placeholder="New skill" className="rounded-2xl bg-[#70b5b5] w-[90%] mt-[15%]"/>
                <button className="rounded-2xl mt-[2%] w-[50%] h-[6vh] bg-blue-400">Add skill</button>
            </form>

            <ul>
                {
                    skills.map((skill) => (
                        <li key={skill.id}>{skill.name}</li>
                    ))
                }
            </ul>
        </div>
    )
}