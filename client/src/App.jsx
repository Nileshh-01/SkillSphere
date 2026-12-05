import './App.css'
import { useState, useEffect } from 'react';

import { AddFields } from './components/AddFields';

function App() {
  
  const [planets,setPlanets] = useState([]);

  const handleAddPlanet = (newPlanet)=>{
    setPlanets([...planets,newPlanet])
  }

  return (
    <>
     <div>
        {
          planets.map((obj)=>(
            <h1 style={{backgroundColor: obj.color}} key={obj.id}>{obj.name}</h1>
          ))
        }
     </div>

     <AddFields addPlanet={handleAddPlanet}></AddFields>
    </>
  )
}

export default App
