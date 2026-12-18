import { useState } from "react";
import { apiFetch } from "../utils/api.js";


export const Login = ({ onAuthSuccess })=>{

    const [mode, setMode] = useState("login");  // login/ signup
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const isSignup = (mode === "signup");

    const handleSubmit = async(e)=>{
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const path = isSignup? "/api/signup" : "/api/login";
            const payload = isSignup ? { name: name.trim(), email: email.trim(), password } : { email: email.trim(), password };

            const response = await apiFetchfetch(path,{
                headers: "POST",
                body: JSON.stringify(credentials)
            })
            const data = await response.json();
            
            if(response.ok){
                setError(data.error || "Authentication failed.");
                return;
            }

            onAuthSuccess(data.user);
        } catch (error) {
            console.log(error.message);
        } finally {
            setLoading(false);
        }
    }

    const toggleMode = () => {
        setMode((prev) => (prev === "login" ? "signup" : "login"));
        setError("");
    };

    return (
    <div className="relative min-h-screen w-screen overflow-hidden bg-[#060913] flex items-center justify-center px-4 text-slate-100">
      {/* Subtle sun glow in the background */}
      <div
        className="pointer-events-none absolute h-96 w-96 rounded-full opacity-20 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, #f59e0b 0%, #38bdf8 55%, transparent 75%)",
        }}
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-xl shadow-2xl">
        <div className="mb-7 text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-amber-300/80">
            SkillSphere
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white">
            {isSignup ? "Create your universe" : "Welcome back"}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {isSignup
              ? "Sign up to map your skills and build roadmaps."
              : "Log in to resume your solar systems."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium uppercase tracking-[0.16em] text-slate-400">
                Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nilesh"
                autoComplete="name"
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:bg-white/[0.07] focus:outline-none transition-colors"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium uppercase tracking-[0.16em] text-slate-400">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:bg-white/[0.07] focus:outline-none transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium uppercase tracking-[0.16em] text-slate-400">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              autoComplete={isSignup ? "new-password" : "current-password"}
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:bg-white/[0.07] focus:outline-none transition-colors"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-sky-400 py-2.5 text-sm font-semibold text-slate-950 transition-all hover:brightness-110 active:scale-[0.99] cursor-pointer disabled:opacity-50"
            style={{ boxShadow: "0 0 24px rgba(56, 189, 248, 0.35)" }}
          >
            {loading
              ? isSignup
                ? "Creating account..."
                : "Signing in..."
              : isSignup
                ? "Create Account"
                : "Sign In"}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-400">
          {isSignup ? "Already have an account?" : "New to SkillSphere?"}{" "}
          <button
            type="button"
            onClick={toggleMode}
            className="font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
          >
            {isSignup ? "Sign in" : "Create one"}
          </button>
        </div>
      </div>
    </div>
  );
}