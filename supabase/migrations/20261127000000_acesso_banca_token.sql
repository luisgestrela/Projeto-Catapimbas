-- Token temporário de acesso a uma banca inteira.
-- O token puro nunca é persistido; somente seu hash SHA-256 é armazenado.
create table banca_acesso (
  id bigint generated always as identity primary key,
  instituicao_id bigint not null references instituicao (id),
  banca_id bigint not null,
  avaliador_id bigint not null references usuario (id),
  token_hash text not null unique,
  criado_por bigint not null references usuario (id),
  criado_em timestamptz not null default now(),
  expira_em timestamptz not null,
  usado_em timestamptz,
  constraint banca_acesso_banca_fk foreign key (banca_id, instituicao_id) references banca (id, instituicao_id) on delete cascade
);
create index banca_acesso_hash_idx on banca_acesso (token_hash);
create index banca_acesso_contexto_idx on banca_acesso (instituicao_id, banca_id, avaliador_id);
revoke all on table banca_acesso from public, anon, authenticated;
grant all on table banca_acesso to service_role;
notify pgrst, 'reload schema';
