-- Fix linter warnings
REVOKE SELECT ON public.score_cache FROM authenticated;

-- Restrict community_reports UPDATE to incrementing report_count on own reports OR limit to service_role
DROP POLICY "Authenticated users can update reports" ON public.community_reports;
-- Updates to existing reports (incrementing count) happen via server function with service_role

-- Restrict SECURITY DEFINER function execution to only the trigger context
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;