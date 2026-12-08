import { classificarFornecedor, calcularPercentualFornecedor } from "./historicoUtils.js";
import { abrirHistorico } from "./modalHistorico.js";

const tbody = document.querySelector("#tabela tbody");

function mostrarToast(msg, x, y) {

    let toast = document.getElementById("toast");

    if (!toast) {

        toast = document.createElement("div");
        toast.id = "toast";
        toast.className = "toast";

        document.body.appendChild(toast);
    }

    toast.textContent = msg;

    toast.style.left = x + "px";
    toast.style.top = (y - 30) + "px";

    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 1500);
}

function montarDivergencias(nota) {

    const divergencias = [];

    if (nota.irDivergente) divergencias.push("IR");
    if (nota.csllDivergente) divergencias.push("CSLL");
    if (nota.cofinsDivergente) divergencias.push("COFINS");
    if (nota.pisDivergente) divergencias.push("PIS");
    if (nota.inssDivergente) divergencias.push("INSS");
    if (nota.issDivergente) divergencias.push("ISS");

    return divergencias;
}

function linhaImposto(nome, valor, atual, esperado, divergente) {

    return `
        <div>
            <strong>${nome}:</strong>
            ${Number(valor || 0).toFixed(2)}

            ${atual > 0
                ? `(${Number(atual).toFixed(1)}%)`
                : ""
            }

            ${
                divergente && esperado !== null
                    ? `
                        <span class="erro-aliquota">
                            → Esperado: ${Number(esperado).toFixed(1)}% ⚠
                        </span>
                    `
                    : ""
            }
        </div>
    `;
}

