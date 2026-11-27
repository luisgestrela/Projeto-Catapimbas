insert into permissao (codigo, descricao)
values ('projeto:excluir', 'Excluir projetos')
on conflict (codigo) do update set descricao = excluded.descricao;

insert into papel_permissao (papel_codigo, permissao_codigo)
values ('administrador', 'projeto:excluir'), ('coordenador', 'projeto:excluir')
on conflict do nothing;
