ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS onboarding_answers jsonb,
  ADD COLUMN IF NOT EXISTS journal_consent_at timestamptz,
  ADD COLUMN IF NOT EXISTS ai_consent_at timestamptz;

ALTER TABLE public.mood_checkins
  ADD COLUMN IF NOT EXISTS energy smallint CHECK (energy BETWEEN 0 AND 9),
  ADD COLUMN IF NOT EXISTS pleasantness smallint CHECK (pleasantness BETWEEN 0 AND 9),
  ADD COLUMN IF NOT EXISTS control smallint CHECK (control BETWEEN 0 AND 10),
  ADD COLUMN IF NOT EXISTS support smallint CHECK (support BETWEEN 0 AND 10),
  ADD COLUMN IF NOT EXISTS note text CHECK (char_length(note) <= 500);

ALTER TABLE public.content_items
  ADD COLUMN IF NOT EXISTS subtitle text,
  ADD COLUMN IF NOT EXISTS needs smallint[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS day_parts text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS image_key text,
  ADD COLUMN IF NOT EXISTS breath_pattern smallint[];

CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text CHECK (char_length(comment) <= 400),
  display_name text CHECK (char_length(display_name) <= 40),
  place text CHECK (char_length(place) <= 60),
  consent_public boolean NOT NULL DEFAULT false,
  approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reviews self insert" ON public.reviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND approved = false);
CREATE POLICY "reviews read" ON public.reviews FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "reviews admin update" ON public.reviews FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Daily message limit for the AI companion. Conversations are not stored.
CREATE TABLE public.cara_usage (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL DEFAULT current_date,
  messages integer NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);
GRANT ALL ON public.cara_usage TO service_role;
ALTER TABLE public.cara_usage ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.porabi_caro(_user_id uuid, _meja integer) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
  INSERT INTO public.cara_usage (user_id, day, messages) VALUES (_user_id, current_date, 1)
  ON CONFLICT (user_id, day) DO UPDATE SET messages = cara_usage.messages + 1
  RETURNING messages INTO n;
  RETURN n <= _meja;
END $$;
REVOKE ALL ON FUNCTION public.porabi_caro(uuid, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.porabi_caro(uuid, integer) TO service_role;

UPDATE public.content_items c SET
  title = v.novo, description = v.opis, subtitle = v.pod, needs = v.p::smallint[], day_parts = v.d::text[], image_key = v.s, breath_pattern = v.v::smallint[]
FROM (VALUES
  ('5 minut za umiritev','5 minut za umiritev','Kratka vodena meditacija za hitro umiritev.','Vodena meditacija','{0,2}','{zora,dan,vecer}','gozd',NULL),
  ('Jutranja afirmacija','Jutranja afirmacija','Začni dan s prijazno mislijo.','Vodena vaja','{3,5}','{zora}','zora',NULL),
  ('Dihanje 4-7-8','Dihanje 4-7-8','Vdihni štiri sekunde, zadrži sedem, izdihuj osem.','Dihalna vaja','{2,0,1,4}','{dan,vecer,noc}',NULL,'{4,7,8,0}'),
  ('Grounding vaja 5-4-3-2-1','Vaja petih čutov','S petimi čuti se vrneš v ta trenutek.','Vodena vaja','{2,4}','{dan}','praprot',NULL),
  ('Box breathing 4-4-4-4','Kvadratno dihanje','Vdih, premor, izdih in premor, vsakič štiri sekunde.','Dihalna vaja','{4,0}','{dan}',NULL,'{4,4,4,4}'),
  ('Meditacija za tesnobo','Meditacija ob tesnobi','Nežna meditacija, ko te stiska tesnoba.','Vodena meditacija','{2}','{dan,vecer}','morje',NULL),
  ('Meditacija samosočutja','Sočutje do sebe','Nekaj minut prijaznosti do sebe.','Vodena meditacija','{5}','{vecer}','praprot',NULL),
  ('Body scan za sprostitev','Sprostitev celega telesa','Od stopal do glave postopoma sprostiš telo.','Vodena meditacija','{0,1}','{dan,vecer}','travnik',NULL),
  ('Večerna sprostitev','Večerna sprostitev','Miren glas te popelje v spanec.','Vodena meditacija','{0,1}','{vecer}','vecer',NULL),
  ('Pomiritev pred spanjem','Umiritev pred spanjem','Umirjena meditacija, po kateri lažje zaspiš.','Vodena meditacija','{1,2}','{vecer,noc}','noc',NULL),
  ('Globok spanec','Globok spanec','Dolga sprostitev za miren spanec.','Vodena sprostitev','{1}','{noc}','gora',NULL),
  ('Jutranja joga za energijo','Jutranja joga','Kratka vadba za dober začetek dneva.','Gibanje','{3}','{zora}','travnik',NULL),
  ('Raztezanje za vrat in ramena','Vrat in ramena','Razgibaj se po dolgem sedenju.','Gibanje','{0,3}','{dan}','gore',NULL),
  ('Dnevnik hvaležnosti','Dnevnik hvaležnosti','Zapiši, kaj je bilo danes lepega.','Zapis','{5}','{vecer}','vecer',NULL),
  ('Zvok dežja','Dež','Enakomeren dež za spanje ali zbranost.','Zvok','{1,4}','{noc}','gozd',NULL),
  ('Zvok gozda','Gozd','Ptice in šelestenje listja.','Zvok','{0,4,5}','{dan}','praprot',NULL),
  ('Beli šum','Beli šum','Enakomeren šum, ki zakrije druge zvoke.','Zvok','{4,1}','{noc}','gore',NULL),
  ('Zvok oceana','Šum morja','Mirno valovanje morja.','Zvok','{1,5}','{noc}','morje',NULL),
  ('Nočno vzdušje','Nočni zvoki','Tihi zvoki narave ponoči.','Zvok','{1}','{noc}','gora',NULL),
  ('Kamin','Kamin','Prasketanje ognja v kaminu.','Zvok','{5}','{vecer}','vecer',NULL),
  ('Mehki klavir','Nežni klavir','Počasne klavirske melodije.','Zvok','{4,5}','{vecer}','gore',NULL)
) AS v(staro, novo, opis, pod, p, d, s, v)
WHERE c.title = v.staro;

UPDATE public.content_items SET media_type = 'audio', category = 'meditacije' WHERE title = 'Vaja petih čutov';
