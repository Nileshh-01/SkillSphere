CREATE TABLE users IF NOT EXISTS(
    id UUID PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE systems ADD COLUMN user_id UUID REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE systems DROP CONSTRAINT IF EXISTS systems_slug_key;
ALTER TABLE systems ADD CONSTRAINT systems_user_slug_unique UNIQUE (user_id, slug);

CREATE TABLE IF NOT EXISTS systems(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    goal TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS fields(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    system_id UUID REFERENCES systems(id) ON DELETE CASCADE,
    slug TEXT NOT NULL,
    name TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#38bdf8',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(slug, system_id)
);


CREATE TABLE IF NOT EXISTS skills(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    field_id UUID NOT NULL REFERENCES fields(id) ON DELETE CASCADE,
    slug TEXT UNIQUE NOT NULL,
    name TEXT UNIQUE NOT NULL,
    last_practiced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(field_id,slug)
);

CREATE TABLE IF NOT EXISTS activities(
    id SERIAL PRIMARY KEY,
    skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    practiced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    note TEXT
);

CREATE INDEX IF NOT EXISTS idx_fields_system_id ON fields(system_id);
CREATE INDEX IF NOT EXISTS idx_activities_skill_id ON activities(skill_id);

