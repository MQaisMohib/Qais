-- Grant full table & sequence privileges to service_role (server-only admin client)
grant all privileges on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
