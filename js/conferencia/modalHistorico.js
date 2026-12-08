import { store } from "../core/store.js";

export function abrirHistorico(fornecedor) {

    // 🔥 pega do store (fonte única)
    const state = store.getState();

    // 🔥 agora vem do store (não do localStorage)
    const dadosBase = state.historicoNotas || [];

    // 🔥 FILTRAR FORNECEDOR
    let lista = dadosBase.filter(n => n.fornecedor === fornecedor);

    // 🔹 ordenar por data (mais recente primeiro)
    lista.sort((a, b) => {
        const da = new Date((a.data || "").split("/").reverse().join("-"));
        const db = new Date((b.data || "").split("/").reverse().join("-"));
        return db - da;
    });

    // 🔹 resumo
    const total = lista.length;
    const comRet = lista.filter(n => n.totalRet > 0).length;
    const perc = total ? ((comRet / total) * 100).toFixed(0) : 0;

    const classeRetencao = perc > 0 ? "destaque alerta" : "destaque ok";

    let html = `<h3 style="margin-bottom:8px;">Histórico - ${fornecedor}</h3>`;

    html += `
    <div class="resumo-historico">
        <div class="resumo-item">
            <span class="resumo-label">Notas</span>
            <span class="resumo-valor">${total}</span>
        </div>

        <div class="resumo-item">
            <span class="resumo-label">Com retenção</span>
            <span class="resumo-valor">${comRet}</span>
        </div>

        <div class="resumo-item ${classeRetencao}">
            <span class="resumo-label">% Retenção</span>
            <span class="resumo-valor">${perc}%</span>
        </div>
    </div>
`;

    html += `
        <table class="tabela-historico">
            <thead>
                <tr>
                    <th style="text-align:center;">Nota</th>
                    <th style="text-align:center;">Data</th>
                    <th style="text-align:center;">Valor</th>
                    <th style="text-align:center;">Retenção</th>
                </tr>
            </thead>
            <tbody>
    `;

    lista.forEach(n => {
        html += `
            <tr>
                <td style="text-align:center;">${n.numero}</td>
                <td style="text-align:center;">${n.data}</td>
                <td style="text-align:center;">${n.valor.toFixed(2)}</td>
                <td class="${n.totalRet > 0 ? "ret-sim" : "ret-nao"}" style="text-align:center;">
                    ${n.totalRet > 0 ? "SIM" : "NÃO"}
                </td>
            </tr>
        `;
    });

    html += `</tbody></table>`;

    document.getElementById("conteudoHistorico").innerHTML = html;
    document.getElementById("modalHistorico").style.display = "block";
}

// 🔥 FECHAR MODAL (mantido)
document.addEventListener("DOMContentLoaded", () => {

    const btnFechar = document.getElementById("fecharModal");
    const modal = document.getElementById("modalHistorico");

    if (btnFechar) {
        btnFechar.addEventListener("click", () => {
            modal.style.display = "none";
        });
    }

    window.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.style.display = "none";
        }
    });
});