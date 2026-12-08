export function gerarDiagnostico(base) {

    const totalNotas = base.length;

    const fornecedoresMap = {};
    let comRetencao = 0;
    let semRetencao = 0;

    const duplicadasMap = {};
    const valores = [];

    base.forEach(nota => {

        const cnpj = (nota.cnpj || "").replace(/\D/g, "");
        const valor = Number(nota.valor) || 0;

        valores.push(valor);

        const chave = `${nota.numero}-${cnpj}-${nota.data}`;

        if (!fornecedoresMap[cnpj]) {
            fornecedoresMap[cnpj] = {
                nome: nota.fornecedor || "DESCONHECIDO",
                total: 0,
                retidas: 0,
                valorTotal: 0
            };
        }

        fornecedoresMap[cnpj].total++;
        fornecedoresMap[cnpj].valorTotal += valor;

        if ((nota.totalRet || 0) > 0) comRetencao++;
        else semRetencao++;

        duplicadasMap[chave] = (duplicadasMap[chave] || 0) + 1;
    });

    const fornecedores = Object.values(fornecedoresMap);

    const topFornecedores = fornecedores
        .sort((a, b) => b.total - a.total)
        .slice(0, 10);

    const duplicadas = Object.values(duplicadasMap)
        .filter(v => v > 1).length;

    const soma = valores.reduce((a, b) => a + b, 0);
    const ticketMedio = totalNotas ? soma / totalNotas : 0;

    // 🔥 VOLTOU (ESSENCIAL PRA UI)
    const tamanhoMB = (
        new Blob([JSON.stringify(base)]).size / 1024 / 1024
    ).toFixed(2);

    return {
        totalNotas,
        totalFornecedores: fornecedores.length,
        tamanhoMB, // ✅ necessário no render

        comRetencao,
        semRetencao,
        duplicadas,

        inconsistentes: valores.filter(v => v === 0).length,

        topFornecedores,
        ticketMedio,

        fornecedorTop: fornecedores[0]?.nome || "-"
    };
}