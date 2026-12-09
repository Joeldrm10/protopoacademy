CREATE OR REPLACE FUNCTION public.block_closed_autumn_registrations()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.tipo = 'footcamp' AND NEW.edicao = 'outono-2026' THEN
    RAISE EXCEPTION 'As inscrições para o Footcamp Outono 2026 estão encerradas.';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER block_closed_autumn_registrations BEFORE INSERT ON public.marcacoes
FOR EACH ROW EXECUTE FUNCTION public.block_closed_autumn_registrations();