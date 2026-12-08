CREATE TABLE eco_products (
  id text PRIMARY KEY,
  name text NOT NULL,
  short_name text NOT NULL,
  description text NOT NULL,
  application text NOT NULL,
  height integer NOT NULL CHECK (height BETWEEN 1 AND 10000),
  width integer NOT NULL CHECK (width BETWEEN 1 AND 10000),
  depth integer NOT NULL CHECK (depth BETWEEN 1 AND 10000),
  material text NOT NULL,
  density integer NOT NULL CHECK (density BETWEEN 1 AND 10000),
  handles text NOT NULL,
  retail numeric(8,2) NOT NULL CHECK (retail > 0 AND retail <= 100000),
  wholesale numeric(8,2) NOT NULL CHECK (wholesale > 0 AND wholesale <= retail),
  published boolean NOT NULL DEFAULT false,
  position bigint NOT NULL,
  version integer NOT NULL DEFAULT 0
);
CREATE INDEX eco_products_position ON eco_products (position, id);

CREATE TABLE eco_product_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id text REFERENCES eco_products(id) ON DELETE CASCADE,
  label text NOT NULL,
  position bigint NOT NULL,
  is_main boolean NOT NULL DEFAULT false,
  legacy_src text,
  mime text,
  bytes bytea,
  CHECK (NOT is_main OR product_id IS NOT NULL),
  CHECK ((legacy_src IS NOT NULL AND mime IS NULL AND bytes IS NULL)
      OR (legacy_src IS NULL AND mime IN ('image/jpeg','image/png','image/webp') AND mime IS NOT NULL
          AND bytes IS NOT NULL AND octet_length(bytes) BETWEEN 1 AND 3145728))
);
CREATE INDEX eco_product_photos_position ON eco_product_photos (product_id, position, id);
CREATE UNIQUE INDEX eco_product_photos_main ON eco_product_photos (product_id) WHERE is_main;

INSERT INTO eco_products (id, name, short_name, description, application, height, width, depth, material, density, handles, retail, wholesale, published, position)
SELECT p.id,
       coalesce(c.fields->>(p.id||'.name'),p.name),
       coalesce(c.fields->>(p.id||'.short'),p.short_name),
       coalesce(c.fields->>(p.id||'.description'),p.description),
       coalesce(c.fields->>(p.id||'.use'),p.application),
       p.height,p.width,p.depth,'Крафт-бумага',115,p.handles,
       coalesce((c.fields->>(p.id||'.price0'))::numeric,p.retail),
       coalesce((c.fields->>(p.id||'.price1'))::numeric,p.wholesale),true,p.position
FROM eco_content c CROSS JOIN (VALUES
  ('small','Маленький с ручками','Маленький','Крафт-бумага 115 г/м², кручёные бумажные ручки','Кофейни, кондитерские, косметика, аксессуары и подарки.',280,240,140,'Кручёные бумажные',10.2,9.5,1),
  ('plain','Маленький без ручек','Маленький без ручек','Крафт-бумага 115 г/м², устойчивое прямоугольное дно','Фастфуд, выпечка, еда навынос и доставка.',280,240,140,'',9.2,8.5,2),
  ('medium','Средний с ручками','Средний','Крафт-бумага 115 г/м², кручёные бумажные ручки','Магазины одежды, бутики, книжные, аптеки и ланч-боксы.',350,260,150,'Кручёные бумажные',10.5,9.8,3),
  ('large','Большой с ручками','Большой','Крафт-бумага 115 г/м², кручёные бумажные ручки','Доставка еды, супермаркеты, обувь и крупные покупки.',370,310,180,'Кручёные бумажные',10.8,10.1,4)
) AS p(id,name,short_name,description,application,height,width,depth,handles,retail,wholesale,position) WHERE c.id=1;

-- The old shared album did not identify which of the three handled sizes it depicts.
INSERT INTO eco_product_photos (product_id,label,position,is_main,legacy_src)
SELECT CASE WHEN g.kind='plain' THEN 'plain' END,
       coalesce(c.fields->>(g.kind||'.'||a.angle||'.label'), a.label),a.position,g.kind='plain' AND a.position=1,
       coalesce(c.fields->>(g.kind||'.'||a.angle||'.src'), '/assets/'||g.kind||'-'||a.angle||'.jpg')
FROM eco_content c CROSS JOIN (VALUES ('plain'),('handles')) AS g(kind)
CROSS JOIN LATERAL (VALUES ('overview','Общий вид',1),('front','Спереди',2),('side','Сбоку',3),
  ('detail',CASE WHEN g.kind='plain' THEN 'Край пакета' ELSE 'Кручёные ручки' END,4)) AS a(angle,label,position)
WHERE c.id=1;

UPDATE eco_content SET fields=fields-'sizes.title', version=version+1
WHERE id=1 AND fields->>'sizes.title'='Четыре вида пакетов';
UPDATE eco_content SET fields=fields-'hero.description', version=version+1
WHERE id=1 AND fields->>'hero.description'='Собственный цех в Кыргызстане. Пакеты с кручёными ручками и без ручек из крафт-бумаги плотностью 115 г/м². Розница, опт и долгосрочные поставки для крупного бизнеса.';
UPDATE eco_content SET fields=fields-'faq.4.a', version=version+1
WHERE id=1 AND fields->>'faq.4.a'='Все наши пакеты — с ручками и без ручек — изготавливаются из крафт-бумаги плотностью 115 г/м².';
