CREATE TABLE IF NOT EXISTS eco_analytics_collection (
  id integer PRIMARY KEY CHECK (id = 1),
  started timestamptz NOT NULL
);

CREATE OR REPLACE FUNCTION eco_note_analytics_start() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM eco_analytics_collection WHERE id = 1 AND started <= NEW.started) THEN
    INSERT INTO eco_analytics_collection (id, started) VALUES (1, NEW.started)
    ON CONFLICT (id) DO UPDATE SET started = EXCLUDED.started
    WHERE EXCLUDED.started < eco_analytics_collection.started;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER eco_analytics_start_after_visit
AFTER INSERT ON eco_visits FOR EACH ROW EXECUTE FUNCTION eco_note_analytics_start();

INSERT INTO eco_analytics_collection (id, started)
SELECT 1, started FROM eco_visits ORDER BY started LIMIT 1
ON CONFLICT (id) DO UPDATE SET started = EXCLUDED.started
WHERE EXCLUDED.started < eco_analytics_collection.started;
