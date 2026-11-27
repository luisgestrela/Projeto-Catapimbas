import { useEffect, useState } from "react";
import QRCode from "qrcode";
import Button from "./Button";
import Card from "./Card";

export default function BancaAcessoRapido({ bancaId, bancaNome, avaliadores = [], podeGerar = false, onGerarLink }) {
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
    if (!avaliadores.length || !onGerarLink) return;
    setGerando(true); setErro("");
    const r = await onGerarLink();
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
          <p>Gere um link universal para qualquer avaliador designado acessar todos os projetos desta banca, sem precisar criar uma conta.</p>
          {erro && <div className="alert" role="alert">{erro}</div>}
          {podeGerar && <div className="quick-access-generator" aria-label="Gerar acesso seguro à banca">
            <p className="muted">Todos os avaliadores designados poderão escolher o próprio nome ao abrir este mesmo link.</p>
            <Button size="sm" onClick={gerar} disabled={!avaliadores.length || gerando}>{gerando ? "Gerando link…" : "Gerar QR Code universal da banca"}</Button>
          </div>}
          <label className="field quick-link-field"><span>Link universal seguro da banca</span><input readOnly value={link || "Gere o link universal da banca"} aria-label="Link universal seguro da banca" onFocus={(e) => e.target.select()} /></label>
          <div className="row"><Button onClick={copiar} disabled={!link}>{copiado ? "Link copiado" : "Copiar link"}</Button></div>
        </div>
      </div>
    </Card>
  );
}
