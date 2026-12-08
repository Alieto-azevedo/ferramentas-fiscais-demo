import { store } from "../core/store.js";

// 🔥 util interno
function normalizarCNPJ(cnpj) {
    return (cnpj || "").replace(/\D/g, "");
}

export function classificarFornecedor(fornecedor, nota) {

    const { historico } = store.getState();

    const cnpj = normalizarCNPJ(nota.cnpj);

    // 🔥 PRIORIDADE: CNPJ
    let hist = historico?.fornecedores?.[cnpj];

    // 🔁 fallback (base antiga por nome)
    if (!hist) {
        hist = historico?.fornecedores?.[fornecedor];
    }

    if (!hist) return { texto: "NOVO", classe: "hist-novo" };

    const percRet = hist.comRetencao / hist.totalNotas;

    if (percRet > 0.8) {
        if (nota.totalRet === 0)
            return { texto: "ERRO", classe: "hist-erro" };
        return { texto: "RETÉM", classe: "hist-retem" };
    }

    if (percRet < 0.2) {
        if (nota.totalRet > 0)
            return { texto: "ERRO", classe: "hist-erro" };
        return { texto: "NÃO RETÉM", classe: "hist-nao-retem" };
    }

    return { texto: "VARIÁVEL", classe: "hist-variavel" };
}

export function calcularPercentualFornecedor(fornecedor, nota) {

    const { historico } = store.getState();

    let hist = null;

    // 🔥 se tiver nota, usa CNPJ
    if (nota?.cnpj) {
        const cnpj = normalizarCNPJ(nota.cnpj);
        hist = historico?.fornecedores?.[cnpj];
    }

    // 🔁 fallback nome (compatibilidade total)
    if (!hist) {
        hist = historico?.fornecedores?.[fornecedor];
    }

    if (!hist) return "-";

    const perc = (hist.comRetencao / hist.totalNotas) * 100;
    return perc.toFixed(0) + "%";
}

export function validarAliquotasNota(nota) {

    const { historico, historicoNotas } = store.getState();

    const cnpj = normalizarCNPJ(nota.cnpj);

    const hist = historico?.fornecedores?.[cnpj];

    // 🔥 REGRA DE NEGÓCIO
    if (!hist) return null;

    const percRet = hist.comRetencao / hist.totalNotas;

    // ❌ NÃO VALIDAR
    if (percRet < 0.8) {
        return null;
    }

    const impostos = ["ir", "csll", "cofins", "pis", "inss", "iss"];

    const resultado = {};

    impostos.forEach(imposto => {

        const atual = nota.aliquotas?.[imposto] || 0;

        // 🔥 pega histórico do fornecedor
        const notasFornecedor = historicoNotas.filter(n =>
            normalizarCNPJ(n.cnpj) === cnpj &&
            n.aliquotas &&
            n.aliquotas[imposto] > 0
        );

        if (!notasFornecedor.length) {
            resultado[imposto] = {
                atual,
                esperado: null,
                divergente: false
            };
            return;
        }

        // 🔥 calcula moda
        const mapa = {};

        notasFornecedor.forEach(n => {
            const aliq = Number(n.aliquotas[imposto].toFixed(2));
            mapa[aliq] = (mapa[aliq] || 0) + 1;
        });

        let esperado = null;
        let max = 0;

        for (let aliq in mapa) {
            if (mapa[aliq] > max) {
                max = mapa[aliq];
                esperado = Number(aliq);
            }
        }

        const tolerancia = 0.05;

        let divergente = false;

        // 🔥 REGRA COMPLETA
        if (esperado > 0 && atual === 0) divergente = true;
        else if (esperado === 0 && atual > 0) divergente = true;
        else if (Math.abs(atual - esperado) > tolerancia) divergente = true;

        resultado[imposto] = {
            atual,
            esperado,
            divergente
        };
    });

    return resultado;
}

// 🔥 AGORA USA CNPJ
export function obterAliquotaPadrao(fornecedor, nota) {

    const state = store.getState();
    const historicoNotas = state.historicoNotas || [];

    const cnpj = normalizarCNPJ(nota?.cnpj);

    const notasFornecedor = historicoNotas.filter(n =>
        normalizarCNPJ(n.cnpj) === cnpj &&
        n.aliquotaIR !== undefined &&
        n.aliquotaIR > 0
    );

    // fallback nome (base antiga)
    const listaFinal = notasFornecedor.length > 0 ? notasFornecedor : historicoNotas.filter(n =>
        n.fornecedor === fornecedor &&
        n.aliquotaIR !== undefined &&
        n.aliquotaIR > 0
    );

    if (listaFinal.length === 0) return null;

    const mapa = {};

    listaFinal.forEach(n => {
        const aliq = Number(n.aliquotaIR.toFixed(1));
        mapa[aliq] = (mapa[aliq] || 0) + 1;
    });

    let moda = null;
    let max = 0;

    for (let aliq in mapa) {
        if (mapa[aliq] > max) {
            max = mapa[aliq];
            moda = Number(aliq);
        }
    }

    return moda;
}
export function classificarFornecedorBase(fornecedor, nota) {

    const { historico } = store.getState();

    const cnpj = normalizarCNPJ(nota?.cnpj);

    // 🔥 PRIORIDADE: CNPJ
    let hist = historico?.fornecedores?.[cnpj];

    // 🔁 fallback (base antiga por nome)
    if (!hist) {
        hist = historico?.fornecedores?.[fornecedor];
    }

    if (!hist) return { texto: "NOVO", classe: "hist-novo" };

    const percRet = hist.comRetencao / hist.totalNotas;

    if (percRet > 0.8) {
        return { texto: "RETÉM", classe: "hist-retem" };
    }

    if (percRet < 0.2) {
        return { texto: "NÃO RETÉM", classe: "hist-nao-retem" };
    }

    return { texto: "VARIÁVEL", classe: "hist-variavel" };
}
export function checarAliquotasFornecedor(nota, historicoNotas = []) {

    const cnpj = (nota.cnpj || "").replace(/\D/g, "");

    const impostos = ["ir", "csll", "cofins", "pis", "inss", "iss"];

    const resultado = {};

    impostos.forEach(imposto => {

        const atual = nota.aliquotas?.[imposto] || 0;

        const notasFornecedor = historicoNotas.filter(n =>
            (n.cnpj || "").replace(/\D/g, "") === cnpj &&
            n.aliquotas &&
            n.aliquotas[imposto] > 0
        );

        if (!notasFornecedor.length) {
            resultado[imposto] = { atual, esperado: null, divergente: false };
            return;
        }

        const mapa = {};

        notasFornecedor.forEach(n => {
            const val = Number(n.aliquotas[imposto]?.toFixed(2));
            mapa[val] = (mapa[val] || 0) + 1;
        });

        let esperado = null;
        let max = 0;

        for (let k in mapa) {
            if (mapa[k] > max) {
                max = mapa[k];
                esperado = Number(k);
            }
        }

        const divergente =
            esperado !== null &&
            Math.abs(atual - esperado) > 0.05;

        resultado[imposto] = {
            atual,
            esperado,
            divergente
        };
    });

    return resultado;
}