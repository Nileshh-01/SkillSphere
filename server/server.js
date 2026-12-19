import express from "express";
import "dotenv/config"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken";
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


// SYSTEMS
app.get("/api/systems",  requireAuth, async (req,res)=>{
    try {
        const result = await pool.query("SELECT * FROM systems s WHERE user_id = $1 ORDER BY s.created_at ASC",[req.userId]);
        res.json(result.rows);
    } catch (error) {
        console.log(error);
        res.status(500).json({error: error.message})
    }
})

app.post("/api/systems",  requireAuth, async (req,res)=>{
    try {
        const goal = req.body.goal;
        const name = req.body.name;
        if(!name) return res.status(400).json({error: "Enter name and goal"});
    
        const slug = name.trim().toLowerCase().replace(/\s+/g,"-");

        const result = await pool.query("INSERT INTO systems (name,slug,goal,user_id) VALUES ($1,$2,$3,$4) RETURNING *",[name,slug,goal,req.userId]);
        res.status(201).json(result.rows[0]);
    } catch (error) {
        if (error.code === "23505") return res.status(409).json({error: "System already exists"});

        console.log(error);
        res.status(500).json({error: error.message})
    }
})

app.delete("/api/systems/:id", requireAuth, async (req,res)=>{
    try {
        const result = await pool.query("DELETE FROM systems WHERE id=$1 AND user_id=$2 RETURNING *",[req.params.id, req.userId]);

        if(result.rowCount==0) res.status(404).json({error: "System not found"});
        else res.json({deleted: result.rows[0]})
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: error.message });
    }
})


//Fields
app.get("/api/systems/:systemId/fields", requireAuth, async (req,res)=>{
    try {
        const result = await pool.query("SELECT f.* FROM fields f JOIN systems s ON f.system_id=s.id WHERE f.system_id = $1 AND s.user_id = $2 ORDER BY f.created_at ASC",[req.params.systemId,req.userId]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({error: error.message})
    }
})

app.post("/api/systems/:systemId/fields", requireAuth, async (req,res)=>{
    try {
        const {name, color} = req.body
        if(!name) return res.status(400).json({error: "Name is required!"})

        const slug = name.toLowerCase().trim().replace(/\s+/g,"-")
        const result = await pool.query("INSERT INTO fields (slug, name, color, system_id) SELECT $1, $2, $3, s.id FROM systems s WHERE s.id = $4 AND s.user_id = $5 RETURNING *",[slug,name.trim(),color || "#38bdf8", req.params.systemId, req.userId])

        if (result.rowCount == 0) return res.status(404).json({ error: "System not found" });
        res.status(201).json(result.rows[0])
    } catch (error) {
        if(error.code=="23505"){
            res.status(409).json({ error: "C'mon that field already exists, you can be more creative" });
        }else{
            res.status(500).json({ error: error.message })
        }
    }
})

app.delete("/api/fields/:id", requireAuth, async(req,res)=>{
    try {
        const result = await pool.query("DELETE FROM fields f USING systems s WHERE f.id=$1 AND f.system_id = s.id AND s.user_id=$2 RETURNING f.*",[req.params.id, req.userId])

        if(result.rowCount==0) res.status(404).json({error: "Field not found"});
        else res.json({deleted: result.rows[0]})
        
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
})


//Skills
app.get("/api/fields/:fieldId/skills", requireAuth, async(req,res)=>{
    try {
        const {fieldId} = req.params;
        const result = await pool.query(`SELECT sk.*, MAX(a.practiced_at) AS last_practiced_at, COUNT(a.id)::int AS practice_count FROM skills sk
            JOIN fields f ON f.id = sk.field_id
            JOIN systems sys ON sys.id = f.system_id
            LEFT JOIN activities a ON a.skill_id = sk.id
            WHERE sk.field_id = $1 AND sys.user_id = $2
            GROUP BY sk.id
            ORDER BY sk.id ASC`,[fieldId,req.userId]);
        res.json(result.rows)
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
    
})

app.post("/api/fields/:fieldId/skills", requireAuth, async(req,res)=>{
    try {
        const {fieldId} = req.params;
        const { name } = req.body || {};
        if(!name) return res.status(400).json({error: "Name is required!"})

        const slug = name.toLowerCase().trim().replace(/\s+/g,"-")
        const result = await pool.query("INSERT INTO skills (field_id,slug,name) SELECT f.id,$2,$3 FROM fields f JOIN systems s ON s.id = f.system_id WHERE f.id = $1 AND s.user_id = $4 RETURNING *",[fieldId, slug, name.trim(), req.userId]);

        if(result.rowCount==0) return res.status(404).json({error: "Skill not found"});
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

//activities
app.post("/api/skills/:skillId/activities", requireAuth, async (req, res) => {
  const { skillId } = req.params;
  const { note = null } = req.body || {};

  try {
    const result = await pool.query(
      `INSERT INTO activities (skill_id, note) SELECT sk.id, $2 
        FROM skills sk JOIN fields f ON sk.field_id = f.id
        JOIN systems s ON s.id = f.system_id
        WHERE sk.id=$1 AND s.user_id=$3
        RETURNING *`,
      [skillId, note, req.userId]
    );

    if(result.rowCount==0) return res.status(404).json({error: "Skill not found"});
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to log practice" });
  }
});


// ai suggestions
app.post("/api/fields/:fieldId/suggestions",  requireAuth, async(req,res)=>{
    try {
        const result = await pool.query("SELECT s.name AS system_name, s.id AS system_id, s.goal AS system_goal, f.name AS field_name FROM systems s JOIN fields f ON f.system_id=s.id WHERE f.id=$1 AND s.user_id=$2",[req.params.fieldId,req.userId]);

        if (result.rowCount === 0) return res.status(404).json({ error: "Field not found" })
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


//User verification

//signup
const SALT_ROUNDS = 12;

const setAuthCookie = (res, userId) => {
  const token = jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: "7d",
  });

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

app.post("/api/auth/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ error: "Name, email, and password are required." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name.trim(), normalizedEmail, passwordHash]
    );

    const user = result.rows[0];
    setAuthCookie(res, user.id);
    res.status(201).json({ user });

  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "An account with this email already exists." });
    }
    console.error("Signup error:", error);
    res.status(500).json({ error: "Could not create account." });
  }
});

//login
app.post("/api/auth/login", async(req,res)=>{
    try {
        const { email, password } = req.body || {};
        if (!email?.trim() || !password) {
            return res.status(400).json({ error: "Email and password are required." });
        }

        const result = await pool.query("SELECT id, name, email, password_hash FROM users WHERE email = $1", [email.trim().toLowerCase()]);
        const user = result.rows[0];

        if (!user) {
            return res.status(401).json({ error: "Invalid email or password." });
        }

        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) {
            return res.status(401).json({ error: "Invalid email or password." });
        }

        setAuthCookie(res, user.id);
        res.json({ user: { id: user.id, name: user.name, email: user.email } });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ error: "Could not log in." });
    }
})

app.get("/api/auth/me", async (req, res) => {
  const token = req.cookies?.token;
  if (!token) return res.json({ user: null });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
    const result = await pool.query("SELECT id, name, email, created_at FROM users WHERE id = $1", [payload.sub]);
    res.json({ user: result.rows[0] || null });

  } catch {
    res.json({ user: null });
  }
});

// LOGOUT
app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
  res.json({ message: "Logged out" });
});

if (!process.env.VERCEL) {
  app.listen(process.env.PORT || 4000, () => {
    console.log(`Server running on port ${process.env.PORT || 4000}`);
  });
}

export default app;