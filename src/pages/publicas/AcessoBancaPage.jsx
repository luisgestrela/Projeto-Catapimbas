import { useState } from "react";
import { AuthLayout, Button, Select } from "../../components";

export default function AcessoBancaPage({ acesso, erro, carregando = false, onEntrar }) {
  const [avaliadorId, setAvaliadorId] = useState("");
  return <AuthLayout title="Acesso à banca" subtitle={acesso?.banca ? `Banca: ${acesso.banca.nome}` : "Confirme sua identidade para continuar."} footer="Este link é universal para os avaliadores designados e fica disponível até expirar. Atualizar a página depois de entrar não invalida a sessão.">
    {erro && <div className="alert" role="alert">{erro}</div>}
    {acesso ? <form className="form" onSubmit={(e) => { e.preventDefault(); onEntrar?.(avaliadorId); }}>
      <p>Selecione seu nome para acessar todos os projetos desta banca. Cada avaliador designado pode usar este mesmo link.</p>
      <Select label="Qual avaliador entrou neste link?" name="avaliador" placeholder="Selecione seu nome" value={avaliadorId} onChange={(e) => setAvaliadorId(e.target.value)} options={(acesso.avaliadores || []).map((a) => ({ value: a.id, label: a.nome }))} required />
      <div className="alert alert-info access-warning">Se seu nome não aparece aqui, você não foi cadastrado ou não foi designado para esta banca.</div>
      <Button type="submit" disabled={!avaliadorId || carregando}>{carregando ? "Abrindo banca…" : "Entrar na banca"}</Button>
    </form> : !erro ? <p role="status">Validando link da banca…</p> : null}
  </AuthLayout>;
}
