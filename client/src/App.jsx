import './App.css'
import { useState, useEffect } from 'react';

import { AddFields } from './components/AddFields';
import { HandleSkills } from './components/HandleSkills';
import { SolarSystem } from './components/SolarSystem';

function App() {
  
  const [fields,setfields] = useState([]);

  useEffect(()=>{
    const loadPrevfields = async ()=>{
      const data = await fetch("http://localhost:4000/api/fields");
      const fields = await data.json();
      setfields(fields);
    }

    loadPrevfields()
  },[])

  const handleAddField = (newField)=>{
    setfields([...fields,newField])
  }

  const handleDeletefield = async (id)=>{
    try {
      const result = await fetch(`http://localhost:4000/api/fields/${id}`,{method: "DELETE"});
      if(!result.ok) {
        console.log("Couldn't delete field")
      }else{
        alert("field deleted");
        setfields(fields.filter((field)=> field.id!==id));
      }
    } catch (error) {
      console.log(error)
    }
  }


  return (
    <>
     {/* <div className="h-[50vh] w-full bg-amber-800 flex">
        {
          fields.map((field)=>(
            <div className="bg-amber-600 w-[12%] h-[65%] rounded-2xl ml-[2%] mt-[2%]" key={field.id}>
              <div className="bg-amber-400 h-[60%] mb-[-2%] rounded-2xl" >
                <p className="p-4">{field.name}</p>
                <button onClick={()=>handleDeletefield(field.id)} className="h-[5vh] w-[50%] ml-[3%]  cursor-pointer bg-gray-200 rounded-2xl">Delete field</button>
              </div>
              <HandleSkills fieldId={field.id}></HandleSkills>
            </div>
            
          ))
        }
     </div>

     <AddFields addField={handleAddField}></AddFields> */}

      <SolarSystem fields={fields}></SolarSystem>
    </>
  )
}

export default App
