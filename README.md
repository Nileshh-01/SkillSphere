# SkillSphere

A skill tracking web app that shows your learning as a solar system. Each domain is a system, each field is a planet, and each skill is a moon orbiting it. Skills you haven't practiced in a while go dormant, and an AI feature suggests what to learn next.

<img width="1412" height="767" alt="Screenshot 2026-12-20 at 4 58 37 PM" src="https://github.com/user-attachments/assets/bb4aa3d1-8876-479c-93d8-092a5af5ab24" />

**Live:** https://skillsphere-ochre.vercel.app


## Features

- **Solar system view:** animated orbits with hover-to-pause and click-to-zoom into a planet
- **Practice tracking:** log practice sessions with optional notes; skills glow when active and turn dormant (dashed amber halo) when stale
- **AI next-skill suggestions:** three suggestions per field, based on your goal, sibling fields and existing skills
- **Guest mode:** explore a demo universe without signing up
- **Multiple systems:** keep separate universes for different goals (coding, design, etc.)
- **Accounts:** bcrypt-hashed passwords, JWT sessions in `httpOnly` cookies, and every query scoped to the logged-in user

## Tech Stack

| Layer | Tools |
| :--- | :--- |
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express |
| Database | PostgreSQL (Supabase), `pg` |
| Auth | `bcrypt`, `jsonwebtoken` |
| AI | Gemini API (structured JSON output) |
| Deployment | Vercel |

## Database

Five tables, UUID primary keys:

- `users`: name, email, password_hash
- `systems`: name, slug, goal, user_id
- `fields`: name, slug, color, system_id
- `skills`: name, slug, field_id
- `activities`: skill_id, note, practiced_at

Dormancy is calculated from the latest `practiced_at` per skill, not stored.

## AI Suggestions

`POST /api/fields/:fieldId/suggestions` asks Gemini for three suggestions (`name`, `tier`, `reason`) using a JSON response schema. It falls back through three models with a 12-second timeout on each, and returns a `503` with a retry message if all of them fail. The API key stays on the server.

## Run Locally

**Requirements:** Node.js, a PostgreSQL database (local or Supabase), and a Gemini API key.

```bash
git clone https://github.com/Nileshh-01/SkillSphere.git
cd SkillSphere

cd server && npm install
cd ../client && npm install
```

Create the tables from `server/schema.sql`, then create `server/.env`:

```env
PORT=4000
CLIENT_URL=http://localhost:5173
DATABASE_URL=postgresql://user:password@host:port/database
JWT_SECRET=a_long_random_string
GEMINI_API_KEY=your_key
```

Run the backend and frontend in two terminals:

```bash
cd server && node server.js
cd client && npm run dev
```

Open http://localhost:5173.

## Deployment

Deployed as a single Vercel project (Services), so the React app and the Express API share one domain. This keeps the auth cookie same-origin. Set `DATABASE_URL` (use Supabase's pooler URL), `JWT_SECRET` and `GEMINI_API_KEY` in the Vercel environment variables.

