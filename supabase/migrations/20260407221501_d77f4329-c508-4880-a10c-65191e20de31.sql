
DROP POLICY "Subscribers can update own subscription" ON public.newsletter_subscribers;
-- Newsletter update is handled by admin only or via edge function
CREATE POLICY "Admins can update subscribers" ON public.newsletter_subscribers FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));
