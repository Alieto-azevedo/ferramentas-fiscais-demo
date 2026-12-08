export function gerarInsights(d) {

    const insights = [];

    const perc = d.totalNotas ? (d.topFornecedores[0]?.total / d.totalNotas) * 100 : 0;

    if (perc > 40) {
        insights.push({ tipo: "alerta", texto: "Alta concentração de fornecedor" });
    }

    if (!insights.length) {
        insights.push({ tipo: "ok", texto: "Base saudável" });
    }

    return insights;
}