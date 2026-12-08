import { carregarHistoricoNotas } from "./services/storageDB.js";
import { aplicarFiltros } from "./diagnostico/filtros.js";
import { gerarDiagnostico } from "./diagnostico/diagnosticoService.js";
import { gerarInsights } from "./diagnostico/insights.js";
import { renderUI } from "./diagnostico/render.js";
import { renderGraficos } from "./diagnostico/graficos.js";

let baseGlobal = [];

export let filtros = {
    busca: "",
    retencao: "todos"
};

export let drilldown = {
    ativo: false,
    tipo: null
};

document.addEventListener("DOMContentLoaded", async () => {
    baseGlobal = await carregarHistoricoNotas() || [];
    atualizarTela();
});

export function resetDrilldown() {
    drilldown.ativo = false;
    drilldown.tipo = null;
}

export function atualizarTela() {

    const filtrado = aplicarFiltros(baseGlobal, filtros, drilldown);
    const diagnostico = gerarDiagnostico(filtrado);
    const insights = gerarInsights(diagnostico);

    window.__ultimoDiagnostico = diagnostico;

    renderUI(diagnostico, insights, filtros);
    renderGraficos(diagnostico);
}