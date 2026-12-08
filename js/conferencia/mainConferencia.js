import { initDB, carregarHistoricoNotas as carregarIDB } from "/js/services/storageDB.js";
import { carregarDados, carregarHistorico } from "./estadoConferencia.js";
import { renderTabela } from "./tabelaRenderer.js";
import { iniciarEventos } from "./eventosConferencia.js";
import { store } from "../core/store.js";
import { reprocessarBaseService } from "../services/conferenciaService.js";
import { mostrarToast } from "../services/toastService.js";

document.addEventListener("DOMContentLoaded", async () => {

    console.log("📄 conferencia.html carregada");

    // 🔥 garante DB pronto
    await initDB();
    console.log("✅ DB pronto antes de continuar");

    // ================= EVENTOS =================
    iniciarEventos();

    // ================= BOTÕES =================
    const btnReprocessarBase = document.getElementById("btnReprocessarBase");

    btnReprocessarBase?.addEventListener("click", async () => {

        console.log("♻️ Reprocessar base clicado");

        const resultado = await reprocessarBaseService();

        if (!resultado.sucesso) {
            mostrarToast("Não há base para reprocessar.", "error");
            return;
        }

        mostrarToast("Base reprocessada com sucesso!", "success");
    });

    // ================= BASE HISTÓRICA =================
    const historico = carregarHistorico();

    let historicoNotas = [];

    try {
        historicoNotas = await carregarIDB();
    } catch (e) {
        console.error("Erro ao carregar historicoNotas:", e);
        historicoNotas = [];
    }

    // 🔥 IMPORTANTÍSSIMO: sincroniza no STORE
    store.setHistoricoNotas(historicoNotas);

    // ================= DADOS DA CONFERÊNCIA =================
    const dadosBrutos = JSON.parse(localStorage.getItem("dadosConferencia")) || [];

    const dados = carregarDados(dadosBrutos);

    // ================= STORE =================
    store.setState({
        dados,
        historico,
        dadosFiltrados: dados,
        colunaOrdenada: null,
        ordemAsc: true
    });

    // 🔥 sincroniza histórico derivado também
    store.setHistorico(historico);

    // ================= RENDER =================
    store.subscribe((state) => {
        renderTabela(state.dadosFiltrados);
    });

    renderTabela(dados);
});