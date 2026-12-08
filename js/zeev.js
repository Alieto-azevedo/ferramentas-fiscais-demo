// js/zeev.js

window.zeevState = {
    tarefas: []
};

document.addEventListener("DOMContentLoaded", () => {

    const btnCapturar = document.getElementById("btnCapturarZeev");
    const btnExportar = document.getElementById("btnExportarZeev");

    if (!btnCapturar) return;

    // CAPTURAR TAREFAS
    btnCapturar.addEventListener("click", () => {

        atualizarStatus("Solicitando captura ao Zeev...");

        chrome.tabs.query(
            {
                active: true,
                currentWindow: true
            },
            ([tab]) => {

                if (!tab?.id) {

                    atualizarStatus("Não foi possível localizar a aba ativa.");

                    return;
                }

                chrome.tabs.sendMessage(
                    tab.id,
                    {
                        action: "CAPTURAR_ZEEV"
                    },
                    (response) => {

                        if (chrome.runtime.lastError) {

                            console.error(
                                "Erro ao comunicar com content script:",
                                chrome.runtime.lastError
                            );

                            atualizarStatus(
                                "Erro ao capturar tarefas do Zeev."
                            );

                            return;
                        }

                        window.zeevState.tarefas = response || [];

                        atualizarStatus(
                            `Captura finalizada: ${window.zeevState.tarefas.length} tarefa(s)`
                        );

                        console.log(
                            "ZEEV | tarefas:",
                            window.zeevState.tarefas
                        );

                        renderTabelaZeev(
                            window.zeevState.tarefas
                        );
                    }
                );
            }
        );
    });

    // EXPORTAR EXCEL
    if (btnExportar) {

        btnExportar.addEventListener(
            "click",
            exportarExcel
        );
    }
});

// STATUS
function atualizarStatus(msg) {

    const el = document.getElementById("zeevStatus");

    if (el) {
        el.innerText = msg;
    }
}

// RENDER TABELA
function renderTabelaZeev(lista) {

    const container =
        document.getElementById("zeevTabela");

    if (!container) return;

    if (!Array.isArray(lista) || !lista.length) {

        container.innerHTML = `
            <div class="resultado erro">
                Nenhuma tarefa encontrada.
            </div>
        `;

        return;
    }

    const linhas = lista.map((tarefa) => {

        return `
            <tr>
                <td>${tarefa.fluxoId || ""}</td>
                <td>${tarefa.titulo || ""}</td>
                <td>${tarefa.fornecedor || ""}</td>
                <td>${tarefa.vencimento || ""}</td>
                <td>${tarefa.valor || ""}</td>
            </tr>
        `;
    }).join("");

    container.innerHTML = `
        <div class="tabela-wrapper">
            <table class="tabela-zeev">
                <thead>
                    <tr>
                        <th>Fluxo</th>
                        <th>Título</th>
                        <th>Fornecedor</th>
                        <th>Vencimento</th>
                        <th>Valor</th>
                    </tr>
                </thead>

                <tbody>
                    ${linhas}
                </tbody>
            </table>
        </div>
    `;
}

// EXPORTAR XLSX
function exportarExcel() {

    const tarefas =
        window.zeevState.tarefas || [];

    if (!tarefas.length) {

        atualizarStatus(
            "Nenhuma tarefa para exportar."
        );

        return;
    }

    // LINHAS FORMATADAS
    const linhas = tarefas.map((tarefa) => ({

        "ID Fluxo":
            tarefa.fluxoId || "",

        "Título":
            tarefa.titulo || "",

        "Fluxo":
            tarefa.fluxo || "",

        "Fornecedor":
            tarefa.fornecedor || "",

        "Vencimento":
            tarefa.vencimento || "",

        "Valor":
            tarefa.valor || ""
    }));

    // WORKBOOK
    const wb = XLSX.utils.book_new();

    // WORKSHEET
    const ws = XLSX.utils.json_to_sheet(
        linhas
    );

    // LARGURA COLUNAS
    ws["!cols"] = [

        { wch: 12 },
        { wch: 35 },
        { wch: 40 },
        { wch: 45 },
        { wch: 15 },
        { wch: 15 }
    ];

    // ADICIONA ABA
    XLSX.utils.book_append_sheet(
        wb,
        ws,
        "Tarefas Zeev"
    );

    // DATA
    const data = new Date()
        .toLocaleDateString("pt-BR")
        .replace(/\//g, "-");

    // EXPORTA
    XLSX.writeFile(
        wb,
        `tarefas-zeev-${data}.xlsx`
    );

    atualizarStatus(
        `${tarefas.length} tarefa(s) exportadas com sucesso.`
    );
}