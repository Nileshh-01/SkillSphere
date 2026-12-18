import express from "express";
import "dotenv/config"
import bcrypt from "bcrypt"
import { jwt } from "jsonwebtoken";
import cookieParser from "cookie-parser";
import { requireAuth } from "./middlewares/auth.js"
import cors from "cors"
import { pool } from "./db.js";
import { suggestNextSkills } from "./ai.js";


const app = express();
app.use(express.json())
app.use(cookieParser());

pool.query("SELECT NOW()")
  .then((res) => console.log("Postgres connected:", res.rows[0].now))
  .catch((err) => console.error("Postgres error:", err));

app.use(cors(
    {
        origin: process.env.CLIENT_URL? process.env.CLIENT_URL : "http://localhost:5173",
        credentials: true
    }
))

app.get("/",(req,res)=>res.send("Homepage"))

//making sure express is connected to frontend
app.get("/api/test",(req,res)=>{
    res.json([{field:"Frontend",skills: ["HTML","CSS","JS"]}, {field: "Backend", skills: ["node"]}])
})


app.get("/api/systems/:systemId/fields",async (req,res)=>{
    try {
        const result = await pool.query("SELECT * FROM fields WHERE system_id=$1 ORDER BY created_at ASC",[req.params.systemId])
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({error: error.message})
    }
})


app.post("/api/systems/:systemId/fields", async (req,res)=>{
    try {
        const {name, color} = req.body
        if(!name) return res.status(400).json({error: "Name is required!"})

        const slug = name.toLowerCase().trim().replace(/\s+/g,"-")
        const result = await pool.query("INSERT INTO fields (slug, name, color, system_id) VALUES ($1, $2, $3, $4) RETURNING *",[slug,name.trim(),color || "#38bdf8", req.params.systemId])

        res.status(201).json(result.rows[0])
    } catch (error) {
        if(error.code=="23505"){
            res.status(409).json({ error: "C'mon that field already exists, you can be more creative" });
        }else{
            res.status(500).json({ error: error.message })
        }
    }
})

app.delete("/api/fields/:id",async(req,res)=>{
    try {
        const result = await pool.query("DELETE FROM fields WHERE (id=$1) RETURNING *",[req.params.id])

        if(result.rowCount==0) res.status(404).json({error: "Field not found"});
        else res.json({deleted: result.rows[0]})
        
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
})

app.get("/api/fields/:fieldId/skills",async(req,res)=>{
    try {
        const {fieldId} = req.params;
        const result = await pool.query(`SELECT s.*, MAX(a.practiced_at) AS last_practiced_at, COUNT(a.id)::int AS practice_count
            FROM skills s LEFT JOIN activities a ON a.skill_id = s.id
            WHERE s.field_id = $1
            GROUP BY s.id
            ORDER BY s.id ASC`,[fieldId]);
        res.json(result.rows)
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
    
})

app.post("/api/fields/:fieldId/skills", async(req,res)=>{
    try {
        const {fieldId} = req.params;
        const { name } = req.body || {};
        if(!name) return res.status(400).json({error: "Name is required!"})

        const slug = name.toLowerCase().trim().replace(/\s+/g,"-")
        const result = await pool.query("INSERT INTO skills (field_id,slug,name) VALUES ($1,$2,$3) RETURNING *",[fieldId, slug, name.trim()]);
        res.status(201).json(result.rows[0])

    } catch (error) {
        if(error.code=="23505"){
            res.status(409).json({ error: "Skill already exists" });
        }else if(error.code=="23503") {
            res.status(404).json({ error: "Field not found" });
        }else{
            console.error(error);
            res.status(500).json({ error: "Failed to create skill" });
            }
        }  
})


app.post("/api/skills/:skillId/activities", async (req, res) => {
  const { skillId } = req.params;
  const { note = null } = req.body || {};

  try {
    const result = await pool.query(
      `INSERT INTO activities (skill_id, note)
       VALUES ($1, $2)
       RETURNING *`,
      [skillId, note]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to log practice" });
  }
});


// SYSTEMS
app.get("/api/systems", async (req,res)=>{
    try {
        const result = await pool.query("SELECT * FROM systems s ORDER BY s.created_at ASC");
        res.json(result.rows);
    } catch (error) {
        console.log(error);
        res.status(500).json({error: error.message})
    }
})

app.post("/api/systems", async (req,res)=>{
    try {
        const goal = req.body.goal;
        const name = req.body.name;
        if(!name || !goal) return res.status(400).json({error: "Enter name and goal"});
    
        const slug = name.trim().toLowerCase().replace(/\s+/g,"-");

        const result = await pool.query("INSERT INTO systems (name,slug,goal) VALUES ($1,$2,$3) RETURNING *",[name,slug,goal]);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        if (error.code === "23505") return res.json({error: "System already exists"});

        console.log(error);
        res.status(500).json({error: error.message})
    }
})

app.delete("/api/systems/:id", async (req,res)=>{
    try {
        const result = await pool.query("DELETE FROM systems WHERE (id=$1) RETURNING *",[req.params.id]);

        if(result.rowCount==0) res.status(404).json({error: "System not found"});
        else res.json({deleted: result.rows[0]})
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: error.message });
    }
})

// ai suggestions

app.post("/api/fields/:fieldId/suggestions", async(req,res)=>{
    try {
        const result = await pool.query("SELECT s.name AS system_name, s.id AS system_id, s.goal, f.name AS field_name FROM systems s JOIN fields f ON f.system_id=s.id WHERE f.id=$1",[req.params.fieldId]);
        const {system_name, system_id, system_goal, field_name} = result.rows[0];

        const siblingFieldsResult = await pool.query("SELECT name FROM fields WHERE system_id=$1 AND id <> $2 ORDER BY created_at ASC",[system_id,req.params.fieldId])
        
        const skillsResult = await pool.query("SELECT s.name, s.slug, COUNT(a.id)::int AS practice_count FROM skills s LEFT JOIN activities a ON a.skill_id = s.id WHERE s.field_id = $1 GROUP BY s.id ORDER BY s.id ASC",[req.params.fieldId]);

        const siblingFields = siblingFieldsResult.rows.map((row) => row.name);
        const existingSkills = skillsResult.rows;

        const suggestions = await suggestNextSkills({ system_name, system_goal, field_name, siblingFields, existingSkills })

        res.json({ suggestions })
    } catch (error) {
        res.status(500).json({error: error.message})
    }
})




app.listen(process.env.PORT)