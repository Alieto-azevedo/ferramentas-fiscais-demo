console.log("ZEEV CONTENT INJETADO");

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {

    if (msg.action === "CAPTURAR_ZEEV") {

        const tarefas = capturarTarefas();

        sendResponse(tarefas);

        return true;
    }
});

function capturarTarefas() {

    const tds = [
        ...document.querySelectorAll("td")
    ];

    const tarefas = [];

    tds.forEach((td) => {

        const texto = td.innerText?.trim();

        if (!texto) return;

        // somente linhas relevantes
        if (
            !texto.includes("Valor") &&
            !texto.includes("Venc")
        ) {
            return;
        }

        const extrair = (regex) => {
            return texto.match(regex)?.[1]?.trim() || "";
        };

        const tarefa = {

            fluxoId:
                extrair(/#(\d+)/),

            titulo:
                texto.split("\n")[0] || "",

            fluxo:
                texto.split("\n")[1] || "",

            fornecedor:
                extrair(/Forn\.\:\s*(.+?)\s+Venc/i) ||

                extrair(/Beneficiário\:\s*(.+?)\s+Venc/i) ||

                extrair(/Fornecedor\:\s*(.+?)\s+Venc/i),

            vencimento:
                extrair(/Venc(?:imento)?\:\s*([0-9\/, ]+)/i),

            valor:
                extrair(/Valor\:\s*([\d.,]+)/i)
        };

        tarefas.push(tarefa);
    });

    console.log("ZEEV | tarefas capturadas:", tarefas);

    return tarefas;
}