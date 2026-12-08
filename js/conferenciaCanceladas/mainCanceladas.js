import {
    tratarCanceladas,
    compararComBase,
    getBaseNotas,
    aplicarFiltro,
    removerCanceladasDaBase
} from "../services/canceladasService.js";

let estadoCanceladas = [];
let confirmacaoAtiva = false;

console.log("Canceladas.js carregado");

document.addEventListener("DOMContentLoaded", () => {

    const btnUpload = document.getElementById("btnUploadCanceladas");
    const inputFile = document.getElementById("inputCSVCanceladas");
    const btnRemover = document.getElementById("btnRemoverCanceladas");
    const filtro = document.getElementById("filtroStatus");

    if (btnUpload && inputFile) {
        btnUpload.addEventListener("click", () => inputFile.click());
    }

    if (inputFile) {
        inputFile.addEventListener("change", () => {
            const file = inputFile.files[0];
            if (file) lerPlanilha(file);
        });
    }

    if (btnRemover) {
        btnRemover.addEventListener("click", () => {

            if (!confirmacaoAtiva) {
                confirmacaoAtiva = true;

                btnRemover.innerText = "⚠️ Confirmar remoção";
                btnRemover.style.background = "#dc2626";

                setTimeout(() => {
                    confirmacaoAtiva = false;
                    btnRemover.innerText = "Remover notas canceladas da base";
                    btnRemover.style.background = "";
                }, 5000);

                return;
            }

            const baseAtualizada = removerCanceladasDaBase(window.canceladasEncontradas || []);

            mostrarToast("Notas canceladas removidas com sucesso", "success");

            estadoCanceladas = estadoCanceladas.map(n => ({
                ...n,
                status: baseAtualizada.some(b =>
                    b.numero === n.numero
                ) ? n.status : n.status
            }));

            renderTabelaCanceladas(estadoCanceladas);

            confirmacaoAtiva = false;

            btnRemover.innerText = "Remover notas canceladas da base";
            btnRemover.style.background = "";
        });
    }

    if (filtro) {
        filtro.addEventListener("change", () => {
            renderTabelaCanceladas(estadoCanceladas);
        });
    }
});

// ================= XLSX =================

async function lerPlanilha(file) {

    const reader = new FileReader();

    reader.onload = async function (e) {

        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });

        const sheet = workbook.Sheets[workbook.SheetNames[0]];

        const json = XLSX.utils.sheet_to_json(sheet, { defval: "" });

        console.log("📄 CSV LIDO:", json);

        const tratados = tratarCanceladas(json);

        console.log("🧹 TRATADAS:", tratados.length);

        const base = await getBaseNotas();

        console.log("📦 BASE:", base.length);

        const comparado = await compararComBase(tratados, base);

        console.log("🔎 COMPARADO:", comparado.length);

        estadoCanceladas = comparado;

        renderTabelaCanceladas(comparado);
    };

    reader.readAsArrayBuffer(file);
}

// ================= TABELA =================

function renderTabelaCanceladas(lista) {

    const container = document.getElementById("resultadoCanceladas");

    if (!container) return;

    const listaFiltrada = aplicarFiltro(
        lista,
        document.getElementById("filtroStatus")?.value
    );

    if (!listaFiltrada.length) {
        container.innerHTML = "<p>Nenhuma nota cancelada encontrada.</p>";
        return;
    }

    let html = `<table class="tabela-canceladas"><thead>
        <tr>
            <th>Número</th>
            <th>Data Emissão</th>
            <th>Prestador</th>
            <th>Tomador</th>
            <th>Valor</th>
            <th>Status</th>
        </tr>
    </thead><tbody>`;

    listaFiltrada.forEach(nota => {

        const cor = nota.status === "ENCONTRADA"
            ? "#bbf7d0"
            : "#f3f4f6";

        html += `
        <tr style="background:${cor}">
            <td>${nota.numero}</td>
            <td>${nota.dataEmissao}</td>
            <td>${nota.cnpjPrestador}</td>
            <td>${nota.nomeTomador}<br>
                ${nota.cnpjTomador}</td>
            <td>${nota.valor.toFixed(2)}</td>
            <td>
                <span class="status-badge ${nota.status === "ENCONTRADA" ? "ok" : "erro"}">
                    ${nota.status === "ENCONTRADA" ? "ENCONTRADA" : "NÃO ENCONTRADA"}
                </span>
            </td>
        </tr>`;
    });

    html += "</tbody></table>";

    container.innerHTML = html;

    window.canceladasEncontradas = listaFiltrada.filter(n => n.status === "ENCONTRADA");
}

// ================= TOAST =================

function mostrarToast(msg, tipo = "success") {

    const toast = document.createElement("div");

    toast.innerText = msg;

    toast.style.position = "fixed";
    toast.style.top = "20px";
    toast.style.left = "50%";
    toast.style.transform = "translateX(-50%)";
    toast.style.padding = "10px 14px";
    toast.style.borderRadius = "8px";
    toast.style.fontSize = "12px";
    toast.style.zIndex = "9999";
    toast.style.color = "white";

    toast.style.background =
        tipo === "success" ? "#16a34a" :
        tipo === "error" ? "#dc2626" :
        "#334155";

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 2500);
}