import './App.css'
import { useState, useEffect } from 'react';

import { AddFields } from './components/AddFields';
import { HandleSkills } from './components/HandleSkills';
import { SolarSystem } from './components/SolarSystem';

function App() {
  
  const [fields,setfields] = useState([]);
  const [showAddField,setShowAddField] = useState(false);
  const [selectedField,setSelectedField] = useState(null);
  

  useEffect(()=>{
    const loadPrevfields = async ()=>{
      const data = await fetch("http://localhost:4000/api/fields");
      const fields = await data.json();
      setfields(fields);
    }

    loadPrevfields()
  },[])

  const handleAddField = (newField)=>{
    setfields([...fields,newField]);
    setShowAddField(false);
  }

  const handleDeletefield = async (id)=>{
    try {
      const result = await fetch(`http://localhost:4000/api/fields/${id}`,{method: "DELETE"});
      if(!result.ok) {
        console.log("Couldn't delete field")
      }else{
        alert("field deleted");
        setfields(fields.filter((field)=> field.id!==id));
        setSelectedField(null);
      }
    } catch (error) {
      console.log(error)
    }
  }


  return (
    <>
      <SolarSystem 
        fields={fields} 
        onPlanetClick={(planet)=>{setShowAddField(false);setSelectedField(planet);}} 
        onSunClick={()=>{setSelectedField(null); setShowAddField(true);}}>
      </SolarSystem>

      {
        showAddField && (
          <div onClick={() => setShowAddField(false)}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs flex items-center justify-center"
          >
            <div onClick={(e) => e.stopPropagation()}
              className="relative bg-transparent border border-white/15 rounded-2xl p-6 w-full max-w-md text-white shadow-2xl"
            >
              <button onClick={() => setShowAddField(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
              <h2 className="text-lg font-semibold mb-4">Create New Field</h2>
              <AddFields addField={handleAddField} />
            </div>
          </div>
        )
      }

      
    </>
  )
}

export default App
