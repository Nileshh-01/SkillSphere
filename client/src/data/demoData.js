export const DEMO_STORAGE_KEY = "skillsphere_demo_v1";

const daysAgo = (days) =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

export const toSlug = (name) => name.toLowerCase().trim().replace(/\s+/g, "-");

export const createInitialDemoData = () => ({
  systems: [
    {
      id: "demo-sys-web",
      name: "Full-Stack Web",
      slug: "full-stack-web",
      goal: "Build and ship production full-stack apps",
      created_at: daysAgo(45),
    },
  ],
  fields: [
    {
      id: "demo-field-fe",
      system_id: "demo-sys-web",
      name: "Frontend",
      slug: "frontend",
      color: "#38bdf8",
      created_at: daysAgo(45),
    },
    {
      id: "demo-field-be",
      system_id: "demo-sys-web",
      name: "Backend",
      slug: "backend",
      color: "#a78bfa",
      created_at: daysAgo(40),
    },
    {
      id: "demo-field-db",
      system_id: "demo-sys-web",
      name: "Databases",
      slug: "databases",
      color: "#34d399",
      created_at: daysAgo(35),
    },
  ],
  skills: [
    {
      id: "demo-sk-react",
      field_id: "demo-field-fe",
      name: "React",
      slug: "react",
      practice_count: 14,
      last_practiced_at: daysAgo(1),
    },
    {
      id: "demo-sk-tw",
      field_id: "demo-field-fe",
      name: "Tailwind CSS",
      slug: "tailwind-css",
      practice_count: 9,
      last_practiced_at: daysAgo(6),
    },
    {
      id: "demo-sk-css",
      field_id: "demo-field-fe",
      name: "CSS Grid",
      slug: "css-grid",
      practice_count: 3,
      last_practiced_at: daysAgo(38), 
    },
    {
      id: "demo-sk-express",
      field_id: "demo-field-be",
      name: "Express.js",
      slug: "express-js",
      practice_count: 11,
      last_practiced_at: daysAgo(2),
    },
    {
      id: "demo-sk-jwt",
      field_id: "demo-field-be",
      name: "JWT Auth",
      slug: "jwt-auth",
      practice_count: 2,
      last_practiced_at: daysAgo(12),
    },
    {
      id: "demo-sk-sql",
      field_id: "demo-field-db",
      name: "PostgreSQL",
      slug: "postgresql",
      practice_count: 6,
      last_practiced_at: daysAgo(4),
    },
    {
      id: "demo-sk-idx",
      field_id: "demo-field-db",
      name: "Indexing",
      slug: "indexing",
      practice_count: 0,
      last_practiced_at: null, 
    },
  ],
});

// Sample suggestions 
const DEMO_SUGGESTIONS_BY_SLUG = {
  frontend: [
    {
      name: "TypeScript",
      tier: "core",
      reason: "Adds static typing to React props and API responses.",
    },
    {
      name: "React Query",
      tier: "core",
      reason: "Simplifies server state caching, retries, and loading states.",
    },
    {
      name: "Accessibility",
      tier: "foundation",
      reason: "Makes interactive UIs keyboard- and screen-reader-friendly.",
    },
  ],
  backend: [
    {
      name: "Rate Limiting",
      tier: "core",
      reason: "Protects auth and AI routes from bursts and abuse.",
    },
    {
      name: "Input Validation",
      tier: "foundation",
      reason: "Catches malformed payloads cleanly before hitting SQL.",
    },
    {
      name: "Redis Caching",
      tier: "advanced",
      reason: "Cuts repeated database reads on high-traffic endpoints.",
    },
  ],
  databases: [
    {
      name: "Query Plans",
      tier: "core",
      reason: "Uses EXPLAIN ANALYZE to spot slow sequential scans.",
    },
    {
      name: "Migrations",
      tier: "foundation",
      reason: "Keeps schema changes versioned and repeatable across environments.",
    },
    {
      name: "Transactions",
      tier: "core",
      reason: "Groups multi-table writes so partial failures roll back cleanly.",
    },
  ],
};

export const getDemoSuggestions = (fieldSlug, existingSkills = []) => {
  const existingSlugs = new Set(existingSkills.map((s) => s.slug));
  const pool = DEMO_SUGGESTIONS_BY_SLUG[fieldSlug] || [
    {
      name: "Core Concepts",
      tier: "foundation",
      reason: "Build a strong mental model before tackling tooling.",
    },
    {
      name: "Mini Project",
      tier: "core",
      reason: "Lock in fundamentals by shipping a small working demo.",
    },
    {
      name: "Testing",
      tier: "advanced",
      reason: "Verify edge cases once the main workflow feels natural.",
    },
  ];

  return pool.filter((item) => !existingSlugs.has(toSlug(item.name)));
};

export const loadDemoData = () => {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return createInitialDemoData();
    const parsed = JSON.parse(raw);
    if (
      Array.isArray(parsed?.systems) &&
      Array.isArray(parsed?.fields) &&
      Array.isArray(parsed?.skills)
    ) {
      return parsed;
    }
  } catch {
    // Fall back to fresh seed data if storage is unavailable or corrupted
  }
  return createInitialDemoData();
};