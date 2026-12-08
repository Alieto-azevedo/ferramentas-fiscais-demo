document.addEventListener("DOMContentLoaded", function () {

    const erpConteudo = document.getElementById('erpConteudo');
    let erpAtual = null;
    let botaoAtual = null;

    function toggleErp(nome, conteudo, botao) {
        if (erpAtual === nome) {
            erpConteudo.innerHTML = "";
            erpAtual = null;
            if (botaoAtual) botaoAtual.classList.remove('ativo');
            botaoAtual = null;
            return;
        }
        erpConteudo.innerHTML = conteudo;
        erpAtual = nome;
        if (botaoAtual) botaoAtual.classList.remove('ativo');
        botao.classList.add('ativo');
        botaoAtual = botao;
    }

    function cardPrograma(nome, codigo) {
        return `
            <div class="card programa">
                <span>${nome}</span>
                <strong>${codigo}</strong>
            </div>
        `;
    }

    function cardLink(nome, url) {
        return `
            <div class="card programa card-link" data-url="${url}">
                <span>${nome}</span>
                <strong>Acessar</strong>
            </div>
        `;
    }

    // BOTÃO PROGRAMAS
    document.getElementById('btnProgramas').addEventListener('click', function () {
        toggleErp('programas',
            cardPrograma("Lançamento de NF", "101 FI") +
            cardPrograma("Lançamento de Título", "102 FI") +
            cardPrograma("Aglutinação", "103 FI") +
            cardPrograma("Baixa no caixa", "201 CX") +
            cardPrograma("Estorno NF", "104 FI") +
            cardPrograma("Manutenção NFSE", "301 LF") +
            cardPrograma("Manutenção NF", "302 LF")
        , this);
    });

    // BOTÃO SUPORTE
    document.getElementById('btnSuporte').addEventListener('click', function () {
        toggleErp('suporte',
            cardLink("Abrir chat de suporte", "https://exemplo.com.br/suporte")
        , this);
    });

    // EVENTO PARA LINKS DINÂMICOS (ESSENCIAL)
    document.addEventListener('click', function (e) {
        const card = e.target.closest('.card-link');

        if (card) {
            const url = card.getAttribute('data-url');
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    });

});