import { useState } from "react";

export const Login = ()=>{

    const [loginIsOpen, setLoginIsOpen] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const loginHandler = async(username, password)=>{
        if(!username){
            console.log("Enter username!")
            return;
        }
        if(!password){
            console.log("Enter password!")
            return;
        }
        const credentials = {
            username,
            password
        }
        try {
            const response = await fetch(`http://localhost:4000/api/login`,{
                headers: "POST",
                "Content-type": "application/json",
                body: JSON.stringify(credentials)
            })
            const data = await response.json();
            if(response.ok){

            }
        } catch (error) {
            console.log(error.message);
        }
    }

    return(
        <div>
            <button onClick={()=>setLoginIsOpen(true)}>
                Login
            </button>

            {loginIsOpen&&
                <form action="" onSubmit={()=>loginHandler(username,password)}>
                    <input type="text" onChange={(e)=> setUsername(e.target.value)} placeholder="Username"/>
                    <input type="password" onChange={(e)=> setPassword(e.target.value)} placeholder="Password"/>
                    <button>Submit</button>
                </form>
            }
        </div>
    )
}