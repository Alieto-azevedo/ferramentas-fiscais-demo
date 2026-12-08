import { buscarHistorico } from "../services/historicoService.js";

document.addEventListener("DOMContentLoaded", () => {

    const btnBuscar = document.getElementById("btnBuscar");
    const input = document.getElementById("buscaFornecedor");
    const tbody = document.querySelector("#tabelaConsulta tbody");
    const form = document.getElementById("formBusca");
    const thData = document.getElementById("thData");
	const consultaAutomaticaInfo = document.getElementById("consultaAutomaticaInfo");

    //  KPIs
    const kpiTotalNotas = document.getElementById("kpiTotalNotas");
    const kpiComRetencao = document.getElementById("kpiComRetencao");
    const kpiSemRetencao = document.getElementById("kpiSemRetencao");
    const kpiValorTotal = document.getElementById("kpiValorTotal");
    const kpiRetencaoTotal = document.getElementById("kpiRetencaoTotal");
    const kpiTicketMedio = document.getElementById("kpiTicketMedio");

    let ordemDataDesc = true;
    let ultimaLista = [];

    btnBuscar.addEventListener("click", buscar);

    form.addEventListener("submit", function(e) {
        e.preventDefault();
        buscar();
    });

    thData.addEventListener("click", () => {

        ordemDataDesc = !ordemDataDesc;

        atualizarIndicadorOrdenacao();
		const params = new URLSearchParams(window.location.search);

		const cnpjParametro = params.get("cnpj");

	if (cnpjParametro) {

    input.value = cnpjParametro;

    buscar();
}

        renderTabela(ultimaLista);
    });

    atualizarIndicadorOrdenacao();

    // 🔥 AGORA ASSÍNCRONO
    async function buscar() {

        const termo = input.value.trim();

        if (!termo) return;

        const filtrado = await buscarHistorico(termo);

        ultimaLista = filtrado;

        atualizarKPIs(filtrado);

        renderTabela(filtrado);
    }

    function renderTabela(lista) {

        tbody.innerHTML = "";

        // 🔥 proteção total
        const listaSegura = Array.isArray(lista)
            ? [...lista]
            : [];

        // 🔥 ordenação por data
        listaSegura.sort((a, b) => {

            const dataA = converterData(a.data);
            const dataB = converterData(b.data);

            return ordemDataDesc
                ? dataB - dataA
                : dataA - dataB;
        });

        listaSegura.forEach(nota => {

            const valor = Number(nota.valor) || 0;
            const totalRet = Number(nota.totalRet) || 0;

            const tr = document.createElement("tr");

            tr.innerHTML = `
                <td>${nota.numero || "-"}</td>
                <td>${nota.data || ""}</td>
                <td>${nota.fornecedor || ""}</td>
                <td>${nota.cnpj || ""}</td>
                <td>${valor.toFixed(2)}</td>
                <td>${totalRet.toFixed(2)}</td>
            `;

            tbody.appendChild(tr);
        });

        // 🔥 feedback quando não houver resultado
        if (listaSegura.length === 0) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align:center; color:#64748b;">
                        Nenhum resultado encontrado
                    </td>
                </tr>
            `;
        }
    }

    function atualizarKPIs(lista) {

        const listaSegura = Array.isArray(lista)
            ? lista
            : [];

        const totalNotas = listaSegura.length;

        const notasComRetencao = listaSegura.filter(nota => {
            return Number(nota.totalRet) > 0;
        }).length;

        const notasSemRetencao = totalNotas - notasComRetencao;

        const valorTotal = listaSegura.reduce((acc, nota) => {
            return acc + (Number(nota.valor) || 0);
        }, 0);

        const retencaoTotal = listaSegura.reduce((acc, nota) => {
            return acc + (Number(nota.totalRet) || 0);
        }, 0);

        const ticketMedio = totalNotas > 0
            ? valorTotal / totalNotas
            : 0;

        kpiTotalNotas.textContent = totalNotas;

        kpiComRetencao.textContent = notasComRetencao;

        kpiSemRetencao.textContent = notasSemRetencao;

        kpiValorTotal.textContent = formatarMoeda(valorTotal);

        kpiRetencaoTotal.textContent = formatarMoeda(retencaoTotal);

        kpiTicketMedio.textContent = formatarMoeda(ticketMedio);
    }

    function converterData(dataStr) {

        if (!dataStr) return new Date(0);

        const partes = dataStr.split("/");

        if (partes.length !== 3) return new Date(0);

        const [dia, mes, ano] = partes;

        return new Date(ano, mes - 1, dia);
    }

    function atualizarIndicadorOrdenacao() {

        thData.innerHTML = ordemDataDesc
            ? "Data ↓"
            : "Data ↑";
    }

    function formatarMoeda(valor) {

        return valor.toLocaleString("pt-BR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }
	const params = new URLSearchParams(window.location.search);

const cnpjParametro = params.get("cnpj");

if (cnpjParametro) {

    input.value = cnpjParametro;

    consultaAutomaticaInfo.style.display = "block";

    consultaAutomaticaInfo.innerHTML = `
        🔎 Consulta automática finalizada para o CNPJ:
        <strong>${cnpjParametro}</strong>
    `;

    setTimeout(() => {
        buscar();
    }, 100);
}

});