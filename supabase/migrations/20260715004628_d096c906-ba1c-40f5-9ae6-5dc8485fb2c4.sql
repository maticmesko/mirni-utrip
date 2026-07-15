
-- Storage policies for content-media bucket
-- Only admins can upload/update/delete/list files; downloads happen through signed URLs (which bypass RLS).
CREATE POLICY "content-media admin read"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'content-media' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "content-media admin insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'content-media' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "content-media admin update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'content-media' AND public.has_role(auth.uid(), 'admin'))
  WITH CHECK (bucket_id = 'content-media' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "content-media admin delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'content-media' AND public.has_role(auth.uid(), 'admin'));
