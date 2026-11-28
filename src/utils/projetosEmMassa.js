// Nome padrão dos projetos criados em massa: "Projeto - 01", "Projeto - 02"… (2 dígitos, ou mais se passar de 99).
// Deve seguir a mesma regra da função criar_projetos_lote no banco.
export function nomeProjetoEmMassa(prefixo, numero, ultimo = numero) {
  const largura = Math.max(2, String(ultimo).length);
  return `${(prefixo || "Projeto").trim() || "Projeto"} - ${String(numero).padStart(largura, "0")}`;
}

const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Próximo número livre para o prefixo (maior "<prefixo> - NN" já existente + 1), para não repetir nomes.
export function proximoNumero(nomes, prefixo) {
  const base = (prefixo || "Projeto").trim() || "Projeto";
  const re = new RegExp(`^${escapar(base)} - (\\d+)$`);
  return nomes.reduce((maior, nome) => {
    const m = re.exec(String(nome).trim());
    return m ? Math.max(maior, Number(m[1])) : maior;
  }, 0) + 1;
}
