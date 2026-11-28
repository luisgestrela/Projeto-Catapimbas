-- Cadastro de projetos em massa: cria N projetos de uma vez ("Projeto - 01", "Projeto - 02"…), cada um com a sua equipe.
-- Tudo ou nada: se algo falhar, nenhum projeto é criado.
create or replace function criar_projetos_lote(p_inst bigint, p_dados jsonb, p_ator bigint)
returns int language plpgsql as $$
declare
  v_qtd int := coalesce(nullif(p_dados->>'quantidade', ''), '0')::int;
  v_ini int := coalesce(nullif(p_dados->>'inicio', ''), '1')::int;
  v_prefixo text := coalesce(nullif(trim(p_dados->>'prefixo'), ''), 'Projeto');
  v_curso text := nullif(trim(p_dados->>'curso'), '');
  v_data date := coalesce(nullif(p_dados->>'dataRealizacao', '')::date, current_date);
  v_largura int;
begin
  if v_qtd < 1 or v_qtd > 100 then
    raise exception 'quantidade_invalida';
  end if;
  if v_ini < 1 then
    raise exception 'quantidade_invalida';
  end if;
  v_largura := greatest(2, length((v_ini + v_qtd - 1)::text));

  with novos as (
    insert into projeto (instituicao_id, nome, ano, semestre, status, criado_por, curso, data_realizacao)
    select p_inst, v_prefixo || ' - ' || lpad(n::text, v_largura, '0'),
      (p_dados->>'ano')::int2, p_dados->>'semestre', 'ativo', p_ator, v_curso, v_data
    from generate_series(v_ini, v_ini + v_qtd - 1) n
    returning id, nome
  )
  insert into equipe (instituicao_id, projeto_id, nome)
  select p_inst, id, nome from novos;

  perform registrar_auditoria(p_inst, p_ator, 'projeto', v_prefixo, v_qtd || ' projetos criados em massa');
  return v_qtd;
end;
$$;

revoke all on all functions in schema public from public, anon, authenticated;
grant execute on all functions in schema public to service_role;

notify pgrst, 'reload schema';
