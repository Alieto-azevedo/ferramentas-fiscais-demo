import {
    garantirDB,
    salvarHistoricoNotas as salvarIDB,
    carregarHistoricoNotas as carregarIDB
} from "/js/services/storageDB.js";

// ================= HELPERS =================

function normalizarCNPJ(cnpj) {
    return (cnpj || "").replace(/\D/g, "");
}

function normalizarTexto(valor) {
    return String(valor || "").trim();
}

function numeroBR(valor) {

    if (!valor) return 0;

    return parseFloat(
        String(valor)
            .replace(/\./g, "")
            .replace(",", ".")
    ) || 0;
}

// 🔥 CHAVE ÚNICA

function gerarChave(n) {

    return [
        normalizarTexto(n.numero),
        normalizarCNPJ(n.cnpj),
        normalizarTexto(n.data)
    ].join("|");
}

// ================= DB SAFE =================

async function getHistoricoSeguro() {

    await garantirDB();

    const dados = await carregarIDB();

    if (!Array.isArray(dados)) {
        return [];
    }

    // 🔥 MIGRAÇÃO LEGADO AUTOMÁTICA

    return dados.map(n => {

        if (!n.aliquotas) {

            n.aliquotas = {
                ir: n.aliquotaIR || 0,
                csll: n.aliquotaCSLL || 0,
                cofins: n.aliquotaCOFINS || 0,
                pis: n.aliquotaPIS || 0,
                inss: n.aliquotaINSS || 0,
                iss: n.aliquotaISS || 0
            };
        }

        return n;
    });
}

// ================= PROCESSAMENTO =================

export function processarNotasService(dados) {

    if (!Array.isArray(dados)) return [];

    return dados.map(nota => {

        const numero = nota["Documento"] || "-";

        const data = nota["Data de emissao"] || "";

        const fornecedor = (
            nota["Nome destinatario/emitente"] || ""
        )
            .trim()
            .substring(0, 40);

        const cnpj = normalizarCNPJ(
            nota["CPF/CNPJ"] ||
            nota["CNPJ"] ||
            nota["Documento do prestador"] ||
            ""
        );

        const valor =
            numeroBR(nota["Valor total do servico"]);

        const ir = numeroBR(nota["IRRF"]);
        const csll = numeroBR(nota["CSLL"]);
        const cofins = numeroBR(nota["COFINS"]);
        const pis = numeroBR(nota["PIS/PASEP"]);
        const inss = numeroBR(nota["INSS"]);
        const iss = numeroBR(nota["ISS"]);

        return {
            numero,
            data,
            fornecedor,
            cnpj,
            valor,
            ir,
            csll,
            cofins,
            pis,
            inss,
            iss,
            totalRet:
                ir +
                csll +
                cofins +
                pis +
                inss +
                iss
        };
    });
}

// ================= GARANTE FORNECEDOR =================

function garantirFornecedor(hist, cnpj, fornecedor) {

    if (!hist.fornecedores[cnpj]) {

        hist.fornecedores[cnpj] = {

            nome: fornecedor,

            totalNotas: 0,

            comRetencao: 0,

            aliquotasIR: [],
            aliquotasCSLL: [],
            aliquotasCOFINS: [],
            aliquotasPIS: [],
            aliquotasINSS: [],
            aliquotasISS: []
        };
    }

    const fornecedorHist =
        hist.fornecedores[cnpj];

    fornecedorHist.aliquotasIR ??= [];
    fornecedorHist.aliquotasCSLL ??= [];
    fornecedorHist.aliquotasCOFINS ??= [];
    fornecedorHist.aliquotasPIS ??= [];
    fornecedorHist.aliquotasINSS ??= [];
    fornecedorHist.aliquotasISS ??= [];

    return fornecedorHist;
}

// ================= MERGE BASE =================

