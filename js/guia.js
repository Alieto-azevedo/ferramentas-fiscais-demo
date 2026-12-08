document.addEventListener("DOMContentLoaded", function () {

    const guiaConteudo = document.getElementById('guiaConteudo');
    let guiaAtual = null;
    let botaoAtual = null;

    function toggleGuia(nome, conteudo, botao) {
        if (guiaAtual === nome) {
            guiaConteudo.innerHTML = "";
            guiaAtual = null;
            if (botaoAtual) botaoAtual.classList.remove('ativo');
            botaoAtual = null;
            return;
        }

        guiaConteudo.innerHTML = conteudo;
        guiaAtual = nome;

        if (botaoAtual) botaoAtual.classList.remove('ativo');
        botao.classList.add('ativo');
        botaoAtual = botao;
    }

    function cardNota(titulo, tipo, cfopNota, cfopEntrada, situacao, estoque, contas) {
        return `
            <div class="card">
                <b>${titulo}</b>
                <div class="info-grid">
                    <div class="info-box"><span>Tipo Entrada</span><strong>${tipo}</strong></div>
                    <div class="info-box"><span>CFOP Nota</span><strong>${cfopNota}</strong></div>
                    <div class="info-box"><span>CFOP Entrada</span><strong>${cfopEntrada}</strong></div>
                    <div class="info-box"><span>Situação</span><strong>${situacao}</strong></div>
                    <div class="info-box"><span>Estoque</span><strong>${estoque}</strong></div>
                    <div class="info-box"><span>Plano de Contas</span><strong>${contas}</strong></div>
                </div>
            </div>
        `;
    }

    // BOTÕES GUIA

    document.getElementById('btnTriangulacao').addEventListener('click', function () {
        toggleGuia('triangulacao',
            cardNota("Primeira Nota", "T01", "6119", "2118", "S1", "SL", "1.1.01") +
            cardNota("Segunda Nota", "T02", "6923", "2923", "S5", "Não", "Não") +
            cardNota("Terceira Nota", "T03", "6120", "2121", "S5", "2° Nota", "1.1.02")
        , this);
    });

    document.getElementById('btnBonificacao').addEventListener('click', function () {
        toggleGuia('bonificacao',
            cardNota("Bonificação", "T04", "6910", "2910", "S2", "Sim", "Não")
        , this);
    });

    document.getElementById('btnCompraRevenda').addEventListener('click', function () {
        toggleGuia('comprarevenda',
            cardNota("Compra para Revenda", "Compra", "6102", "2102", "S5", "Sim", "1.1.01") +
            cardNota("Entre Empresas", "Compra", "6102", "2102", "S5", "Sim", "1.1.02")
        , this);
    });

    document.getElementById('btnImobilizado').addEventListener('click', function () {
        toggleGuia('imobilizado',
            cardNota("Imobilizado", "Imobilizado", "6102", "2551", "S3", "Sim", "1.2.01")
        , this);
    });

    document.getElementById('btnConsignacao').addEventListener('click', function () {
        toggleGuia('consignacao',
            cardNota("Entre Empresas", "T05", "6114 / 6113", "2113", "S4", "Não", "1.1.02") +
            cardNota("Cobrança Consignação", "T05", "6114 / 6113", "2113", "S4", "Não", "1.1.01")
        , this);
    });

    document.getElementById('btnCompraEntregaFutura').addEventListener('click', function () {
        toggleGuia('entregaFutura',
            cardNota("Compra Entrega Futura", "T06", "6922", "2922", "-", "Não", "1.1.01") +
            cardNota("Entrega Remessa Futura", "T07", "6117", "2117", "-", "Sim", "Não")
        , this);
    });

});