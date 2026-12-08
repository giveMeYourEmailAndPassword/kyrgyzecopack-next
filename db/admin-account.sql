ALTER TABLE eco_admin ADD COLUMN IF NOT EXISTS username text NOT NULL DEFAULT 'admin';
ALTER TABLE eco_admin ADD COLUMN IF NOT EXISTS email text;
CREATE TABLE IF NOT EXISTS eco_admin_links (
  digest text PRIMARY KEY,
  purpose text NOT NULL CHECK (purpose IN ('verify-email', 'reset-password')),
  email text NOT NULL,
  expires_at timestamptz NOT NULL
);
