// 🔥 historicoService.js (REFATORADO)

import { carregarHistoricoNotas } from "../services/StorageDb.js";

// 🔥 busca central
export async function obterHistoricoNotas() {
    const dados = await carregarHistoricoNotas();

    return Array.isArray(dados) ? dados : [];
}

// ⚠️ SALVAR vai sair depois (ou migrar para DB)
export function salvarHistoricoNotas(lista) {
    console.warn("salvarHistoricoNotas: migrar para IndexedDB");

    // manter temporário se ainda existir uso legado
    localStorage.setItem("historicoNotas", JSON.stringify(lista));
}

// 🔥 busca permanece igual (REGRA DE DOMÍNIO)
export async function buscarHistorico(termo) {

    if (!termo) return [];

    const normalizar = (txt) =>
        (txt || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();

    const limparCNPJ = (cnpj) =>
        (cnpj || "").replace(/\D/g, "");

    const termoNormalizado = normalizar(termo);
    const termoCNPJ = limparCNPJ(termo);

    const base = await obterHistoricoNotas();

    return base.filter(nota => {

        const nomeMatch =
            nota.fornecedor &&
            normalizar(nota.fornecedor).includes(termoNormalizado);

        const cnpjMatch =
            termoCNPJ.length > 0 &&
            nota.cnpj &&
            limparCNPJ(nota.cnpj).includes(termoCNPJ);

        return nomeMatch || cnpjMatch;
    });
}