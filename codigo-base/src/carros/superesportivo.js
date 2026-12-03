// Superesportivo generico
//
// Corpo feito por extrusao de um poligono no plano (x/y).
// Carro baixo, largo e em cunha. O resto eh caixas e cilindros
//
// Eixos: X = comprimento (frente em +X), Y = altura, Z = largura.

function criarSuperesportivo(cena) {
    const { Vector3 } = BABYLON;

    const raiz = new BABYLON.TransformNode("superesportivo", cena);

    const largura_carro = 2.0;
    const metadeLargura = largura_carro / 2;

    // Materiais
    const matCorpo = criarMaterial(cena, "matCorpoSuper", 0.1, 1, 0.05);
    const matDetalhe = criarMaterial(cena, "matDetalheSuper", 0.08, 0.08, 0.09);
    const matVidro = criarMaterial(cena, "matVidroSuper", 0.05, 0.12, 0.3);
    const matPneu = criarMaterial(cena, "matPneuSuper", 0.07, 0.07, 0.07);
    const matFarol = criarMaterial(cena, "matFarolSuper", 0.95, 0.95, 1);
    const matLanterna = criarMaterial(cena, "matLanternaSuper", 0.8, 0.05, 0.05);

    // Textura sem saturacao, multiplicada pela cor do matCorpo
    let textura = new BABYLON.Texture("./src/assets/texturas/lataria.jpg", cena);
    textura.level = 1.5;
    matCorpo.diffuseTexture = textura;

    // ---------------------------------------------------------------------
    // Corpo: perfil lateral, da frente embaixo ate a traseira embaixo
    // da para ler os pontos do corpo do carro no sentido anti-horario

    const perfil = [
        new Vector3( 2.20, 0.30, 0),   // 0: frente, embaixo
        new Vector3( 2.25, 0.65, 0),   // 1: ponta do bico
        new Vector3( 1.00, 0.85, 0),   // 2: fim do capo (base do para-brisa)
        new Vector3( 0.05, 1.15, 0),   // 3: topo do para-brisa
        new Vector3(-1.00, 1.15, 0),   // 4: fim do teto
        new Vector3(-2.10, 0.90, 0),   // 5: tampa do motor
        new Vector3(-2.25, 0.85, 0),   // 6: topo da traseira
        new Vector3(-2.25, 0.30, 0),   // 7: traseira, embaixo
    ];

    criarExtrusao(cena, raiz, "corpoSuper", perfil, largura_carro, matCorpo);

    // ---------------------------------------------------------------------
    // Vidros

    // Para-brisa em cima do segmento 2 -> 3 do perfil
    const dx = perfil[3].x - perfil[2].x;
    const dy = perfil[3].y - perfil[2].y;
    const comprimento = Math.sqrt(dx * dx + dy * dy);

    // (dy, -dx) eh a normal do segmento apontando pra fora do carro
    const parabrisa = criarCaixa(cena, raiz, "parabrisaSuper",
        { width: comprimento * 0.85, height: 0.02, depth: largura_carro - 0.3 },
        (perfil[2].x + perfil[3].x) / 2 + (dy / comprimento) * 0.012,
        (perfil[2].y + perfil[3].y) / 2 - (dx / comprimento) * 0.012,
        0, matVidro);

    parabrisa.rotation.z = Math.atan2(dy, dx);

    // Janela lateral fina em cada lado
    for (const lado of [-1, 1]) {
        criarCaixa(cena, raiz, "janelaSuper" + lado,
            { width: 1.1, height: 0.2, depth: 0.02 },
            -0.4, 1.0, (metadeLargura + 0.01) * lado, matVidro);
    }

    // ---------------------------------------------------------------------
    // Aerofolio 

    criarCaixa(cena, raiz, "aerofolioSuper",
        { width: 0.4, height: 0.05, depth: largura_carro - 0.1 },
        -2.0, 1.18, 0, matDetalhe);

    // Suportes do aerofolio
    for (const lado of [-1, 1]) {
        criarCaixa(cena, raiz, "suporteAerofolio" + lado,
            { width: 0.1, height: 0.3, depth: 0.05 },
            -2.0, 1.02, 0.6 * lado, matDetalhe);
    }

    // ---------------------------------------------------------------------
    // Farois e lanternas (faixas finas)

    for (const lado of [-1, 1]) {
        criarCaixa(cena, raiz, "farolSuper" + lado,
            { width: 0.06, height: 0.08, depth: 0.4 },
            2.24, 0.58, 0.65 * lado, matFarol);

        criarCaixa(cena, raiz, "lanternaSuper" + lado,
            { width: 0.04, height: 0.08, depth: 0.5 },
            -2.26, 0.72, 0.6 * lado, matLanterna);
    }

    // Os dois SpotLights dos farois, presos na raiz
    const luzesFarois = criarLuzesFarois(cena, raiz, 2.3, 0.58, 0.65);

    // ---------------------------------------------------------------------
    // Rodas

    const diametro_roda = 0.68;
    const largura_roda = 0.3;
    const zRodas = metadeLargura - 0.05;

    criarRoda(cena, raiz, "rodaDianteiraEsqSuper",  1.40,  zRodas, diametro_roda, largura_roda, matPneu);
    criarRoda(cena, raiz, "rodaDianteiraDirSuper",  1.40, -zRodas, diametro_roda, largura_roda, matPneu);
    criarRoda(cena, raiz, "rodaTraseiraEsqSuper",  -1.45,  zRodas, diametro_roda, largura_roda, matPneu);
    criarRoda(cena, raiz, "rodaTraseiraDirSuper",  -1.45, -zRodas, diametro_roda, largura_roda, matPneu);

    // Valores provisorios
    return {
        raiz,
        luzesFarois,
        dimensoes: { comprimento: 4.5, largura: largura_carro },
        direcao: {
            aceleracao: 14.0,
            velMaxima: 42.0,
            velMaxRe: 10.0,
            atrito: 9.0,
            freio: 45.0,
            velEsterco: 2.5,
            velEstercoMin: 8.0,
            velEstercoCheio: 20.0,
            velEstercoMinimo: 0.28,
            volanteVel: 3.5,
            volanteRetorno: 5.5,
        },
        cameras: {
            terceiraPessoa: new Vector3(-7.5, 3.0, 0),
            capo: new Vector3(1.3, 1.05, 0),
        },
    };
}
