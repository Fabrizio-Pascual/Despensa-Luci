-- Solo lectura: muestra RLS y políticas reales de la base.
select c.relname as tabla, c.relrowsecurity as rls,
       p.policyname, p.cmd, p.roles, p.qual as usando, p.with_check
from pg_class c
join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
left join pg_policies p on p.schemaname = 'public' and p.tablename = c.relname
where c.relkind = 'r'
order by 1, 4;
