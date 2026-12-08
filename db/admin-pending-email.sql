ALTER TABLE eco_admin ADD COLUMN pending_email text;

UPDATE eco_admin SET pending_email=(
  SELECT email FROM eco_admin_links WHERE purpose='verify-email' AND expires_at > now()
  ORDER BY expires_at DESC LIMIT 1
) WHERE id=1;
