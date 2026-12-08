// canceladasService.js

import { carregarHistoricoNotas } from "../services/StorageDb.js";

// ================= MAPA =================

const MAPA_TOMADORES = {
    "11222333000181": "Empresa Alfa",
    "22333444000181": "Empresa Beta",
    "33444555000181": "Empresa Gama",
    "44555666000181": "Empresa Delta",
    "55666777000181": "Empresa Épsilon",
    "66777888000181": "Empresa Zeta",
    "77888999000181": "Empresa Eta",
    "88999000000198": "Empresa Teta",
    "99000111000165": "Empresa Iota",
    "11222333000262": "Empresa Alfa Filial",
    "88999000000279": "Empresa Teta Filial",
    "77888999000262": "Empresa Eta Filial"
};

function obterNomeTomador(cnpj) {
    const normalizado = (cnpj || "").replace(/\D/g, "");
    return MAPA_TOMADORES[normalizado] || "Outro";
}

// ================= UTIL =================

function normalizarCNPJ(cnpj) {
    return (cnpj || "").replace(/\D/g, "");
}

function numeroBR(valor) {
    if (!valor) return 0;

    return parseFloat(
        String(valor)
            .replace(/[^\d,]/g, "")
            .replace(",", ".")
    ) || 0;
}

function valoresIguais(v1, v2, tolerancia = 0.01) {
    return Math.abs(Number(v1) - Number(v2)) <= tolerancia;
}

// ================= TRATAMENTO =================

export function tratarCanceladas(lista) {

    if (!Array.isArray(lista)) return [];

    console.log("🔍 CSV ORIGINAL:", lista);

    return lista
        .filter(nota => {

            const bruto = nota["Cancelada"];

            const valor = String(bruto || "")
                .replace(/;/g, "")      // 🔥 remove sujeira de CSV
                .trim()
                .toLowerCase();

            return (
                valor === "sim" ||
                valor === "s" ||
                valor === "1" ||
                valor === "true"
            );
        })
        .map(nota => ({

            numero: String(nota["Número"] || "-").trim(),

            cnpjPrestador: normalizarCNPJ(nota["CPF/CNPJ - Prestador"]),
            cnpjTomador: normalizarCNPJ(nota["CPF/CNPJ - Tomador"]),

            nomeTomador: obterNomeTomador(nota["CPF/CNPJ - Tomador"]),

            dataEmissao: String(nota["Data de Emissão"] || "").trim(),

            valor: numeroBR(nota["Valor Serviços"]),

            dataCancelamento: String(nota["Data de Cancelamento"] || "").trim()
        }));
}

// ================= BASE =================

export async function getBaseNotas() {
    try {
        const dados = await carregarHistoricoNotas();

        console.log("📦 BASE CARREGADA:", dados?.length);

        return Array.isArray(dados) ? dados : [];
    } catch (err) {
        console.error("Erro ao carregar base:", err);
        return [];
    }
}

// ================= COMPARAÇÃO =================

export async function compararComBase(canceladas, base) {

    const baseNotas = Array.isArray(base)
        ? base
        : await getBaseNotas();

    const canceladasSeguras = Array.isArray(canceladas)
        ? canceladas
        : [];

    console.log("🔎 COMPARANDO:");
    console.log("Canceladas:", canceladasSeguras.length);
    console.log("Base:", baseNotas.length);

    return canceladasSeguras.map(notaCancelada => {

        const encontrada = baseNotas.find(notaBase => {

            const mesmoNumero =
                String(notaBase.numero) === String(notaCancelada.numero);

            const mesmoCNPJ =
                normalizarCNPJ(notaBase.cnpj) === normalizarCNPJ(notaCancelada.cnpjPrestador);

            const mesmoValor =
                valoresIguais(notaBase.valor, notaCancelada.valor);

            return mesmoNumero && mesmoCNPJ && mesmoValor;
        });

        return {
            ...notaCancelada,
            status: encontrada ? "ENCONTRADA" : "NAO_ENCONTRADA"
        };
    });
}

// ================= FILTRO =================

export function aplicarFiltro(lista, filtro) {

    if (!filtro || filtro === "TODOS") return lista;

    return (lista || []).filter(n => n.status === filtro);
}

// ================= REMOÇÃO =================

export async function removerCanceladasDaBase(canceladasEncontradas) {

    const base = await getBaseNotas();

    const filtradas = base.filter(nota => {
        return !canceladasEncontradas?.some(c =>
            c.numero === nota.numero &&
            normalizarCNPJ(c.cnpjPrestador) === normalizarCNPJ(nota.cnpj)
        );
    });

    console.warn("⚠️ removerCanceladasDaBase ainda não persiste no IndexedDB");

    return filtradas;
}