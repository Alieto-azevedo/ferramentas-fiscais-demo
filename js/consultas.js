import { buscarHistorico } from "./services/historicoService.js";
document.addEventListener("DOMContentLoaded", function () {

    const docInput = document.getElementById('docInput');
    const docMsg = document.getElementById('docMsg');
    const btnSefaz = document.getElementById('btnSefaz');
const btnConsultarFornecedor = document.getElementById('btnConsultarFornecedor');

const acaoSefaz = document.getElementById('acaoSefaz');
const acaoFornecedor = document.getElementById('acaoFornecedor');
    
    const infoChave = document.getElementById('infoChave');

    let chaveAtual = null;
    let cnpjAtual = null;
    let ultimoSalvo = null;
	let timeoutConsulta = null;

    function limparNumeros(valor) { return valor.replace(/\D/g, ''); }

    const estados = {
        "11": "Rondônia","12": "Acre","13": "Amazonas","14": "Roraima","15": "Pará","16": "Amapá","17": "Tocantins",
        "21": "Maranhão","22": "Piauí","23": "Ceará","24": "Rio Grande do Norte","25": "Paraíba","26": "Pernambuco",
        "27": "Alagoas","28": "Sergipe","29": "Bahia","31": "Minas Gerais","32": "Espírito Santo","33": "Rio de Janeiro",
        "35": "São Paulo","41": "Paraná","42": "Santa Catarina","43": "Rio Grande do Sul","50": "Mato Grosso do Sul",
        "51": "Mato Grosso","52": "Goiás","53": "Distrito Federal"
    };

    function copiarTexto(texto) {
        navigator.clipboard.writeText(texto);
        docMsg.textContent = "Copiado: " + texto;
    }
	function validarCNPJ(cnpj) {

    if (cnpj.length !== 14 || /^(\d)\1+$/.test(cnpj)) {
        return false;
    }

    const calc = (base, pesos) => {

        const soma = pesos.reduce((acc, peso, i) => {
            return acc + parseInt(base[i]) * peso;
        }, 0);

        const resto = soma % 11;

        return resto < 2 ? 0 : 11 - resto;
    };

    const pesos1 = [5,4,3,2,9,8,7,6,5,4,3,2];
    const pesos2 = [6,5,4,3,2,9,8,7,6,5,4,3,2];

    const dig1 = calc(cnpj, pesos1);
    const dig2 = calc(cnpj, pesos2);

    return (
        dig1 === parseInt(cnpj[12]) &&
        dig2 === parseInt(cnpj[13])
    );
}

async function consultarBrasilAPI(cnpj) {

    try {

        const response = await fetch(
            `https://brasilapi.com.br/api/cnpj/v1/${cnpj}`
        );

        if (!response.ok) {
            throw new Error("Erro na consulta");
        }

        return await response.json();

    } catch (erro) {

        console.error("Erro BrasilAPI:", erro);

        return null;
    }
}
async function obterResumoFornecedor(cnpj) {

    const lista = await buscarHistorico(cnpj);

    const totalNotas = lista.length;

    const comRetencao = lista.filter(nota => {
        return Number(nota.totalRet) > 0;
    }).length;

    const semRetencao = totalNotas - comRetencao;

    return {
        totalNotas,
        comRetencao,
        semRetencao
    };
}

async function mostrarInfoSimples(data) {

    if (!data) {
        docMsg.textContent = "Erro ao consultar BrasilAPI";
        docMsg.className = "resultado loading";
        return;
    }

    const optante =
        data.opcao_pelo_simples === true ||
        data.opcao_pelo_simples === "S" ||
        data.opcao_pelo_mei === true ||
        data.opcao_pelo_mei === "S";

    const status = optante
        ? "🟢 Optante Simples Nacional"
        : "🔴 Não optante Simples Nacional";
	const resumo = await obterResumoFornecedor(cnpjAtual);

    docMsg.innerHTML = `
    <strong>${status}</strong><br>

    ${data.razao_social || "Sem razão social"}<br>

    Situação: ${data.descricao_situacao_cadastral || "N/A"}

    <hr style="
        margin:10px 0;
        border:none;
        border-top:1px solid rgba(255,255,255,0.08);
    ">

    <strong>📄 Histórico interno</strong><br>

    Total notas: ${resumo.totalNotas}<br>

    Com retenção: ${resumo.comRetencao}<br>

    Sem retenção: ${resumo.semRetencao}
`;

    docMsg.className = optante
        ? "resultado sucesso"
        : "resultado erro";
}

    // SALVAR HISTÓRICO
    function salvarHistorico(tipo, valor) {
        if (ultimoSalvo === valor) return;
        ultimoSalvo = valor;

        let historico = JSON.parse(localStorage.getItem("historicoConsultas")) || [];
        const data = new Date().toLocaleString("pt-BR");

        historico = historico.filter(item => item.valor !== valor);

        historico.unshift({
            tipo: tipo,
            valor: valor,
            data: data
        });

        if (historico.length > 10) {
            historico.pop();
        }

        localStorage.setItem("historicoConsultas", JSON.stringify(historico));
    }

    function mostrarInfoChave(chave) {
        const ufCodigo = chave.substring(0, 2);
        const estado = estados[ufCodigo] || ufCodigo;
        const ano = "20" + chave.substring(2, 4);
        const mes = chave.substring(4, 6);
        const cnpj = chave.substring(6, 20);
        const modelo = chave.substring(20, 22);
        const serie = chave.substring(22, 25);
        let numeroNF = parseInt(chave.substring(25, 34));

        infoChave.innerHTML = `
            <b>UF:</b> ${estado}<br>
            <b>Emissão:</b> ${mes}/${ano}<br>
            <b>Modelo:</b> ${modelo}<br>
            <b>Série:</b> ${serie}<br>
            <b>Número NF:</b> 
                <span class="clicavel" data-copy="${numeroNF}">
                    ${numeroNF} 🔗
                </span><br>
            <b>CNPJ:</b> 
                <span class="clicavel" data-copy="${cnpj}">
                    ${cnpj} 🔗
                </span>
        `;

        document.querySelectorAll('.clicavel').forEach(el => {
            el.addEventListener('click', function () {
                copiarTexto(this.getAttribute('data-copy'));
            });
        });
    }

    docInput.addEventListener('input', function () {
        let limpa = limparNumeros(docInput.value);
        docInput.value = limpa;

        acaoSefaz.style.display = 'none';
		acaoFornecedor.style.display = 'none';
        
        chaveAtual = null;
        cnpjAtual = null;
        infoChave.innerHTML = "";

        if (limpa.length === 44) {
            docInput.classList.add('valido');
            docInput.classList.remove('invalido');
            docMsg.textContent = "Chave NF-e válida ✔";
			docMsg.className = "resultado sucesso";
            navigator.clipboard.writeText(limpa);

            acaoSefaz.style.display = 'block';
			acaoFornecedor.style.display = 'none';
            chaveAtual = limpa;
            mostrarInfoChave(limpa);

            salvarHistorico("CHAVE", limpa);

        } else if (limpa.length === 14) {

    if (!validarCNPJ(limpa)) {

        docInput.classList.add('invalido');
        docInput.classList.remove('valido');

        docMsg.textContent = "CNPJ inválido";
        docMsg.className = "resultado erro";

        return;
    }

    docInput.classList.add('valido');
    docInput.classList.remove('invalido');

   docMsg.textContent = "Consultando BrasilAPI...";
docMsg.className = "resultado loading";

    navigator.clipboard.writeText(limpa);

    
    cnpjAtual = limpa;
	
	acaoFornecedor.style.display = 'block';
	
    salvarHistorico("CNPJ", limpa);

    clearTimeout(timeoutConsulta);

    timeoutConsulta = setTimeout(async () => {

        const dados = await consultarBrasilAPI(limpa);

        mostrarInfoSimples(dados);

    }, 500);

        } else {
            docInput.classList.add('invalido');
            docInput.classList.remove('valido');
            docMsg.textContent = "Digite um CNPJ (14) ou chave NF-e (44)";
			docMsg.className = "resultado erro";
        }
    });

    // ENTER PARA CONSULTAR
    docInput.addEventListener("keypress", function(e) {
        if (e.key === "Enter") {
            if (chaveAtual) btnSefaz.click();
            
        }
    });

    // BOTÕES
    btnConsultarFornecedor.addEventListener('click', function () {

    if (!cnpjAtual) return;

    const url = chrome.runtime.getURL(
        `consulta-fornecedor.html?cnpj=${cnpjAtual}`
    );

    chrome.tabs.create({ url });
});

});