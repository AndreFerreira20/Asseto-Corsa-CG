// ---------------------------------------------------------------------
// Controle do carro com W A S D. Usa o deltaTime, entao a velocidade
// nao depende do FPS.

function habilitarControles(carro, cena, pista, linhasCerca) {
    const { Vector3 } = BABYLON;
    const raiz = carro.raiz;

    // constantes para dirigir (valores vem do carro)
    const d = carro.direcao;
    const aceleracao = d.aceleracao;             
    const vel_maxima = d.velMaxima;                 // velocidade maxima pra frente
    const vel_max_re = d.velMaxRe;                  // velocidade maxima de re
    const atrito = d.atrito;                        // perde velocidade quando solta as teclas
    const freio = d.freio;                          // freio extra com S andando pra frente
    const vel_esterco = d.velEsterco;               // giro maximo (rad/s) com o volante todo
    const vel_esterco_min = d.velEstercoMin;        // abaixo disso quase nao gira
    const vel_esterco_cheio = d.velEstercoCheio;    // a partir daqui o giro comeca a cair
    const vel_esterco_minimo = d.velEstercoMinimo;  // giro que sobra na velocidade maxima
    const volante_vel = d.volanteVel;               // velocidade com que o volante vira
    const volante_retorno = d.volanteRetorno;       // velocidade com que o volante volta ao centro

    // Grama e cerca
    const vel_max_grama = 10.0;        // velocidade maxima na grama
    const desacel_grama = 60.0;        // quao rapido cai ate o limite da grama
    const margem_cerca = 0.5;          // distancia que o carro para antes da cerca
    const meiaPista = pista ? pista.larguraPista / 2 : 999;
    const pontosPista = pista ? pista.pontosCaminho : null;

    // Bordas da cerca. A distancia eh medida nos segmentos entre os pontos,
    // senao o carro passa pelos vaos.
    const bordasCerca = linhasCerca || null;

    // Distancia do ponto (x, z) ate o centro da pista. Serve pra saber
    // se o carro esta no asfalto ou na grama.
    function distanciaDaPista(x, z) {
        if (!pontosPista) return 0;
        let menor = Infinity;
        for (const p of pontosPista) {
            const d = (p.x - x) ** 2 + (p.z - z) ** 2;
            if (d < menor) menor = d;
        }
        return Math.sqrt(menor);
    }

    // Distancia do ponto (x, z) ate a cerca, medida ate o segmento mais proximo
    function distanciaDaCerca(x, z) {
        if (!bordasCerca) 
            return Infinity;

        let menor = Infinity;

        for (const borda of bordasCerca) {
            for (let i = 0; i < borda.length - 1; i++) {
                const a = borda[i];
                const b = borda[i + 1];

                // acha o ponto mais perto no segmento a->b (t entre 0 e 1)
                const abx = b.x - a.x, abz = b.z - a.z;
                const apx = x - a.x, apz = z - a.z;
                const lenAb = abx * abx + abz * abz || 1;

                let t = (apx * abx + apz * abz) / lenAb;
                t = Math.max(0, Math.min(1, t));

                const cx = a.x + abx * t, cz = a.z + abz * t;
                const d = (cx - x) ** 2 + (cz - z) ** 2;

                if (d < menor) 
                    menor = d;
            }
        }

        return Math.sqrt(menor);
    }

    const teclas = {};
    window.addEventListener("keydown", (e) => { teclas[e.key.toLowerCase()] = true; });
    window.addEventListener("keyup",   (e) => { teclas[e.key.toLowerCase()] = false; });

    let velocidade = 0;

    // Volante: -1 é tudo pra esquerda, +1 tudo pra direita
    let volante = 0;

    cena.onBeforeRenderObservable.add(() => {
        const dt = cena.getEngine().getDeltaTime() / 1000;
        if (dt <= 0) return;

        const frente = teclas["w"];
        const re     = teclas["s"];

        // Velocidade: acelera, freia ou deixa o atrito parar o carro
        if (frente) {
            velocidade += aceleracao * dt;
        } else if (re) {
            // S freia forte se o carro ainda vai pra frente, senao acelera de re
            if (velocidade > 0) {
                velocidade -= freio * dt;
            } else {
                velocidade -= aceleracao * dt;
            }
        } else {
            // Sem W nem S: o atrito puxa a velocidade pra zero
            if (velocidade > 0) {
                velocidade = Math.max(0, velocidade - atrito * dt);
            } else if (velocidade < 0) {
                velocidade = Math.min(0, velocidade + atrito * dt);
            }
        }

        // Na grama, a velocidade cai aos poucos ate o limite da grama
        const distAtual = distanciaDaPista(raiz.position.x, raiz.position.z);
        const naGrama = distAtual > meiaPista;

        if (naGrama && Math.abs(velocidade) > vel_max_grama) {
            if (velocidade > 0)
                velocidade = Math.max(vel_max_grama, velocidade - desacel_grama * dt);
            else
                velocidade = Math.min(-vel_max_grama, velocidade + desacel_grama * dt);
        }

        // Respeita os limites de frente e de re
        velocidade = Math.max(-vel_max_re, Math.min(vel_maxima, velocidade));

        // A e D giram o volante aos poucos. Sem tecla, ele volta ao centro
        const querEsquerda = teclas["a"];
        const querDireita  = teclas["d"];

        if (querEsquerda && !querDireita) {
            volante -= volante_vel * dt;
        } else if (querDireita && !querEsquerda) {
            volante += volante_vel * dt;
        } else {
            // Volta ao centro
            if (volante > 0)
                volante = Math.max(0, volante - volante_retorno * dt);
            else if (volante < 0)
                volante = Math.min(0, volante + volante_retorno * dt);
        }

        volante = Math.max(-1, Math.min(1, volante));

        // Esterco: so gira se o carro estiver andando
        if (Math.abs(velocidade) > 0.05 && Math.abs(volante) > 0.001) {
            const velAbs = Math.abs(velocidade);

            // Devagar o carro gira pouco. Ele chega ao giro cheio em vel_esterco_min
            const fatorBaixa = Math.min(1, velAbs / vel_esterco_min);

            // Rapido, o carro responde menos ao volante. Entre vel_esterco_cheio
            // e a velocidade maxima, o giro cai ate vel_esterco_minimo
            let fatorAlta = 1;

            if (velAbs > vel_esterco_cheio) {
                const t = Math.min(1, (velAbs - vel_esterco_cheio) / (vel_maxima - vel_esterco_cheio));
                fatorAlta = 1 - t * (1 - vel_esterco_minimo);
            }

            const fator = fatorBaixa * fatorAlta;
            const sinal = velocidade >= 0 ? 1 : -1; // Na re o giro inverte, igual num carro de verdade
            raiz.rotation.y += vel_esterco * volante * fator * sinal * dt;
        }

        const ang = raiz.rotation.y;
        const dirFrente = new Vector3(Math.cos(ang), 0, -Math.sin(ang));
        const passo = dirFrente.scale(velocidade * dt);

        // A colisao usa a ponta do carro (frente ou traseira, conforme o sentido),
        // senao o para-brisa bate na cerca antes do centro do carro chegar la
        const meia_carro = carro.dimensoes.comprimento / 2; // metade do comprimento do carro
        const sentido = velocidade >= 0 ? 1 : -1;
        const pontaX = raiz.position.x + dirFrente.x * meia_carro * sentido;
        const pontaZ = raiz.position.z + dirFrente.z * meia_carro * sentido;

        const pontaNovaX = pontaX + passo.x;
        const pontaNovaZ = pontaZ + passo.z;
        const cercaAtual = distanciaDaCerca(pontaX, pontaZ);
        const cercaNova = distanciaDaCerca(pontaNovaX, pontaNovaZ);

        if (cercaNova > margem_cerca || cercaNova > cercaAtual) {
            raiz.position.addInPlace(passo);
        } else {
            velocidade = 0;
        }
    });

    function resetarMovimento() {
        velocidade = 0;
        volante = 0;
    }

    return { resetarMovimento };
}