export function renderTabela(lista) {

    if (!tbody) return;

    tbody.innerHTML = "";

    if (!Array.isArray(lista) || lista.length === 0) {

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td colspan="9"
                style="
                    text-align:center;
                    padding:30px;
                    color:#64748b;
                    font-size:14px;
                ">
                🔎 Nenhum resultado encontrado
            </td>
        `;

        tbody.appendChild(tr);

        return;
    }

    lista.forEach((nota, index) => {

        const tr = document.createElement("tr");

        tr.className =
            (nota.totalRet || 0) > 0
                ? "linha-ok"
                : "linha-erro";

        const historicoInfo =
            classificarFornecedor(nota.fornecedor, nota);

        const percentual =
            calcularPercentualFornecedor(nota.fornecedor, nota);

        // ================= DIVERGÊNCIAS =================

        const divergencias =
            montarDivergencias(nota);

        const possuiDivergencia =
            divergencias.length > 0;

        const tooltipDivergencia =
            divergencias.join(", ");

        // ================= LINK CNPJ =================

        const cnpjJaConsultado =
            sessionStorage.getItem(`cnpj-consultado-${nota.cnpj}`) === "1";

        // ================= HTML =================

        tr.innerHTML = `
            <td>${nota.numero || ""}</td>

            <td>${nota.data || ""}</td>

            <td>
                ${nota.fornecedor || ""}

                ${
                    possuiDivergencia
                        ? `
                            <span
                                title="Divergência: ${tooltipDivergencia}"
                                class="icone-divergencia"
                            >
                                ⚠
                            </span>
                        `
                        : ""
                }
            </td>

            <td>
                <span
                    class="cnpj-link ${cnpjJaConsultado ? "cnpj-consultado" : ""}"
                    data-cnpj="${nota.cnpj || ""}"
                    title="Abrir consulta do Simples Nacional"
                    style="
                        ${cnpjJaConsultado
                            ? `
                                opacity: 0.5;
                                pointer-events: none;
                                cursor: default;
                            `
                            : ""
                        }
                    "
                >
                    ${nota.cnpj || ""}
                    <span class="icone-link">🔗</span>
                </span>
            </td>

            <td>
                ${Number(nota.valor || 0).toFixed(2)}
            </td>

            <td>
                <span class="badge-historico ${historicoInfo.classe}">
                    ${historicoInfo.texto}
                </span>
            </td>

            <td>${percentual}</td>

            <td>
                <button
                    class="btn-lupa"
                    data-fornecedor="${nota.fornecedor || ""}"
                    title="Histórico de notas"
                >
                    🔍
                </button>
            </td>

            <td>
                <button
                    class="btn-expandir"
                    title="Expandir"
                >
                    <span class="chevron">›</span>
                </button>
            </td>
        `;

        // ================= EXPAND =================

        const trExpand = document.createElement("tr");

        trExpand.className = "linha-expandida";

        trExpand.innerHTML = `
            <td colspan="9">

                <div class="card-retencoes">

                    ${linhaImposto(
                        "IR",
                        nota.ir,
                        nota.aliquotas?.ir,
                        nota.aliquotasEsperadas?.ir,
                        nota.irDivergente
                    )}

                    ${linhaImposto(
                        "CSLL",
                        nota.csll,
                        nota.aliquotas?.csll,
                        nota.aliquotasEsperadas?.csll,
                        nota.csllDivergente
                    )}

                    ${linhaImposto(
                        "COFINS",
                        nota.cofins,
                        nota.aliquotas?.cofins,
                        nota.aliquotasEsperadas?.cofins,
                        nota.cofinsDivergente
                    )}

                    ${linhaImposto(
                        "PIS",
                        nota.pis,
                        nota.aliquotas?.pis,
                        nota.aliquotasEsperadas?.pis,
                        nota.pisDivergente
                    )}

                    ${linhaImposto(
                        "INSS",
                        nota.inss,
                        nota.aliquotas?.inss,
                        nota.aliquotasEsperadas?.inss,
                        nota.inssDivergente
                    )}

                    ${linhaImposto(
                        "ISS",
                        nota.iss,
                        nota.aliquotas?.iss,
                        nota.aliquotasEsperadas?.iss,
                        nota.issDivergente
                    )}

                    <div>
                        <strong>Total Retido:</strong>
                        ${(nota.totalRet || 0).toFixed(2)}
                    </div>

                </div>

            </td>
        `;

        tbody.appendChild(tr);
        tbody.appendChild(trExpand);
    });

    // ================= HISTÓRICO =================

    tbody.querySelectorAll(".btn-lupa").forEach(btn => {

        btn.addEventListener("click", function () {

            abrirHistorico(this.dataset.fornecedor);
        });
    });

    // ================= CNPJ =================

    tbody.querySelectorAll(".cnpj-link").forEach(el => {

        el.addEventListener("click", function (event) {

            const cnpj =
                (this.dataset.cnpj || "")
                    .replace(/\D/g, "");

            if (!cnpj) return;

            const url =
                "https://consopt.www8.receita.fazenda.gov.br/consultaoptantes";

            navigator.clipboard.writeText(cnpj)
                .then(() => {

                    mostrarToast(
                        "Copiado ✓",
                        event.clientX,
                        event.clientY
                    );
                });

            // 🔥 marca como já consultado
            sessionStorage.setItem(
                `cnpj-consultado-${this.dataset.cnpj}`,
                "1"
            );

            // 🔥 desativa visualmente imediatamente
            this.classList.add("cnpj-consultado");

            this.style.opacity = "0.5";
            this.style.pointerEvents = "none";
            this.style.cursor = "default";

            setTimeout(() => {

                window.open(url, "_blank");

            }, 400);
        });
    });

    // ================= EXPANDIR =================

    tbody.querySelectorAll(".btn-expandir")
        .forEach((btn, index) => {

            btn.addEventListener("click", function () {

                const linhaExpand =
                    tbody.children[(index * 2) + 1];

                const aberta =
                    linhaExpand.classList.contains("aberta");

                tbody.querySelectorAll(".linha-expandida")
                    .forEach(l =>
                        l.classList.remove("aberta")
                    );

                tbody.querySelectorAll(".btn-expandir")
                    .forEach(b =>
                        b.classList.remove("aberto")
                    );

                if (!aberta) {

                    linhaExpand.classList.add("aberta");

                    this.classList.add("aberto");
                }
            });
        });
}