-- Committee ids, their VP offices and names match src/lib/domain.ts.
do $$begin
 if (select string_agg(c.id||':'||c.name||':'||p.id||':'||p.name, ', ' order by c.id) from committees c join positions p on p.id=c.position_id)
  <> '1:Projects and Development:5:VP for Projects and Development, 2:Business and Finance:6:VP for Business and Finance, 3:Information and Graphics:7:VP for Information and Graphics, 4:Internal and External Affairs:8:VP for Internal and External Affairs'
 then raise exception 'Committees do not match the organization structure';end if;
end$$;
