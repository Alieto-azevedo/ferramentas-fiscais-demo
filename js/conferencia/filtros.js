import { classificarFornecedorBase } from "./historicoUtils.js";
import { store } from "../core/store.js";

export function aplicarFiltros(filtros) {

    const state = store.getState();
    const base = state.dados;

    let lista = base.filter(nota => {

        if (filtros.tipo === "com" && nota.totalRet <= 0) return false;
        if (filtros.tipo === "sem" && nota.totalRet > 0) return false;

        const hist = classificarFornecedorBase(nota.fornecedor, nota);

        const normalizar = (txt) =>
            (txt || "")
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .toUpperCase();

        const limparCNPJ = (cnpj) =>
            (cnpj || "").replace(/\D/g, "");

       

       
        // 🔥 HISTÓRICO (CORRIGIDO)
if (filtros.hist !== "todos") {

    const valorHist = normalizar(hist.texto || "");
    const filtroHist = normalizar(filtros.hist);

    // 🔥 REGRA: NOVO só entra se NÃO tiver histórico
    if (filtroHist === "NOVO") {
        if (valorHist !== "NOVO") return false;
    }

    // 🔥 REGRA: ERRO só entra se for erro de fato
    else if (filtroHist === "ERRO") {
        if (valorHist !== "ERRO") return false;
    }

    // 🔥 demais filtros normais
    else {
        if (valorHist !== filtroHist) return false;
    }
}

        // 🔥 FORNECEDOR
        if (
            filtros.fornecedor &&
            !normalizar(nota.fornecedor).includes(normalizar(filtros.fornecedor))
        ) return false;

        // 🔥 CNPJ
        if (filtros.cnpj) {
            const cnpjFiltro = limparCNPJ(filtros.cnpj);
            const cnpjNota = limparCNPJ(nota.cnpj);

            if (!cnpjNota.includes(cnpjFiltro)) return false;
        }

        // 🔥 FILTRO DE NOTA
        if (filtros.nota) {
            const busca = filtros.nota;
            const numeroNota = String(nota.numero || "");

            if (busca.startsWith(";")) {
                const valorExato = busca.substring(1);
                if (numeroNota !== valorExato) return false;
            } else {
                if (!numeroNota.includes(busca)) return false;
            }
        }

        // 🔥 FILTRO DE DATA
        if (filtros.dataInicial || filtros.dataFinal) {

            if (!nota.data) return false;

            const partes = nota.data.split("/");
            if (partes.length !== 3) return false;

            const dataNota = new Date(partes[2], partes[1] - 1, partes[0]);
            if (isNaN(dataNota)) return false;

            if (filtros.dataInicial) {
                const dIni = new Date(filtros.dataInicial);
                if (dataNota < dIni) return false;
            }

            if (filtros.dataFinal) {
                const dFim = new Date(filtros.dataFinal);
                if (dataNota > dFim) return false;
            }
        }

        return true;
    });

    // 🔥 STATE CENTRAL
    store.setState({
        dadosFiltrados: lista
    });

    // 🔍 DEBUG
    if (lista.length === 0) {
        console.log("Nenhum resultado para o filtro aplicado");
    }
}

export function ordenarTabela(coluna) {

    const state = store.getState();

    let lista = [...(state.dadosFiltrados.length ? state.dadosFiltrados : state.dados)];

    let asc = true;

    if (state.colunaOrdenada === coluna) {
        asc = !state.ordemAsc;
    }

    lista.sort((a, b) => {
        if (typeof a[coluna] === "number") {
            return asc ? a[coluna] - b[coluna] : b[coluna] - a[coluna];
        }

        return asc
            ? (a[coluna] || "").localeCompare(b[coluna] || "")
            : (b[coluna] || "").localeCompare(a[coluna] || "");
    });

    store.setState({
        dadosFiltrados: lista,
        colunaOrdenada: coluna,
        ordemAsc: asc
    });
}