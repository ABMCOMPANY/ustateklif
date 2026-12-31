begin;
select set_config('request.jwt.claim.sub','2e687688-b840-4fc3-88fe-2ad8d206b716',true);
do $$
declare confirmed boolean;
begin
 foreach confirmed in array array[false,true,false] loop
   update auth.users set phone_confirmed_at=case when confirmed then now() end where id=auth.uid();
   set local role authenticated;
   if (public.sync_my_verification()).phone_verified is distinct from confirmed then
     raise exception 'Unexpected phone confirmation state';
   end if;
   reset role;
 end loop;
end $$;
rollback;
