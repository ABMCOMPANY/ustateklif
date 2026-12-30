INSERT INTO auth.users(id,email,raw_user_meta_data) VALUES
  ('2e687688-b840-4fc3-88fe-2ad8d206b716','nex016-customer@example.invalid','{"name":"Synthetic customer"}'),
  ('994f3165-3682-47a5-86a4-85cda75353b7','nex016-expert@example.invalid','{"name":"Synthetic expert"}'),
  ('2d79e6e0-0ce6-4fed-abf1-e156d2bd2a5b','nex016-other@example.invalid','{"name":"Synthetic other"}');
UPDATE public.profiles SET title='Klima uzmanı',bio='Sentetik regresyon uzman profili',
  service_categories=ARRAY['klima'],service_city='Aydın',service_districts=ARRAY['Efeler']
WHERE id='994f3165-3682-47a5-86a4-85cda75353b7';
