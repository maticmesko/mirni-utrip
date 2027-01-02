-- Ista vsebina v več izvedbah (glas in dolžina), rutine iz posameznih vaj in videz dihalne vaje.
ALTER TABLE public.content_items
  ADD COLUMN IF NOT EXISTS code text,
  ADD COLUMN IF NOT EXISTS breath_style text;
CREATE UNIQUE INDEX IF NOT EXISTS content_items_code_key ON public.content_items (code);

CREATE TABLE IF NOT EXISTS public.content_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id uuid NOT NULL REFERENCES public.content_items(id) ON DELETE CASCADE,
  voice text NOT NULL CHECK (voice IN ('marjeta', 'matic')),
  length text NOT NULL CHECK (length IN ('kratka', 'srednja', 'dolga')),
  media_url text NOT NULL,
  duration_seconds integer NOT NULL CHECK (duration_seconds > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (content_id, voice, length)
);

CREATE TABLE IF NOT EXISTS public.exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  title text NOT NULL,
  cue text,
  instructor text,
  media_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.routine_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id uuid NOT NULL REFERENCES public.content_items(id) ON DELETE CASCADE,
  position integer NOT NULL CHECK (position > 0),
  exercise_id uuid NOT NULL REFERENCES public.exercises(id) ON DELETE RESTRICT,
  seconds integer NOT NULL DEFAULT 40 CHECK (seconds BETWEEN 5 AND 600),
  rest_seconds integer NOT NULL DEFAULT 10 CHECK (rest_seconds BETWEEN 0 AND 120),
  UNIQUE (content_id, position)
);
CREATE INDEX IF NOT EXISTS routine_steps_exercise_idx ON public.routine_steps (exercise_id);

-- Poti do datotek in sestavo rutin bere strežnik s svojim ključem; neposredno jih ureja samo skrbnik.
ALTER TABLE public.content_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routine_steps ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.content_variants, public.exercises, public.routine_steps FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.content_variants, public.exercises, public.routine_steps TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.content_variants, public.exercises, public.routine_steps TO authenticated;
CREATE POLICY "variants admin" ON public.content_variants FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "exercises admin" ON public.exercises FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "routine steps admin" ON public.routine_steps FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Vsebina je pripravljena, ko ima vsaj eno izvedbo; rutina šele, ko imajo posnetek vse njene vaje.
CREATE OR REPLACE FUNCTION public.osvezi_vsebino(_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v record; r record;
BEGIN
  SELECT media_url, duration_seconds INTO v FROM public.content_variants WHERE content_id = _id
    ORDER BY array_position(ARRAY['kratka', 'srednja', 'dolga'], length), voice LIMIT 1;
  UPDATE public.content_items SET media_url = v.media_url,
    duration_minutes = CASE WHEN v.media_url IS NULL THEN duration_minutes ELSE greatest(1, round(v.duration_seconds / 60.0))::int END
    WHERE id = _id AND media_type <> 'routine' AND (v.media_url IS NOT NULL OR code IS NOT NULL);
  SELECT count(*) AS n, count(nullif(trim(e.media_url), '')) AS m, sum(s.seconds + s.rest_seconds) AS t INTO r
    FROM public.routine_steps s JOIN public.exercises e ON e.id = s.exercise_id WHERE s.content_id = _id;
  UPDATE public.content_items SET media_url = CASE WHEN r.n > 0 AND r.n = r.m THEN 'rutina' END,
    duration_minutes = CASE WHEN r.n > 0 THEN greatest(1, round(r.t / 60.0))::int ELSE duration_minutes END
    WHERE id = _id AND media_type = 'routine';
END $$;
REVOKE ALL ON FUNCTION public.osvezi_vsebino(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.t_osvezi_vsebino() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE x uuid;
BEGIN
  IF TG_TABLE_NAME = 'exercises' THEN
    FOR x IN SELECT DISTINCT content_id FROM public.routine_steps WHERE exercise_id = NEW.id LOOP
      PERFORM public.osvezi_vsebino(x);
    END LOOP;
  ELSE
    IF TG_OP <> 'INSERT' THEN PERFORM public.osvezi_vsebino(OLD.content_id); END IF;
    IF TG_OP <> 'DELETE' THEN PERFORM public.osvezi_vsebino(NEW.content_id); END IF;
  END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.t_osvezi_vsebino() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER variants_osvezi AFTER INSERT OR UPDATE OR DELETE ON public.content_variants FOR EACH ROW EXECUTE FUNCTION public.t_osvezi_vsebino();
CREATE TRIGGER steps_osvezi AFTER INSERT OR UPDATE OR DELETE ON public.routine_steps FOR EACH ROW EXECUTE FUNCTION public.t_osvezi_vsebino();
CREATE TRIGGER exercises_osvezi AFTER UPDATE OF media_url ON public.exercises FOR EACH ROW EXECUTE FUNCTION public.t_osvezi_vsebino();
