import { useEffect, useState } from "react";
import QRCode from "qrcode";
import Button from "./Button";
import Card from "./Card";
import Select from "./Select";

export default function BancaAcessoRapido({ bancaId, bancaNome, avaliadores = [], podeGerar = false, onGerarLink }) {
  const [avaliadorId, setAvaliadorId] = useState("");
  const [token, setToken] = useState("");
  const [qr, setQr] = useState("");
  const [copiado, setCopiado] = useState(false);
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState("");
  const link = typeof window === "undefined" || !token ? "" : `${window.location.origin}/acesso-banca/${token}`;

  useEffect(() => {
    let ativo = true;
    if (!link) { setQr(""); return undefined; }
    QRCode.toDataURL(link, { width: 220, margin: 2, errorCorrectionLevel: "M" })
      .then((url) => { if (ativo) setQr(url); }).catch(() => { if (ativo) setQr(""); });
    return () => { ativo = false; };
  }, [link]);

  async function gerar() {
    if (!avaliadorId || !onGerarLink) return;
    setGerando(true); setErro("");
    const r = await onGerarLink(Number(avaliadorId));
    setGerando(false);
    if (r?.erro) { setErro(r.erro); return; }
    const novoToken = r.resultado?.token || "";
    setToken(novoToken);
    if (!novoToken) setErro("O servidor não retornou um link seguro. Tente novamente.");
  }

  async function copiar() {
    if (!link) return;
    try { await navigator.clipboard.writeText(link); setCopiado(true); window.setTimeout(() => setCopiado(false), 1800); }
    catch { window.prompt("Copie o link seguro da banca:", link); }
  }

  return (
    <Card title="Acesso rápido à banca" className="quick-access-card">
      <div className="quick-access">
        {qr ? <img className="project-qr" src={qr} alt={`QR Code para abrir a banca ${bancaNome || ""}`} /> : <div className="project-qr project-qr-loading" aria-hidden="true">Gere um link para criar o QR Code</div>}
        <div className="quick-access-copy">
          <p>Gere um link individual para o avaliador acessar todos os projetos desta banca, sem precisar criar uma conta.</p>
          {erro && <div className="alert" role="alert">{erro}</div>}
          {podeGerar && <div className="quick-access-generator" aria-label="Gerar acesso seguro à banca">
            <Select label="Avaliador responsável" name="avaliador-banca-acesso" placeholder={avaliadores.length ? "Selecione o avaliador" : "Nenhum avaliador designado"} value={avaliadorId} disabled={!avaliadores.length} onChange={(e) => { setAvaliadorId(e.target.value); setToken(""); }} options={avaliadores.map((a) => ({ value: a.id, label: a.nome }))} />
            <Button size="sm" onClick={gerar} disabled={!avaliadorId || gerando}>{gerando ? "Gerando link…" : "Gerar QR Code da banca"}</Button>
          </div>}
          <label className="field quick-link-field"><span>{token ? "Link seguro da banca" : "Link seguro da banca"}</span><input readOnly value={link || "Selecione um avaliador e gere o link"} aria-label="Link seguro da banca" onFocus={(e) => e.target.select()} /></label>
          <div className="row"><Button onClick={copiar} disabled={!link}>{copiado ? "Link copiado" : "Copiar link"}</Button></div>
        </div>
      </div>
    </Card>
  );
}