export async function mergeBaseNotasService(novasNotas) {

    await garantirDB();

    if (!Array.isArray(novasNotas) || !novasNotas.length) {
        return 0;
    }

    let historicoNotas =
        await getHistoricoSeguro();

    let historico =
        obterHistoricoRetencoes();

    const mapa = new Map();

    historicoNotas.forEach(n => {
        mapa.set(gerarChave(n), n);
    });

    let adicionadas = 0;
    let alteradas = 0;

    for (const nota of novasNotas) {

        if (!nota) continue;

        const numero = nota["Documento"] || "-";

        const data = nota["Data de emissao"] || "";

        const fornecedor = (
            nota["Nome destinatario/emitente"] || ""
        )
            .trim()
            .substring(0, 40);

        const cnpj = normalizarCNPJ(
            nota["CPF/CNPJ"] ||
            nota["CNPJ"] ||
            nota["Documento do prestador"] ||
            ""
        );

        const valor =
            numeroBR(nota["Valor total do servico"]);

        if (!numero && !cnpj && valor === 0) {
            continue;
        }

        const ir = numeroBR(nota["IRRF"]);
        const csll = numeroBR(nota["CSLL"]);
        const cofins = numeroBR(nota["COFINS"]);
        const pis = numeroBR(nota["PIS/PASEP"]);
        const inss = numeroBR(nota["INSS"]);
        const iss = numeroBR(nota["ISS"]);

        const totalRet =
            ir +
            csll +
            cofins +
            pis +
            inss +
            iss;

        const aliquotas = {

            ir: valor > 0 ? (ir / valor) * 100 : 0,

            csll: valor > 0 ? (csll / valor) * 100 : 0,

            cofins: valor > 0 ? (cofins / valor) * 100 : 0,

            pis: valor > 0 ? (pis / valor) * 100 : 0,

            inss: valor > 0 ? (inss / valor) * 100 : 0,

            iss: valor > 0 ? (iss / valor) * 100 : 0
        };

        const registro = {

            numero,
            data,
            fornecedor,
            cnpj,
            valor,

            ir,
            csll,
            cofins,
            pis,
            inss,
            iss,

            totalRet,

            // 🔥 PADRÃO NOVO
            aliquotas
        };

        const chave =
            gerarChave(registro);

        // ================= HISTÓRICO =================

        const fornecedorHist =
            garantirFornecedor(
                historico,
                cnpj,
                fornecedor
            );

        fornecedorHist.totalNotas++;

        if (totalRet > 0) {
            fornecedorHist.comRetencao++;
        }

        if (aliquotas.ir > 0) {
            fornecedorHist.aliquotasIR.push(
                Number(aliquotas.ir.toFixed(2))
            );
        }

        if (aliquotas.csll > 0) {
            fornecedorHist.aliquotasCSLL.push(
                Number(aliquotas.csll.toFixed(2))
            );
        }

        if (aliquotas.cofins > 0) {
            fornecedorHist.aliquotasCOFINS.push(
                Number(aliquotas.cofins.toFixed(2))
            );
        }

        if (aliquotas.pis > 0) {
            fornecedorHist.aliquotasPIS.push(
                Number(aliquotas.pis.toFixed(2))
            );
        }

        if (aliquotas.inss > 0) {
            fornecedorHist.aliquotasINSS.push(
                Number(aliquotas.inss.toFixed(2))
            );
        }

        if (aliquotas.iss > 0) {
            fornecedorHist.aliquotasISS.push(
                Number(aliquotas.iss.toFixed(2))
            );
        }

        // ================= MERGE =================

        if (mapa.has(chave)) {

            mapa.set(chave, registro);

            alteradas++;

        } else {

            mapa.set(chave, registro);

            adicionadas++;
        }
    }

    const novaBase =
        Array.from(mapa.values());

    await salvarIDB(novaBase);

    salvarHistoricoRetencoes(historico);

    return adicionadas + alteradas;
}

// ================= REPROCESSAR =================

export async function reprocessarBaseService() {

    const historicoNotas =
        await getHistoricoSeguro();

    if (!historicoNotas.length) {
        return { sucesso: false };
    }

    let historico = {
        fornecedores: {}
    };

    historicoNotas.forEach(nota => {

        const cnpj =
            normalizarCNPJ(nota.cnpj);

        const fornecedorHist =
            garantirFornecedor(
                historico,
                cnpj,
                nota.fornecedor
            );

        fornecedorHist.totalNotas++;

        if ((nota.totalRet || 0) > 0) {
            fornecedorHist.comRetencao++;
        }

        const aliq = nota.aliquotas || {};

        if (aliq.ir > 0)
            fornecedorHist.aliquotasIR.push(aliq.ir);

        if (aliq.csll > 0)
            fornecedorHist.aliquotasCSLL.push(aliq.csll);

        if (aliq.cofins > 0)
            fornecedorHist.aliquotasCOFINS.push(aliq.cofins);

        if (aliq.pis > 0)
            fornecedorHist.aliquotasPIS.push(aliq.pis);

        if (aliq.inss > 0)
            fornecedorHist.aliquotasINSS.push(aliq.inss);

        if (aliq.iss > 0)
            fornecedorHist.aliquotasISS.push(aliq.iss);
    });

    salvarHistoricoRetencoes(historico);

    return {
        sucesso: true
    };
}

// ================= HISTÓRICO =================

export async function obterHistoricoNotas() {
    return await getHistoricoSeguro();
}

export async function salvarHistoricoNotas(lista) {

    if (!Array.isArray(lista)) return;

    await salvarIDB(lista);
}

// ================= RETENÇÕES =================

export function obterHistoricoRetencoes() {

    return JSON.parse(
        localStorage.getItem("historicoRetencoes")
    ) || {
        fornecedores: {}
    };
}

export function salvarHistoricoRetencoes(obj) {

    localStorage.setItem(
        "historicoRetencoes",
        JSON.stringify(obj)
    );
}