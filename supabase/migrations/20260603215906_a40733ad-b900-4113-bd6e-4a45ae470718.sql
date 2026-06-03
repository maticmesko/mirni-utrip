
-- ===== ROLES =====
CREATE TYPE public.app_role AS ENUM ('user', 'admin');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "users view own roles" ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- ===== PROFILES =====
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  onboarding_completed BOOLEAN NOT NULL DEFAULT false,
  primary_goal TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles self view" ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "profiles self update" ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "profiles self insert" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- ===== SUBSCRIPTIONS =====
CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_type TEXT NOT NULL DEFAULT 'free',     -- free | premium_monthly | lifetime
  status TEXT NOT NULL DEFAULT 'active',      -- active | inactive | cancelled
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.subscriptions TO authenticated;
GRANT ALL ON public.subscriptions TO service_role;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sub self view" ON public.subscriptions FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "sub self insert" ON public.subscriptions FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "sub self update" ON public.subscriptions FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- ===== CONTENT =====
CREATE TABLE public.content_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  color TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.content_categories TO authenticated, anon;
GRANT ALL ON public.content_categories TO service_role;
ALTER TABLE public.content_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "categories public read" ON public.content_categories FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "categories admin write" ON public.content_categories FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.content_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  duration_minutes INT NOT NULL DEFAULT 5,
  difficulty TEXT NOT NULL DEFAULT 'Začetnik',
  is_premium BOOLEAN NOT NULL DEFAULT false,
  media_type TEXT NOT NULL DEFAULT 'audio', -- audio | video | text | breathing | sound
  media_url TEXT,
  thumbnail_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.content_items TO authenticated, anon;
