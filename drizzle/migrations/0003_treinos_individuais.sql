CREATE OR REPLACE FUNCTION public.treino_preco(_atletas int, _pack text)
RETURNS numeric LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE WHEN _atletas BETWEEN 1 AND 5 AND _pack IN ('avulso','pack5','pack10') THEN
    round((_atletas * (ARRAY[20,18,16,14,12])[_atletas]) *
      CASE _pack WHEN 'avulso' THEN 1 WHEN 'pack5' THEN 5*0.85 ELSE 10*0.80 END)
  ELSE NULL END
$$;

CREATE TABLE public.treino_pedidos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  nome_atleta text NOT NULL CHECK (length(nome_atleta) BETWEEN 2 AND 120),
  data_nascimento date NOT NULL,
  encarregado text CHECK (encarregado IS NULL OR length(encarregado) <= 120),
  telemovel text NOT NULL CHECK (length(telemovel) BETWEEN 9 AND 20),
  email text CHECK (email IS NULL OR length(email) <= 255),
  clube text CHECK (clube IS NULL OR length(clube) <= 120),
  posicoes text[] NOT NULL DEFAULT '{}',
  disponibilidade jsonb NOT NULL DEFAULT '[]',
  disponibilidade_notas text CHECK (disponibilidade_notas IS NULL OR length(disponibilidade_notas) <= 1000),
  objetivos text[] NOT NULL DEFAULT '{}',
  objetivos_texto text CHECK (objetivos_texto IS NULL OR length(objetivos_texto) <= 2000),
  atletas int CHECK (atletas IS NULL OR atletas BETWEEN 1 AND 5),
  grupo_formado text CHECK (grupo_formado IS NULL OR grupo_formado IN ('formado','informacoes')),
  pack text CHECK (pack IS NULL OR pack IN ('avulso','pack5','pack10')),
  valor_estimado numeric,
  privacidade boolean NOT NULL CHECK (privacidade),
  estado text NOT NULL DEFAULT 'novo' CHECK (estado IN ('novo','contactado','aguardar','confirmado','cancelado')),
  notas_internas text
);
GRANT INSERT ON public.treino_pedidos TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.treino_pedidos TO authenticated;
GRANT ALL ON public.treino_pedidos TO service_role;
ALTER TABLE public.treino_pedidos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Público pode enviar pedidos" ON public.treino_pedidos FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins leem pedidos" ON public.treino_pedidos FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins editam pedidos" ON public.treino_pedidos FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins apagam pedidos" ON public.treino_pedidos FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.treino_pedido_guard()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NOT public.has_role(auth.uid(),'admin') THEN
    NEW.estado := 'novo'; NEW.notas_internas := NULL;
  END IF;
  NEW.valor_estimado := public.treino_preco(NEW.atletas, NEW.pack);
  IF NEW.data_nascimento > (now() AT TIME ZONE 'Europe/Lisbon')::date - interval '18 years'
     AND coalesce(length(trim(NEW.encarregado)),0) < 2 THEN
    RAISE EXCEPTION 'Encarregado de educação obrigatório para menores';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER treino_pedido_guard BEFORE INSERT OR UPDATE ON public.treino_pedidos FOR EACH ROW EXECUTE FUNCTION public.treino_pedido_guard();

CREATE TABLE public.treino_packs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  pedido_id uuid NOT NULL REFERENCES public.treino_pedidos(id) ON DELETE CASCADE,
  descricao text,
  tipo text NOT NULL CHECK (tipo IN ('avulso','pack5','pack10')),
  atletas int NOT NULL CHECK (atletas BETWEEN 1 AND 5),
  treinos_adquiridos int NOT NULL DEFAULT 1,
  valor_total numeric NOT NULL DEFAULT 0
);
CREATE OR REPLACE FUNCTION public.treino_pack_guard()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.valor_total := public.treino_preco(NEW.atletas, NEW.tipo);
  NEW.treinos_adquiridos := CASE NEW.tipo WHEN 'avulso' THEN 1 WHEN 'pack5' THEN 5 ELSE 10 END;
  RETURN NEW;
END $$;
CREATE TRIGGER treino_pack_guard BEFORE INSERT OR UPDATE ON public.treino_packs FOR EACH ROW EXECUTE FUNCTION public.treino_pack_guard();

CREATE TABLE public.treino_sessoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  pedido_id uuid NOT NULL REFERENCES public.treino_pedidos(id) ON DELETE CASCADE,
  pack_id uuid REFERENCES public.treino_packs(id) ON DELETE SET NULL,
  data date NOT NULL,
  hora_inicio time NOT NULL,
  hora_fim time NOT NULL,
  treinador text NOT NULL,
  local text,
  observacoes text,
  estado text NOT NULL DEFAULT 'agendado' CHECK (estado IN ('agendado','realizado','cancelado','reagendado')),
  CHECK (hora_fim > hora_inicio)
);
CREATE OR REPLACE FUNCTION public.treino_sessao_guard()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE used int; total int;
BEGIN
  IF NEW.estado IN ('agendado','realizado') AND EXISTS (
    SELECT 1 FROM public.treino_sessoes s WHERE s.id <> NEW.id AND s.data = NEW.data
      AND lower(trim(s.treinador)) = lower(trim(NEW.treinador)) AND s.estado IN ('agendado','realizado')
      AND s.hora_inicio < NEW.hora_fim AND NEW.hora_inicio < s.hora_fim) THEN
    RAISE EXCEPTION 'O treinador já tem uma marcação nesse horário';
  END IF;
  IF NEW.estado = 'realizado' AND NEW.pack_id IS NOT NULL THEN
    SELECT treinos_adquiridos INTO total FROM public.treino_packs WHERE id = NEW.pack_id;
    SELECT count(*) INTO used FROM public.treino_sessoes WHERE pack_id = NEW.pack_id AND estado = 'realizado' AND id <> NEW.id;
    IF used >= total THEN RAISE EXCEPTION 'O pack já não tem treinos disponíveis'; END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER treino_sessao_guard BEFORE INSERT OR UPDATE ON public.treino_sessoes FOR EACH ROW EXECUTE FUNCTION public.treino_sessao_guard();

CREATE TABLE public.treino_pagamentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  pack_id uuid NOT NULL REFERENCES public.treino_packs(id) ON DELETE CASCADE,
  valor numeric NOT NULL CHECK (valor > 0),
  data date NOT NULL DEFAULT current_date,
  metodo text,
  notas text
);

DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['treino_packs','treino_sessoes','treino_pagamentos'] LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "Admins gerem" ON public.%I FOR ALL TO authenticated USING (public.has_role(auth.uid(),''admin'')) WITH CHECK (public.has_role(auth.uid(),''admin''))', t);
  END LOOP;
END $$;