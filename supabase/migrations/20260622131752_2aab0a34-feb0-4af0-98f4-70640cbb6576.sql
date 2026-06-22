
CREATE POLICY "media_public_read" ON storage.objects FOR SELECT USING (bucket_id IN ('donation-media','avatars'));
CREATE POLICY "media_auth_upload" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id IN ('donation-media','avatars') AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "media_owner_update" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id IN ('donation-media','avatars') AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "media_owner_delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id IN ('donation-media','avatars') AND (storage.foldername(name))[1] = auth.uid()::text);
