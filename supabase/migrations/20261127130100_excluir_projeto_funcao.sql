-- Exclusão de projetos. O projeto sai das bancas em que ainda não há notas nem resultado publicado;
-- equipe, integrantes, orientação e links de acesso são removidos em cascata.
-- Projetos que já receberam avaliações (ou têm resultado publicado) não podem ser excluídos: arquive-os.
create or replace function excluir_projeto(p_inst bigint, p_id bigint, p_ator bigint)
returns void language plpgsql as $$
declare
  v_nome text;
begin
  select nome into v_nome from projeto where id = p_id and instituicao_id = p_inst for update;
  if not found then
    raise exception 'nao_encontrado';
  end if;
  if exists (
    select 1 from banca_projeto bp
    where bp.projeto_id = p_id and bp.instituicao_id = p_inst
      and (
        exists (select 1 from avaliacao av where av.banca_projeto_id = bp.id)
        or exists (select 1 from resultado_projeto rp where rp.banca_projeto_id = bp.id)
      )
  ) then
    raise exception 'projeto_com_avaliacoes';
  end if;
  delete from banca_projeto where projeto_id = p_id and instituicao_id = p_inst;
  delete from projeto where id = p_id and instituicao_id = p_inst;
  perform registrar_auditoria(p_inst, p_ator, 'projeto', v_nome, 'Projeto excluído');
end;
$$;

revoke all on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to service_role;

notify pgrst, 'reload schema';
