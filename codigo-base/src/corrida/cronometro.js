// Sistema que controla o cronometro.
// O cronometro vai contar ateh o jogador passar da
// linha de chegada, dai entao contabiliza o tempo da volta.
// No canto superior esquerdo mostra a melhor volta e a ultima volta

// Formata o tempo para ficar apresentavel
function formatarTempo(ms) {
    const min = Math.floor(ms / 60000);
    const seg = Math.floor(ms / 1000) % 60;
    const mil = Math.floor(ms % 1000);

    return String(min).padStart(2, "0") + ":" + String(seg).padStart(2, "0") + "." + String(mil).padStart(3, "0");
}
  
function criarCronometro(cena, carro) {
    const elTempo = document.getElementById("hudTempo");
    const elMelhor = document.getElementById("hudMelhor");
    const elUltima = document.getElementById("hudUltima");

    let inicio = 0;
    let correndo = false;
    let melhor = null; // so em memoria, sem localStorage

    let posicaoInicial = carro.raiz.position.clone();

    cena.onBeforeRenderObservable.add(() => {
        if (!correndo && !carro.raiz.position.equals(posicaoInicial)){
            correndo = true;
            inicio = performance.now();
        }

        if (correndo)
            elTempo.textContent = formatarTempo(performance.now() - inicio);
    });

    // Chamar quando o evento "volta" chegar de criarCheckpoints.
    function fecharVolta() {
        const tempo = performance.now() - inicio;

        // A ultima volta eh sempre atualizada; a melhor so quando bate o recorde.
        elUltima.textContent = formatarTempo(tempo);

        if (melhor === null || tempo < melhor) {
            melhor = tempo;
            elMelhor.textContent = formatarTempo(melhor);
        }
        
        inicio = performance.now();
    }

    function resetarVolta(posicaoLargada) {
        correndo = false;
        inicio = 0;
        posicaoInicial = posicaoLargada.clone();
        elTempo.textContent = formatarTempo(0);
    }

    return { fecharVolta, resetarVolta };
}