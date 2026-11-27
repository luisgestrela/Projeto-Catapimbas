-- O token da banca é universal: qualquer avaliador ativo designado pode usá-lo.
-- A autorização do avaliador escolhido é verificada pela rota no momento da entrada.
alter table banca_acesso alter column avaliador_id drop not null;
drop index if exists banca_acesso_contexto_idx;
create index banca_acesso_contexto_idx on banca_acesso (instituicao_id, banca_id);
notify pgrst, 'reload schema';
