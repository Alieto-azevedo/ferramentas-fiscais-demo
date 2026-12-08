document.addEventListener("DOMContentLoaded", function () {

    const valorInput = document.getElementById('valorInput');
    const retDiv = document.getElementById('resultadoRetencoes');
    const impostoChecks = document.querySelectorAll('.imposto-check');
    const issAliquota = document.getElementById('issAliquota');

    function calcularRetencoes() {
    let valor = parseFloat(
        valorInput.value
            .replace(/\./g, '')
            .replace(',', '.')
    );

    if (isNaN(valor)) {
        retDiv.innerHTML = "";
        return;
    }

    let itens = [];
    let total = 0;

    impostoChecks.forEach(chk => {
        if (!chk.checked) return;

        let imposto = chk.dataset.imposto;
        let aliquota = 0;

        switch(imposto){
            case 'IRRF': aliquota = 0.015; break;
            case 'CSLL': aliquota = 0.01; break;
            case 'PIS': aliquota = 0.0065; break;
            case 'COFINS': aliquota = 0.03; break;
            case 'INSS': aliquota = 0.11; break;
        }

        let valorImp = valor * aliquota;
        total += valorImp;

        itens.push(`
            <div class="info-box">
                <span>${imposto}</span>
                <strong>R$ ${valorImp.toFixed(2)}</strong>
            </div>
        `);
    });

    let iss = parseFloat(issAliquota.value.replace(',', '.'));

    if (!isNaN(iss) && iss > 0) {
        let valorISS = valor * (iss / 100);
        total += valorISS;

        itens.push(`
            <div class="info-box">
                <span>ISS (${iss}%)</span>
                <strong>R$ ${valorISS.toFixed(2)}</strong>
            </div>
        `);
    }

    let valorLiquido = valor - total;

    retDiv.innerHTML = `
        <div class="card">
            <div class="info-grid">
                ${itens.join('')}
            </div>

            <div class="resumo">
                <div class="total">Total Retenções: R$ ${total.toFixed(2)}</div>
                <div class="liquido">Valor Líquido: R$ ${valorLiquido.toFixed(2)}</div>
            </div>
        </div>
    `;
}

    valorInput.addEventListener('input', calcularRetencoes);
    impostoChecks.forEach(chk => chk.addEventListener('change', calcularRetencoes));
    issAliquota.addEventListener('input', calcularRetencoes);

});