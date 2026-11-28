import { useState } from "react";
import { PageHeader, Card, Input, Select, Button } from "../../components";
import { nomeProjetoEmMassa, proximoNumero } from "../../utils/projetosEmMassa";

// Cria vários projetos de uma vez. Por padrão: "Projeto - 01", "Projeto - 02"… Depois é só editar cada um.
export default function ProjetosEmMassaPage({ projetosExistentes = [], cursos = [], instituicoes, erro = "", onSubmit, onCancelar }) {
  const [f, setF] = useState({
    quantidade: "5", prefixo: "Projeto", inicio: "", ano: String(new Date().getFullYear()), semestre: "1",
    curso: "", dataRealizacao: new Date().toISOString().slice(0, 10), instituicaoId: "",
  });
  const [enviando, setEnviando] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const escolheInstituicao = !!instituicoes;
  const doContexto = projetosExistentes.filter((p) => !escolheInstituicao || String(p.instituicaoId) === f.instituicaoId);
  const sugestao = proximoNumero(doContexto.map((p) => p.nome), f.prefixo);
  const inicio = Number(f.inicio) >= 1 ? Math.floor(Number(f.inicio)) : sugestao;
  const quantidade = Math.floor(Number(f.quantidade));
  const qtdValida = Number.isInteger(quantidade) && quantidade >= 1 && quantidade <= 100;
  const ultimo = inicio + (qtdValida ? quantidade : 1) - 1;
  const primeiroNome = nomeProjetoEmMassa(f.prefixo, inicio, ultimo);
  const ultimoNome = nomeProjetoEmMassa(f.prefixo, ultimo, ultimo);
  const semInstituicao = escolheInstituicao && !f.instituicaoId;

  const enviar = async (e) => {
    e.preventDefault();
    if (!qtdValida || semInstituicao) return;
    if (quantidade >= 20 && !window.confirm(`Criar ${quantidade} projetos de uma vez?`)) return;
    setEnviando(true);
    await onSubmit?.({ ...f, quantidade, inicio });
    setEnviando(false);
  };

  return (
    <>
      <PageHeader title="Criar projetos em massa" subtitle="Escolha quantos projetos criar. Eles nascem com nomes numerados e você edita cada um depois." />
      <Card>
        <form className="form" onSubmit={enviar}>
          {erro && <div className="alert" role="alert">{erro}</div>}
          {escolheInstituicao && (
            <Select label="Universidade / instituição" name="instituicaoId" placeholder="Selecione" value={f.instituicaoId} onChange={set("instituicaoId")}
              options={instituicoes.map((i) => ({ value: String(i.id), label: i.nome }))} required />
          )}
          <div className="grid-4">
            <Input label="Quantidade de projetos" name="quantidade" type="number" min="1" max="100" value={f.quantidade} onChange={set("quantidade")}
              error={f.quantidade !== "" && !qtdValida ? "Informe de 1 a 100." : undefined} hint="Máximo de 100 por vez." required />
            <Input label="Começar em" name="inicio" type="number" min="1" value={f.inicio} onChange={set("inicio")} placeholder={String(sugestao)}
              hint="Em branco: continua a numeração existente." />
          </div>
          <Input label="Prefixo do nome" name="prefixo" value={f.prefixo} onChange={set("prefixo")} maxLength={100} hint="Padrão: Projeto" />
          <div className="grid-4">
            <Input label="Ano" name="ano" type="number" value={f.ano} onChange={set("ano")} required />
            <Select label="Semestre" name="semestre" value={f.semestre} onChange={set("semestre")} options={[{ value: "1", label: "1º" }, { value: "2", label: "2º" }]} />
          </div>
          <div className="grid-4">
            <Input label="Curso (opcional)" name="curso" list="lista-cursos-massa" value={f.curso} onChange={set("curso")} />
            <Input label="Data de realização" name="dataRealizacao" type="date" value={f.dataRealizacao} onChange={set("dataRealizacao")} />
          </div>
          <datalist id="lista-cursos-massa">{cursos.map((c) => <option key={c} value={c} />)}</datalist>
          <p className="field-hint" role="status">
            {qtdValida ? (quantidade === 1 ? `Será criado: ${primeiroNome}.` : `Serão criados ${quantidade} projetos: ${primeiroNome} … ${ultimoNome}.`) : "Informe a quantidade para ver os nomes."}
          </p>
          <div className="row">
            <Button type="submit" disabled={enviando || !qtdValida || semInstituicao}>{enviando ? "Criando…" : "Criar projetos"}</Button>
            <Button variant="secondary" onClick={onCancelar}>Cancelar</Button>
          </div>
        </form>
      </Card>
    </>
  );
}
