import { store } from "../core/store.js";

function normalizarCNPJ(cnpj) {
    return (cnpj || "").replace(/\D/g, "");
}

function calcularModa(lista) {

    if (!lista.length) return null;

    const mapa = {};

    lista.forEach(v => {

        //  arredonda para estabilizar
        // pequenas diferenças de floating point
        const chave = Number(v.toFixed(2));

        mapa[chave] = (mapa[chave] || 0) + 1;
    });

    let max = 0;
    let moda = null;

    for (let k in mapa) {

        if (mapa[k] > max) {

            max = mapa[k];
            moda = Number(k);
        }
    }

    return moda;
}

function validarAliquota(atual, esperado) {

    if (esperado === null) {
        return false;
    }

    const diferenca = Number(
        Math.abs(atual - esperado).toFixed(4)
    );

    // tolerância pequena
    // evita falso positivo por arredondamento
    return diferenca > 0.05;
}


// valida retenção esperada mas ausente
function validarRetencaoAusente(atual, esperado) {

    if (esperado === null) {
        return false;
    }

    return atual <= 0;
}

// ================= PRINCIPAL =================

export function carregarDados() {

    const dados =
        JSON.parse(localStorage.getItem("dadosConferencia")) || [];

    const { historicoNotas } = store.getState();

    const baseHistorica =
        Array.isArray(historicoNotas)
            ? historicoNotas
            : [];

    return dados.map(nota => {

        const valor = Number(nota.valor || 0);

        // ================= ALÍQUOTAS ATUAIS =================

        const aliquotasAtuais = {

            ir:
                valor > 0
                    ? ((nota.ir || 0) / valor) * 100
                    : 0,

            csll:
                valor > 0
                    ? ((nota.csll || 0) / valor) * 100
                    : 0,

            cofins:
                valor > 0
                    ? ((nota.cofins || 0) / valor) * 100
                    : 0,

            pis:
                valor > 0
                    ? ((nota.pis || 0) / valor) * 100
                    : 0,

            inss:
                valor > 0
                    ? ((nota.inss || 0) / valor) * 100
                    : 0,

            iss:
                valor > 0
                    ? ((nota.iss || 0) / valor) * 100
                    : 0
        };

        // ================= LOCALIZA FORNECEDOR =================

        const cnpjNota =
            normalizarCNPJ(nota.cnpj);

        let notasFornecedor =
            baseHistorica.filter(n =>
                normalizarCNPJ(n.cnpj) === cnpjNota
            );

        // 🔥 fallback por nome
        if (!notasFornecedor.length) {

            notasFornecedor =
                baseHistorica.filter(n =>
                    n.fornecedor === nota.fornecedor
                );
        }

        // ================= DEBUG HISTÓRICO =================

        console.log("========== DEBUG HISTÓRICO ==========");

        console.log(
            "FORNECEDOR:",
            nota.fornecedor
        );

        console.log(
            "TOTAL HISTÓRICO:",
            notasFornecedor.length
        );

        console.log(
            "AMOSTRA HISTÓRICO:",
            notasFornecedor.slice(0, 3)
        );

        // ================= ESPERADAS =================

        const esperadas = {

            ir: null,
            csll: null,
            cofins: null,
            pis: null,
            inss: null,
            iss: null
        };

        const impostos = [
            "ir",
            "csll",
            "cofins",
            "pis",
            "inss",
            "iss"
        ];

        impostos.forEach(imposto => {

            const valoresBrutos =
                notasFornecedor.map(n => {

                    return {
                        imposto,
                        aliquotas: n.aliquotas,
                        legado:
                            n[`aliquota${imposto.toUpperCase()}`]
                    };
                });

            console.log(
                `DEBUG ${imposto.toUpperCase()}:`,
                valoresBrutos.slice(0, 3)
            );

            const historicoImposto =
                notasFornecedor
                    .map(n => {

                        let valorAliquota =
                            n.aliquotas?.[imposto];

                        // 🔥 fallback legado
                        if (
                            valorAliquota === undefined ||
                            valorAliquota === null
                        ) {

                            valorAliquota =
                                n[`aliquota${imposto.toUpperCase()}`];
                        }

                        return Number(valorAliquota || 0);
                    })
                    .filter(v => v > 0);

            console.log(
                `HIST ${imposto.toUpperCase()}:`,
                historicoImposto
            );

            if (!historicoImposto.length) {
                return;
            }

            const percRet =
                historicoImposto.length / notasFornecedor.length;

            console.log(
                `PERC ${imposto.toUpperCase()}:`,
                percRet
            );

            // 🔥 IR aceita menor frequência
            let limite = 0.8;

			// IR costuma variar mais
			if (imposto === "ir") {
			limite = 0.5;
			}

			// ISS também varia bastante
			if (imposto === "iss") {
			limite = 0.6;
			}

            if (percRet >= limite) {

                esperadas[imposto] =
                    calcularModa(historicoImposto);

                console.log(
                    `MODA ${imposto.toUpperCase()}:`,
                    esperadas[imposto]
                );
            }
        });

        // ================= DIVERGÊNCIAS =================

        const divergencias = {

            ir: false,
            csll: false,
            cofins: false,
            pis: false,
            inss: false,
            iss: false
        };

        impostos.forEach(imposto => {

            const atual =
                aliquotasAtuais[imposto];

            const esperado =
                esperadas[imposto];

            // 🔥 CASO 1
            // deveria reter mas não reteve
            if (
                validarRetencaoAusente(
                    atual,
                    esperado
                )
            ) {

                divergencias[imposto] = true;

                console.log(
                    `${imposto.toUpperCase()} divergente: retenção ausente`
                );

                return;
            }

            // 🔥 CASO 2
            // reteve com alíquota diferente
            if (
                atual > 0 &&
                validarAliquota(
                    atual,
                    esperado
                )
            ) {

                divergencias[imposto] = true;

                console.log(
                    `${imposto.toUpperCase()} divergente: alíquota diferente`
                );
            }
        });

        // ================= REGRAS FISCAIS =================

        // IR abaixo de R$10

        if (esperadas.ir !== null) {

            const valorEsperadoIR =
                valor * (esperadas.ir / 100);

            console.log(
                "VALOR ESPERADO IR:",
                valorEsperadoIR
            );

            if (valorEsperadoIR < 10) {

                divergencias.ir = false;

                console.log(
                    "IR desconsiderado por valor inferior a R$10"
                );
            }
        }

        // 🔥 PIS + COFINS + CSLL abaixo de R$10

        const valorEsperadoPIS =
            esperadas.pis !== null
                ? valor * (esperadas.pis / 100)
                : 0;

        const valorEsperadoCOFINS =
            esperadas.cofins !== null
                ? valor * (esperadas.cofins / 100)
                : 0;

        const valorEsperadoCSLL =
            esperadas.csll !== null
                ? valor * (esperadas.csll / 100)
                : 0;

        const totalFederal =
            valorEsperadoPIS +
            valorEsperadoCOFINS +
            valorEsperadoCSLL;

        console.log(
            "TOTAL FEDERAL ESPERADO:",
            totalFederal
        );

        if (
            totalFederal > 0 &&
            totalFederal < 10
        ) {

            divergencias.pis = false;
            divergencias.cofins = false;
            divergencias.csll = false;

            console.log(
                "PIS/COFINS/CSLL desconsiderados por total inferior a R$10"
            );
        }

        // ================= DEBUG FINAL =================

        console.log({

            fornecedor: nota.fornecedor,

            esperadas,

            atuais: aliquotasAtuais,

            divergencias
        });

        // ================= RETORNO =================

        return {

            ...nota,

            aliquotas: aliquotasAtuais,

            aliquotasEsperadas: esperadas,

            irDivergente:
                divergencias.ir,

            csllDivergente:
                divergencias.csll,

            cofinsDivergente:
                divergencias.cofins,

            pisDivergente:
                divergencias.pis,

            inssDivergente:
                divergencias.inss,

            issDivergente:
                divergencias.iss
        };
    });
}

// ================= HISTÓRICO =================

export function carregarHistorico() {

    return JSON.parse(
        localStorage.getItem("historicoRetencoes")
    ) || {
        fornecedores: {}
    };
}

// ================= LEGADO =================

export function carregarHistoricoNotas() {

    return JSON.parse(
        localStorage.getItem("historicoNotas")
    ) || [];
}

export function salvarHistorico(novo) {

    localStorage.setItem(
        "historicoRetencoes",
        JSON.stringify(novo)
    );
}