import { atualizarTela, filtros, drilldown, resetDrilldown } from "../diagnostico.js";
import { renderGraficos } from "./graficos.js";

// 🔥 NOVO IMPORT (ESSENCIAL)
import { limparHistoricoNotas } from "../services/storageDB.js";

let debounceTimer;

function formatarNumero(valor) {
    return Number(valor || 0).toLocaleString("pt-BR");
}

function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// ================= RENDER =================

export function renderUI(d, insights, filtrosState) {

    window.__ultimoDiagnostico = d;

    document.getElementById("app").innerHTML = `

        <h2>📊 Diagnóstico da Base</h2>

        <!-- FILTROS -->
        <div class="diag-toolbar">

            <div class="diag-search">
                <input id="filtroBusca" placeholder="🔎 Buscar fornecedor..." />
            </div>

            <div class="diag-select">
                <select id="filtroRetencao">
                    <option value="todos" ${filtrosState.retencao === "todos" ? "selected" : ""}>Todas</option>
                    <option value="com" ${filtrosState.retencao === "com" ? "selected" : ""}>Com retenção</option>
                    <option value="sem" ${filtrosState.retencao === "sem" ? "selected" : ""}>Sem retenção</option>
                </select>
            </div>

            <button id="resetDrill" class="btn-reset">
                🔄 Reset
            </button>

        </div>

        ${renderInsights(insights)}

        <!-- DASHBOARD -->
        <div class="dashboard kpi-grid">

            <div class="card highlight big" data-drill="notas">
                <span>📦 Notas</span>
                <strong>${formatarNumero(d.totalNotas)}</strong>
            </div>

            <div class="card" data-drill="fornecedores">
                <span>🏢 Fornecedores</span>
                <strong>${formatarNumero(d.totalFornecedores)}</strong>
            </div>

            <div class="card success" data-drill="comRetencao">
                <span>💰 Com retenção</span>
                <strong>${formatarNumero(d.comRetencao)}</strong>
            </div>

            <div class="card muted" data-drill="semRetencao">
                <span>➖ Sem retenção</span>
                <strong>${formatarNumero(d.semRetencao)}</strong>
            </div>

            <div class="card danger" data-drill="anomalias">
                <span>🚨 Anomalias</span>
                <strong>${formatarNumero(d.inconsistentes)}</strong>
            </div>

            <div class="card" data-drill="ticket">
                <span>📊 Ticket médio</span>
                <strong>${formatarMoeda(d.ticketMedio)}</strong>
            </div>

        </div>

        <!-- GRÁFICOS -->
        <div class="charts-grid">

            <div class="chart-card">
                <div class="chart-header" data-target="graficoRetencaoBox">
                    📊 Retenção
                </div>
                <div id="graficoRetencaoBox" class="chart-content hidden">
                    <canvas id="graficoRetencao"></canvas>
                </div>
            </div>

            <div class="chart-card">
                <div class="chart-header" data-target="graficoFornecedoresBox">
                    🏆 Fornecedores
                </div>
                <div id="graficoFornecedoresBox" class="chart-content hidden">
                    <canvas id="graficoFornecedores"></canvas>
                </div>
            </div>

        </div>

        <!-- TABELA -->
        <div class="bottom-grid">

            <div class="table-area">
                <h3>📋 Tabela</h3>
                ${renderTabela(d.topFornecedores)}
            </div>

            <div class="actions-area">
                <h3>Ações</h3>
                <button id="btnLimpar" class="btn danger">🧹 Limpar</button>
            </div>

        </div>
    `;

    const input = document.getElementById("filtroBusca");
    if (input) input.value = filtrosState.busca || "";

    bindEventos();
}

// ================= INSIGHTS =================

function renderInsights(insights) {
    return `
        <div class="insights-box">
            <h3>🧠 Resumo Inteligente</h3>
            ${insights.map(i => `
                <div class="insight ${i.tipo}">
                    ${i.texto}
                </div>
            `).join("")}
        </div>
    `;
}

// ================= TABELA =================

function renderTabela(lista) {

    if (!lista?.length) return "<p>Sem dados</p>";

    return `
        <table>
            <thead>
                <tr>
                    <th>Fornecedor</th>
                    <th>Total</th>
                    <th>Retidas</th>
                    <th>Valor</th>
                </tr>
            </thead>
            <tbody>
                ${lista.map(f => `
                    <tr>
                        <td>${f.nome}</td>
                        <td>${formatarNumero(f.total)}</td>
                        <td>${formatarNumero(f.retidas)}</td>
                        <td>${formatarMoeda(f.valorTotal)}</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;
}

// ================= EVENTOS =================

function bindEventos() {

    document.getElementById("filtroBusca")?.addEventListener("input", (e) => {

        clearTimeout(debounceTimer);

        debounceTimer = setTimeout(() => {
            filtros.busca = e.target.value.toLowerCase();
            atualizarTela();
        }, 400);
    });

    document.getElementById("filtroRetencao")?.addEventListener("change", (e) => {
        filtros.retencao = e.target.value;
        atualizarTela();
    });

    document.getElementById("resetDrill")?.addEventListener("click", () => {

        filtros.busca = "";
        filtros.retencao = "todos";

        resetDrilldown();

        atualizarTela();
    });

    document.querySelectorAll(".card[data-drill]").forEach(card => {

        card.addEventListener("click", () => {

            const tipo = card.getAttribute("data-drill");

            drilldown.ativo = true;
            drilldown.tipo = tipo;

            atualizarTela();
        });

    });

    document.querySelectorAll(".chart-header").forEach(header => {

        header.addEventListener("click", () => {

            const targetId = header.getAttribute("data-target");
            const el = document.getElementById(targetId);

            if (!el) return;

            const abriu = el.classList.toggle("hidden") === false;

            if (abriu && window.__ultimoDiagnostico) {
                setTimeout(() => {
                    renderGraficos(window.__ultimoDiagnostico);
                }, 100);
            }
        });

    });

    // ================= 🧹 LIMPEZA REAL =================

    document.getElementById("btnLimpar")?.addEventListener("click", async () => {

        console.log("🧹 Limpar clicado");

        if (!confirm("Deseja limpar TODA a base?")) return;

        try {

            // 🔥 limpa IndexedDB (ESSENCIAL)
            await limparHistoricoNotas();

            // 🔁 limpa auxiliares
            localStorage.removeItem("dadosConferencia");
            localStorage.removeItem("historicoRetencoes");

            // 🔥 limpa estado atual
            window.__ultimoDiagnostico = null;

            console.log("✅ Base totalmente limpa");

            atualizarTela();

        } catch (e) {
            console.error("❌ erro ao limpar base", e);
        }
    });
}