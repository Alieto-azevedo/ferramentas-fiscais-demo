import { store } from "../core/store.js";
import { salvarHistorico } from "./estadoConferencia.js";
import { classificarFornecedor, calcularPercentualFornecedor } from "./historicoUtils.js";

export function exportarExcel() {

    const state = store.getState();

    const lista = state.dadosFiltrados.length
        ? state.dadosFiltrados
        : state.dados;

    const dados = lista.map(nota => {
        const hist = classificarFornecedor(nota.fornecedor, nota);
        const perc = calcularPercentualFornecedor(nota.fornecedor);

        return {
            "Nota": nota.numero,
            "Data": nota.data,
            "Fornecedor": nota.fornecedor,
            "CNPJ": (nota.cnpj || "").replace(/\D/g, ''),
            "Valor": nota.valor,
            "IR": nota.ir,
            "CSLL": nota.csll,
            "COFINS": nota.cofins,
            "PIS": nota.pis,
            "INSS": nota.inss,
            "ISS": nota.iss,
            "Total Ret.": nota.totalRet,
            "Histórico": hist.texto,
            "% Ret": perc
        };
    });

    const ws = XLSX.utils.json_to_sheet(dados);

    ws["!cols"] = [
        { wch: 10 },
        { wch: 12 },
        { wch: 30 },
        { wch: 18 },
        { wch: 12 },
        { wch: 10 },
        { wch: 10 },
        { wch: 10 },
        { wch: 10 },
        { wch: 10 },
        { wch: 10 },
        { wch: 14 },
        { wch: 18 },
        { wch: 10 }
    ];

    ws["!autofilter"] = { ref: ws["!ref"] };
    ws["!freeze"] = { ySplit: 1 };

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Conferência");

    XLSX.writeFile(wb, "conferencia_nfse.xlsx");
}

export function importarBase(file) {
    const reader = new FileReader();

    reader.onload = function (e) {
        const novo = JSON.parse(e.target.result);

        // 🔥 CORRIGIDO
        salvarHistorico(novo);

        store.setState({
            historico: novo
        });

        if (Array.isArray(novo)) {
            localStorage.setItem("historicoNotas", JSON.stringify(novo));
        } else if (novo.notasProcessadas) {
            localStorage.setItem("historicoNotas", JSON.stringify(novo.notasProcessadas));
        }

        alert("Base importada!");
    };

    reader.readAsText(file);
}