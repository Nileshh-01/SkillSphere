import './App.css'
import { useState, useEffect } from 'react';



function App() {
  
  const [planets,setPlanets] = useState([]);

  useEffect(()=>{
      const data = async ()=>{
      const res = await fetch("http://localhost:4000/api/fields");
      const res2 = await res.json();
      setPlanets(res2);
    }
    data();
  },[])

  return (
    <>
     <div>
        {
          planets.map((obj)=>(
            <h1 style={{backgroundColor: obj.color}} key={obj.id}>{obj.name}</h1>
          ))
        }
     </div>
    </>
  )
}

export default App
