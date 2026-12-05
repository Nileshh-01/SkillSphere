import './App.css'
import { useState, useEffect } from 'react';

import { AddFields } from './components/AddFields';

function App() {
  
  const [planets,setPlanets] = useState([]);

  useEffect(()=>{
    const loadPrevPlanets = async ()=>{
      const data = await fetch("http://localhost:4000/api/fields");
      const planets = await data.json();
      setPlanets(planets);
    }

    loadPrevPlanets()
  },[])

  const handleAddPlanet = (newPlanet)=>{
    setPlanets([...planets,newPlanet])
  }

  const handleDeletePlanet = async (id)=>{
    try {
      const result = await fetch(`http://localhost:4000/api/fields/${id}`,{method: "DELETE"});
      if(!result.ok) {
        console.log("Couldn't delete planet")
      }else{
        alert("Planet deleted");
        setPlanets(planets.filter((planet)=> planet.id!==id));
      }
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <>
     <div className="h-[50vh] w-full bg-amber-800 flex">
        {
          planets.map((obj)=>(
            <div className="bg-amber-400 w-[12%] h-[42%] rounded-2xl ml-[2%] mt-[2%]">
              <p className="p-4">{obj.name}</p>
              <button onClick={()=>handleDeletePlanet(obj.id)} className="h-[25%] w-[50%] ml-[8%] mt-[20%] cursor-pointer bg-gray-200 rounded-[20%]">Delete field</button>
            </div>
          ))
        }
     </div>

     <AddFields addPlanet={handleAddPlanet}></AddFields>
    </>
  )
}

export default App
