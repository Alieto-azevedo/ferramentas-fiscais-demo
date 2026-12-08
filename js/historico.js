document.addEventListener("DOMContentLoaded", function () {

    const btnLimpar = document.getElementById("btnLimparHistorico");

    // Botão limpar histórico com confirmação
    btnLimpar.addEventListener("click", () => {
        if (confirm("Deseja limpar o histórico?")) {
            localStorage.removeItem("historicoConsultas");
            carregarHistorico();
        }
    });

    carregarHistorico();
});

// Carregar histórico na tela
function carregarHistorico() {
    const lista = document.getElementById("listaHistorico");
    lista.innerHTML = "";

    const historico = JSON.parse(localStorage.getItem("historicoConsultas")) || [];

    if (historico.length === 0) {
        lista.innerHTML = "<div class='card'>Nenhuma consulta ainda</div>";
        return;
    }

    historico.forEach(item => {
        const div = document.createElement("div");
        div.className = "card";

        div.innerHTML = `
            <b>${item.tipo}</b><br>
            ${item.valor}<br>
            <small>${item.data}</small>
        `;

        // Ao clicar no histórico, voltar para consultas
        div.addEventListener("click", () => {

    document.querySelector('[data-target="consultas"]').click();

    const input = document.getElementById("docInput");

    input.value = item.valor;

    // Simula Ctrl + V / digitação
    input.dispatchEvent(new Event("input", { bubbles: true }));

    // Opcional: foco no campo
    input.focus();
});

        lista.appendChild(div);
    });
}

// Função para salvar no histórico (usar no consultas.js)
function salvarHistorico(tipo, valor) {
    let historico = JSON.parse(localStorage.getItem("historicoConsultas")) || [];

    historico.unshift({
        tipo: tipo,
        valor: valor,
        data: new Date().toLocaleString()
    });

    // Limitar a 10 registros
    if (historico.length > 10) {
        historico.pop();
    }

    localStorage.setItem("historicoConsultas", JSON.stringify(historico));
}