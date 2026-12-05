CREATE TABLE IF NOT EXISTS eco_admin (
  id integer PRIMARY KEY CHECK (id = 1), salt text NOT NULL, digest text NOT NULL
);
CREATE TABLE IF NOT EXISTS eco_sessions (
  digest text PRIMARY KEY, expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS eco_login_limits (
  bucket text PRIMARY KEY, attempts integer NOT NULL, until_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS eco_content (
  id integer PRIMARY KEY CHECK (id = 1), fields jsonb NOT NULL DEFAULT '{}', version integer NOT NULL DEFAULT 0
);
INSERT INTO eco_content (id) VALUES (1) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS eco_visits (
  id uuid PRIMARY KEY, started timestamptz NOT NULL DEFAULT now(),
  source text NOT NULL, medium text NOT NULL, campaign text NOT NULL, referrer text NOT NULL,
  country text NOT NULL, city text NOT NULL, device text NOT NULL
);
ALTER TABLE eco_visits DROP COLUMN IF EXISTS visitor;
CREATE INDEX IF NOT EXISTS eco_visits_started ON eco_visits(started);
CREATE TABLE IF NOT EXISTS eco_clicks (
  id uuid PRIMARY KEY, visit uuid NOT NULL REFERENCES eco_visits(id) ON DELETE CASCADE,
  placement text NOT NULL, clicked timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS eco_clicks_visit ON eco_clicks(visit);