GRANT ALL ON public.content_items TO service_role;
GRANT INSERT, UPDATE, DELETE ON public.content_items TO authenticated;
ALTER TABLE public.content_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "content public read" ON public.content_items FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "content admin write" ON public.content_items FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "content admin update" ON public.content_items FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "content admin delete" ON public.content_items FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- ===== FAVORITES =====
CREATE TABLE public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content_id UUID NOT NULL REFERENCES public.content_items(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, content_id)
);
GRANT SELECT, INSERT, DELETE ON public.favorites TO authenticated;
GRANT ALL ON public.favorites TO service_role;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "fav self" ON public.favorites FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ===== COMPLETED SESSIONS =====
CREATE TABLE public.completed_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content_id UUID NOT NULL REFERENCES public.content_items(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.completed_sessions TO authenticated;
GRANT ALL ON public.completed_sessions TO service_role;
ALTER TABLE public.completed_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "cs self" ON public.completed_sessions FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ===== JOURNAL =====
CREATE TABLE public.journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mood TEXT,
  gratitude TEXT,
  content TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.journal_entries TO authenticated;
GRANT ALL ON public.journal_entries TO service_role;
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "journal self" ON public.journal_entries FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ===== MOOD CHECKINS =====
CREATE TABLE public.mood_checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mood TEXT NOT NULL,
  recommended_content_id UUID REFERENCES public.content_items(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.mood_checkins TO authenticated;
GRANT ALL ON public.mood_checkins TO service_role;
ALTER TABLE public.mood_checkins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "mood self" ON public.mood_checkins FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ===== PROGRAMS =====
CREATE TABLE public.programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE,
  description TEXT,
  number_of_days INT NOT NULL DEFAULT 7,
  is_premium BOOLEAN NOT NULL DEFAULT false,
  thumbnail_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.programs TO authenticated, anon;
GRANT ALL ON public.programs TO service_role;
GRANT INSERT, UPDATE, DELETE ON public.programs TO authenticated;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "programs public read" ON public.programs FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "programs admin write" ON public.programs FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "programs admin update" ON public.programs FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "programs admin delete" ON public.programs FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.program_days (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID NOT NULL REFERENCES public.programs(id) ON DELETE CASCADE,
  day_number INT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  content_id UUID REFERENCES public.content_items(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.program_days TO authenticated, anon;
GRANT ALL ON public.program_days TO service_role;
GRANT INSERT, UPDATE, DELETE ON public.program_days TO authenticated;
ALTER TABLE public.program_days ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pd public read" ON public.program_days FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "pd admin write" ON public.program_days FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.program_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  program_id UUID NOT NULL REFERENCES public.programs(id) ON DELETE CASCADE,
  current_day INT NOT NULL DEFAULT 1,
  completed_days INT NOT NULL DEFAULT 0,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  UNIQUE (user_id, program_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.program_progress TO authenticated;
GRANT ALL ON public.program_progress TO service_role;
ALTER TABLE public.program_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pp self" ON public.program_progress FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ===== TRIGGERS =====
CREATE OR REPLACE FUNCTION public.touch_updated_at() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;
CREATE TRIGGER t_profiles_upd BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER t_sub_upd BEFORE UPDATE ON public.subscriptions FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER t_content_upd BEFORE UPDATE ON public.content_items FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER t_journal_upd BEFORE UPDATE ON public.journal_entries FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Auto-create profile + subscription + role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name) VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email,'@',1)));
  INSERT INTO public.subscriptions (user_id, plan_type, status) VALUES (NEW.id, 'free', 'active');
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ===== SEED =====
INSERT INTO public.content_categories (slug, name, color) VALUES
  ('meditacije','Meditacije','sage'),
  ('dihalne-vaje','Dihalne vaje','sage'),
  ('spanje','Spanje','blue'),
  ('raztezanje','Raztezanje','sage'),
  ('joga','Joga','sage'),
  ('zvoki','Sprostitveni zvoki','blue'),
  ('afirmacije','Afirmacije','gold'),
  ('programi','Programi','green');

INSERT INTO public.content_items (title, description, category, duration_minutes, difficulty, is_premium, media_type, is_featured) VALUES
  ('5 minut za umiritev','Kratka vodena meditacija za hitro umiritev.','meditacije',5,'Začetnik',false,'audio',true),
  ('Dihanje 4-7-8','Klasična dihalna tehnika za sprostitev.','dihalne-vaje',4,'Začetnik',false,'breathing',true),
  ('Meditacija za tesnobo','Nežna meditacija za pomiritev tesnobe.','meditacije',10,'Srednje',true,'audio',false),
  ('Večerna sprostitev','Vodena pot v miren spanec.','spanje',15,'Začetnik',true,'audio',true),
  ('Jutranja afirmacija','Začni dan s prijazno mislijo.','afirmacije',3,'Začetnik',false,'audio',false),
  ('Raztezanje za vrat in ramena','Razbremeni napetost po dolgem dnevu.','raztezanje',8,'Začetnik',true,'video',false),
  ('Zvok dežja','Pomirjajoč zvok dežja za fokus ali sprostitev.','zvoki',30,'Začetnik',false,'sound',false),
  ('Globok spanec','Dolga sprostitev za nemoten spanec.','spanje',45,'Začetnik',true,'audio',false),
  ('Meditacija samosočutja','Bodi nežen/na sam/a do sebe.','meditacije',12,'Srednje',true,'audio',false),
  ('Grounding vaja 5-4-3-2-1','Vaja za vrnitev v sedanji trenutek.','dihalne-vaje',6,'Začetnik',false,'breathing',false),
  ('Body scan za sprostitev','Sistematična sprostitev celega telesa.','meditacije',20,'Srednje',true,'audio',false),
  ('Jutranja joga za energijo','Kratka joga sekvenca za buden začetek.','joga',18,'Srednje',true,'video',false),
  ('Dnevnik hvaležnosti','Vodena vaja hvaležnosti.','afirmacije',5,'Začetnik',false,'text',false),
  ('Box breathing 4-4-4-4','Tehnika osredotočenega dihanja.','dihalne-vaje',5,'Začetnik',true,'breathing',false),
  ('Pomiritev pred spanjem','Mehka meditacija za lažji vstop v spanec.','spanje',10,'Začetnik',true,'audio',false);

INSERT INTO public.content_items (title, description, category, duration_minutes, difficulty, is_premium, media_type) VALUES
  ('Zvok gozda','Ptice in šelestenje listja.','zvoki',30,'Začetnik',false,'sound'),
  ('Zvok oceana','Mirno valovanje morja.','zvoki',30,'Začetnik',true,'sound'),
  ('Kamin','Pokajoč ogenj za topel občutek.','zvoki',30,'Začetnik',true,'sound'),
  ('Beli šum','Nevtralen šum za fokus in spanec.','zvoki',60,'Začetnik',false,'sound'),
  ('Nočno vzdušje','Tihi nočni zvoki narave.','zvoki',60,'Začetnik',true,'sound'),
  ('Mehki klavir','Nežne klavirske melodije.','zvoki',30,'Začetnik',true,'sound');

INSERT INTO public.programs (title, slug, description, number_of_days, is_premium) VALUES
  ('7 dni manj stresa','7-dni-manj-stresa','Tedenska pot k mirnejšemu vsakdanu.',7,true),
  ('7 dni boljšega spanca','7-dni-boljsega-spanca','Vsak večer korak bližje globokemu spancu.',7,true),
  ('5 dni dihalnih vaj','5-dni-dihalnih-vaj','Spoznaj moč dihanja v 5 dneh.',5,false),
  ('Začni z meditacijo','zacni-z-meditacijo','Uvodni 5-dnevni program za začetnike.',5,false),
  ('Večerna rutina','vecerna-rutina','Ustvari pomirjujoč ritual pred spanjem.',7,true);
