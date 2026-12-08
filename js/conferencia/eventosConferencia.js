import { aplicarFiltros, ordenarTabela } from "./filtros.js";
import { exportarExcel } from "./exportacao.js";

export function iniciarEventos() {

    // 🔹 FILTROS FIXOS
    const filtroRetencao = document.getElementById("filtroRetencao");
    const filtroHistorico = document.getElementById("filtroHistorico");

    if (filtroRetencao) {
        filtroRetencao.addEventListener("change", coletarFiltros);
    }

    if (filtroHistorico) {
        filtroHistorico.addEventListener("change", coletarFiltros);
    }

    // 🔹 NOVO SISTEMA UNIFICADO DE BUSCA
    const inputBusca = document.getElementById("buscaUnificada");
    const tipoBusca = document.getElementById("tipoBusca");

    if (tipoBusca) {
        tipoBusca.addEventListener("change", () => {

            const input = document.getElementById("buscaUnificada");
            if (!input) return;

            if (tipoBusca.value === "fornecedor") {
                input.placeholder = "Fornecedor";
            }

            if (tipoBusca.value === "cnpj") {
                input.placeholder = "CNPJ";
            }

            if (tipoBusca.value === "nota") {
                input.placeholder = "Nota";
            }

            input.value = "";
            coletarFiltros();
        });
    }

    const tipo = document.getElementById("tipoBusca");
    const input = document.getElementById("buscaUnificada");

    if (tipo && input) {
        input.placeholder =
            tipo.value === "cnpj" ? "CNPJ" :
            tipo.value === "nota" ? "Nota" :
            "Fornecedor";
    }

    if (inputBusca) {
        inputBusca.addEventListener("input", tratarInputBusca);
    }

    if (tipoBusca && inputBusca) {
        tipoBusca.addEventListener("change", () => {
            inputBusca.value = "";
            coletarFiltros();
        });
    }

    // 🔹 DATA
    const dataInicial = document.getElementById("dataInicial");
    const dataFinal = document.getElementById("dataFinal");

    if (dataInicial) {
        dataInicial.addEventListener("change", coletarFiltros);
    }

    if (dataFinal) {
        dataFinal.addEventListener("change", coletarFiltros);
    }

    // 🔹 ORDENAÇÃO
    document.querySelectorAll("th").forEach(th => {
        th.addEventListener("click", () => {
            ordenarTabela(th.dataset.col);
        });
    });

    // 🔹 EXPORTAÇÃO
    document.getElementById("btnExportar")
        ?.addEventListener("click", exportarExcel);

    // 🔹 LIMPAR
    document.getElementById("btnLimparFiltros")
        ?.addEventListener("click", limparFiltros);
}


// 🔹 TRATAMENTO DA BUSCA (NOVO SISTEMA)
function tratarInputBusca() {

    const input = document.getElementById("buscaUnificada");
    const tipoEl = document.getElementById("tipoBusca");

    if (!input || !tipoEl) return;

    const tipo = tipoEl.value;

    let valor = input.value;

    // 🔥 NOTA
    if (tipo === "nota") {

        valor = valor.replace(/[^0-9;]/g, "");

        if (valor.includes(";")) {
            valor = valor.replace(/;/g, "");
            valor = ";" + valor;
        }
    }

    // 🔥 CNPJ
    if (tipo === "cnpj") {
        valor = valor.replace(/\D/g, "");
    }

    input.value = valor;

    coletarFiltros();
}


// 🔹 COLETA FILTROS
function coletarFiltros() {

    const tipoBuscaEl = document.getElementById("tipoBusca");
    const inputBuscaEl = document.getElementById("buscaUnificada");
    const filtroRetencao = document.getElementById("filtroRetencao");
    const filtroHistorico = document.getElementById("filtroHistorico");
    const dataInicial = document.getElementById("dataInicial");
    const dataFinal = document.getElementById("dataFinal");

    if (!tipoBuscaEl || !inputBuscaEl || !filtroRetencao || !filtroHistorico || !dataInicial || !dataFinal) return;

    const tipoBusca = tipoBuscaEl.value;
    let valor = inputBuscaEl.value.toLowerCase();

    if (valor === ";") valor = "";

    aplicarFiltros({
        tipo: filtroRetencao.value,
        hist: filtroHistorico.value,

        fornecedor: tipoBusca === "fornecedor" ? valor : "",
        cnpj: tipoBusca === "cnpj" ? valor : "",
        nota: tipoBusca === "nota" ? valor : "",

        dataInicial: dataInicial.value,
        dataFinal: dataFinal.value
    });
}


// 🔥 LIMPAR FILTROS
function limparFiltros() {

    const filtroRetencao = document.getElementById("filtroRetencao");
    const filtroHistorico = document.getElementById("filtroHistorico");
    const input = document.getElementById("buscaUnificada");
    const tipo = document.getElementById("tipoBusca");
    const dataInicial = document.getElementById("dataInicial");
    const dataFinal = document.getElementById("dataFinal");

    if (filtroRetencao) filtroRetencao.value = "todas";
    if (filtroHistorico) filtroHistorico.value = "todos";

    if (input) input.value = "";
    if (tipo) tipo.value = "fornecedor";

    if (dataInicial) dataInicial.value = "";
    if (dataFinal) dataFinal.value = "";

    coletarFiltros();
}