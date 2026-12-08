console.log("Conferencia.js carregado");
console.log("🔥 conferencia.js carregou");

import { 
    processarNotasService, 
    mergeBaseNotasService,
    reprocessarBaseService
} from "./services/conferenciaService.js";

import { mostrarToast } from "./services/toastService.js";

// ================= STATE =================

let ultimoCSVProcessado = null;
let processando = false;

// ================= INIT =================

document.addEventListener("DOMContentLoaded", () => {
    console.log("📍 Inicializando conferencia.js no DOM");
    console.log("URL ATUAL:", window.location.href);

    initConferencia();
});

// ================= CONTROLLER =================

function initConferencia() {

    const btnUpload = document.getElementById("btnUploadCSV");
    const inputCSV = document.getElementById("inputCSV");

    const btnUploadBase = document.getElementById("btnUploadCSVBase");
    const inputCSVBase = document.getElementById("inputCSVBase");

    const btnConsulta = document.getElementById("btnAbrirConsultaFornecedor");
    const btnReprocessarBase = document.getElementById("btnReprocessarBase");
    const btnAbrirConferenciaCanceladas = document.getElementById("btnAbrirConferenciaCanceladas");
    const btnDiagnostico = document.getElementById("btnDiagnostico");

    // ================= BOTÕES =================

    if (btnUpload && inputCSV) {
        btnUpload.addEventListener("click", () => inputCSV.click());
    }

    if (inputCSV) {
        inputCSV.addEventListener("change", () => {
            const file = inputCSV.files[0];
            if (file) lerCSV(file);
        });
    }

    if (btnUploadBase && inputCSVBase) {
        btnUploadBase.addEventListener("click", () => inputCSVBase.click());
    }

    if (inputCSVBase) {
        inputCSVBase.addEventListener("change", () => {
            const files = Array.from(inputCSVBase.files);
            importarCSVsParaBase(files);
        });
    }

    if (btnConsulta) {
        btnConsulta.addEventListener("click", () => {
            chrome.tabs.create({
                url: chrome.runtime.getURL("consulta-fornecedor.html")
            });
        });
    }

    if (btnAbrirConferenciaCanceladas) {
        btnAbrirConferenciaCanceladas.addEventListener("click", () => {
            chrome.tabs.create({
                url: chrome.runtime.getURL("conferencia-canceladas.html")
            });
        });
    }

    if (btnReprocessarBase) {
        btnReprocessarBase.addEventListener("click", async () => {
            await reprocessarBase();
        });
    }

    if (btnDiagnostico) {
        btnDiagnostico.addEventListener("click", abrirModalDiagnostico);
    }
}

// ================= MODAL DIAGNÓSTICO =================

function abrirModalDiagnostico() {

    if (document.getElementById("diagnostico-overlay")) return;

    const overlay = document.createElement("div");
    overlay.id = "diagnostico-overlay";
    overlay.className = "diag-overlay";

    overlay.innerHTML = `
        <div class="diag-modal">
            <h3>🔒 Acesso ao Diagnóstico</h3>

            <input type="password" id="inputSenha" placeholder="Digite a senha" />

            <div class="diag-actions">
                <button id="confirmarSenha">Entrar</button>
                <button id="cancelarSenha">Cancelar</button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    const inputSenha = document.getElementById("inputSenha");
    const btnConfirmar = document.getElementById("confirmarSenha");
    const btnCancelar = document.getElementById("cancelarSenha");

    btnConfirmar.addEventListener("click", () => {

        const senha = inputSenha.value.trim();

        if (senha === "2215") {

            chrome.tabs.create({
                url: chrome.runtime.getURL("diagnostico.html")
            });

            overlay?.remove();

        } else {

            mostrarToast?.("Senha incorreta", "error") || alert("Senha incorreta");

            inputSenha.classList.add("erro");
            setTimeout(() => inputSenha.classList.remove("erro"), 300);

            inputSenha.value = "";
            inputSenha.focus();
        }
    });

    inputSenha.addEventListener("keydown", (e) => {
        if (e.key === "Enter") btnConfirmar.click();
    });

    btnCancelar.addEventListener("click", () => {
        overlay?.remove();
    });

    inputSenha.focus();
}

// ================= CSV =================

function lerCSV(file) {

    if (processando) return;

    const reader = new FileReader();

    reader.onload = async (e) => {

        processando = true;

        mostrarToast("Processando CSV...", "info");

        try {
            const texto = e.target.result;
            const dados = converterCSV(texto);

            ultimoCSVProcessado = dados;

            await processarNotas(dados);

        } catch (err) {
            console.error("❌ erro CSV:", err);
            mostrarToast("Erro ao ler CSV", "error");
        }

        processando = false;
    };

    reader.readAsText(file);
}

function converterCSV(texto) {

    const linhas = texto.split(/\r?\n/).filter(l => l.trim() !== '');
    const cabecalho = linhas[0].split(';').map(h => h.trim());

    return linhas.slice(1).map(linha => {
        const colunas = linha.split(';');

        let obj = {};
        cabecalho.forEach((col, i) => {
            obj[col] = colunas[i]?.trim();
        });

        return obj;
    });
}

// ================= CONFERÊNCIA =================

async function processarNotas(dados) {

    try {

        if (!Array.isArray(dados)) {
            throw new Error("Dados inválidos no CSV");
        }

        const lista = processarNotasService(dados);

        localStorage.setItem("dadosConferencia", JSON.stringify(lista));

        const adicionadas = await mergeBaseNotasService(dados);

        mostrarToast(`Base atualizada (+${adicionadas})`, "success");

        chrome.tabs.create({
            url: chrome.runtime.getURL("conferencia.html")
        });

    } catch (e) {
        console.error("❌ Erro:", e);
        mostrarToast("Erro ao processar CSV.", "error");
    }
}

// ================= BASE =================

async function importarCSVsParaBase(files) {

    try {

        mostrarLoading("Importando base...");

        let total = 0;

        for (let i = 0; i < files.length; i++) {

            mostrarLoading(`Processando ${i + 1}/${files.length}...`);

            const dados = await lerArquivoAsync(files[i]);

            if (!Array.isArray(dados)) continue;

            total += await mergeBaseNotasService(dados);
        }

        mostrarToast(`Base atualizada! +${total}`, "success");

    } catch (e) {
        console.error("Erro:", e);
        mostrarToast("Erro ao importar base.", "error");
    } finally {
        esconderLoading();
    }
}

function lerArquivoAsync(file) {
    return new Promise(resolve => {
        const reader = new FileReader();

        reader.onload = (e) => {
            resolve(converterCSV(e.target.result));
        };

        reader.readAsText(file);
    });
}

// ================= REPROCESSAR =================

async function reprocessarBase() {

    try {

        const resultado = await reprocessarBaseService();

        if (!resultado?.sucesso) {
            mostrarToast("Não há base.", "error");
            return;
        }

        mostrarToast("Base reprocessada!", "success");

    } catch (e) {
        console.error(e);
        mostrarToast("Erro ao reprocessar base.", "error");
    }
}

// ================= LOADING =================

function mostrarLoading(texto = "Processando...") {
    const overlay = document.getElementById("loadingOverlay");
    const label = document.getElementById("loadingTexto");

    if (label) label.innerText = texto;
    if (overlay) overlay.classList.remove("hidden");
}

function esconderLoading() {
    const overlay = document.getElementById("loadingOverlay");
    if (overlay) overlay.classList.add("hidden");
}