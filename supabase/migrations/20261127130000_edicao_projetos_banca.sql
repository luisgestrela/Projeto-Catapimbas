create or replace function atualizar_projetos_banca(p_inst bigint, p_banca bigint, p_projetos jsonb, p_ator bigint)
returns void language plpgsql as $$
begin
  perform 1 from banca where id = p_banca and instituicao_id = p_inst and resultado = 'rascunho' for update;
  if not found then
    raise exception 'banca_indisponivel';
  end if;

  if exists (
    select 1 from jsonb_array_elements_text(coalesce(p_projetos, '[]'::jsonb)) a(id)
    where not exists (select 1 from projeto where id = a.id::bigint and instituicao_id = p_inst)
  ) then
    raise exception 'projeto_invalido';
  end if;

  if exists (
    select 1 from banca_projeto bp
    where bp.banca_id = p_banca and bp.instituicao_id = p_inst
      and not exists (select 1 from jsonb_array_elements_text(coalesce(p_projetos, '[]'::jsonb)) a(id) where a.id::bigint = bp.projeto_id)
      and exists (select 1 from avaliacao av where av.banca_projeto_id = bp.id)
  ) then
    raise exception 'projeto_com_avaliacao';
  end if;

  delete from banca_projeto bp
  where bp.banca_id = p_banca and bp.instituicao_id = p_inst
    and not exists (select 1 from jsonb_array_elements_text(coalesce(p_projetos, '[]'::jsonb)) a(id) where a.id::bigint = bp.projeto_id);

  insert into banca_projeto (instituicao_id, banca_id, projeto_id, ordem_apresentacao)
  select p_inst, p_banca, a.id::bigint, a.ordem::int2
  from jsonb_array_elements_text(coalesce(p_projetos, '[]'::jsonb)) with ordinality as a(id, ordem)
  on conflict (banca_id, projeto_id) do update set ordem_apresentacao = excluded.ordem_apresentacao;

  perform registrar_auditoria(p_inst, p_ator, 'banca', p_banca::text, 'Projetos participantes da banca atualizados');
end;
$$;

revoke all on function atualizar_projetos_banca(bigint, bigint, jsonb, bigint) from public, anon, authenticated;
grant execute on function atualizar_projetos_banca(bigint, bigint, jsonb, bigint) to service_role;

revoke all on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to service_role;

notify pgrst, 'reload schema';
