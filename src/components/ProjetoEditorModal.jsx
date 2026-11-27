import { useState } from "react";
import Button from "./Button";
import Input from "./Input";
import Modal from "./Modal";
import Select from "./Select";
import Textarea from "./Textarea";

// Edição rápida de um projeto (nome, orientador, equipe, integrantes…) sem sair da tela atual, por exemplo ao montar uma banca.
// `onSalvar(dados)` devolve `{ erro, campos }` quando falha; em caso de sucesso a janela é fechada.
export default function ProjetoEditorModal({ projeto, orientadores = [], alunos = [], cursos = [], onSalvar, onFechar }) {
  const [f, setF] = useState({
    nome: projeto.nome || "", descricao: projeto.descricao || "", status: projeto.status || "ativo",
    ano: projeto.ano || new Date().getFullYear(), semestre: String(projeto.semestre || "1"),
    curso: projeto.curso || "", dataRealizacao: projeto.dataRealizacao || "",
    orientadorId: projeto.orientadorId || "", equipe: projeto.equipe || "", alunosIds: projeto.alunosIds || [],
  });
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);
  const [busca, setBusca] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const alternarAluno = (id) => setF({ ...f, alunosIds: f.alunosIds.includes(id) ? f.alunosIds.filter((a) => a !== id) : [...f.alunosIds, id] });
  const alunosLista = alunos.filter((a) => !busca.trim() || a.nome.toLowerCase().includes(busca.trim().toLowerCase()));

  const enviar = async (e) => {
    e.preventDefault();
    if (!f.nome.trim()) return setErros({ nome: "Informe o nome do projeto." });
    setSalvando(true);
    const r = await onSalvar?.({ ...f, nome: f.nome.trim() });
    setSalvando(false);
    if (r?.erro) return setErros(r.campos || {});
    onFechar?.();
  };

  return (
    <Modal open title={`Editar projeto: ${projeto.nome}`} onClose={onFechar}>
      <form className="form" onSubmit={enviar}>
        <Input label="Nome do projeto/startup" name="nome" value={f.nome} onChange={set("nome")} error={erros.nome} required />
        <Textarea label="Descrição" name="descricao" value={f.descricao} onChange={set("descricao")} error={erros.descricao} />
        <div className="grid-4">
          <Input label="Ano" name="ano" type="number" value={f.ano} onChange={set("ano")} error={erros.ano} required />
          <Select label="Semestre" name="semestre" value={f.semestre} onChange={set("semestre")} options={[{ value: "1", label: "1º" }, { value: "2", label: "2º" }]} />
          <Select label="Situação" name="status" value={f.status} onChange={set("status")} options={[{ value: "ativo", label: "Ativo" }, { value: "arquivado", label: "Arquivado" }]} />
        </div>
        <div className="grid-4">
          <Input label="Curso" name="curso" list="modal-lista-cursos" value={f.curso} onChange={set("curso")} error={erros.curso} />
          <Input label="Data de realização" name="dataRealizacao" type="date" value={f.dataRealizacao} onChange={set("dataRealizacao")} error={erros.dataRealizacao} />
        </div>
        <datalist id="modal-lista-cursos">{cursos.map((c) => <option key={c} value={c} />)}</datalist>
        <Input label="Nome da equipe" name="equipe" value={f.equipe} onChange={set("equipe")} />
        <Select label="Orientador" name="orientadorId" placeholder="Sem orientador" value={f.orientadorId} onChange={set("orientadorId")}
          options={orientadores.map((o) => ({ value: o.id, label: o.nome }))} />
        <fieldset>
          <legend><strong>Integrantes (alunos)</strong></legend>
          {alunos.length > 6 && <Input label="Buscar aluno" name="busca-aluno-modal" value={busca} onChange={(e) => setBusca(e.target.value)} />}
          {alunosLista.length === 0 && <p className="muted">{busca ? "Nenhum aluno com esse nome." : "Nenhum aluno aprovado nesta instituição."}</p>}
          {alunosLista.length > 0 && (
            <div className="check-lista">
              {alunosLista.map((a) => (
                <label key={a.id} className="check">
                  <input type="checkbox" checked={f.alunosIds.includes(a.id)} onChange={() => alternarAluno(a.id)} /> <span>{a.nome}</span>
                </label>
              ))}
            </div>
          )}
        </fieldset>
        <div className="row">
          <Button type="submit" disabled={salvando}>{salvando ? "Salvando…" : "Salvar projeto"}</Button>
          <Button variant="secondary" onClick={onFechar}>Cancelar</Button>
        </div>
      </form>
    </Modal>
  );
}
