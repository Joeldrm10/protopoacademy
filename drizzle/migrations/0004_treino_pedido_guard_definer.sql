ALTER FUNCTION public.treino_pedido_guard() SECURITY DEFINER;
REVOKE EXECUTE ON FUNCTION public.treino_pedido_guard() FROM public, anon, authenticated;