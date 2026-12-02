// Carro de formula generico
//
// Cada peca grande (corpo, bico e sidepods) eh um poligono no plano (x/y)
// extrudado em Z. Asas, cabeca e farois sao caixas, rodas sao cilindros
//
// Eixos: X = comprimento (frente em +X), Y = altura, Z = largura.

function criarFormula(cena) {
    const { Vector3 } = BABYLON;

    const raiz = new BABYLON.TransformNode("formula", cena);

    const largura_carro = 2.0;   // de uma roda a outra
    const largura_corpo = 0.7;   // corpo central
    const largura_bico = 0.35;
    const largura_sidepod = 0.4;

    // Materiais
    const matCorpo = criarMaterial(cena, "matCorpoFormula", 0.85, 0.08, 0.08);
    const matDetalhe = criarMaterial(cena, "matDetalheFormula", 0.08, 0.08, 0.09);
    const matCabeca = criarMaterial(cena, "matCabecaFormula", 0.9, 0.9, 0.9);
    const matPneu = criarMaterial(cena, "matPneuFormula", 0.07, 0.07, 0.07);
    const matFarol = criarMaterial(cena, "matFarolFormula", 0.95, 0.95, 1);

    // Textura sem saturacao, multiplicada pela cor do matCorpo
    let textura = new BABYLON.Texture("./src/assets/texturas/lataria.jpg", cena);
    textura.level = 1.5;
    matCorpo.diffuseTexture = textura;

    // ---------------------------------------------------------------------
    // Corpo central: sobe ate a entrada de ar atras da cabeca e desce no motor

    const perfil_corpo = [
        new Vector3( 1.60, 0.15, 0),   // 0: frente, embaixo
        new Vector3( 1.60, 0.45, 0),   // 1: frente, em cima (encontra o bico)
        new Vector3( 0.60, 0.62, 0),   // 2: antes da cabeca
        new Vector3(-0.40, 0.95, 0),   // 4: topo da entrada de ar
        new Vector3(-0.70, 0.95, 0),   // 5: fim da entrada de ar
        new Vector3(-1.50, 0.75, 0),   // 6: tampa do motor descendo
        new Vector3(-2.10, 0.15, 0),   // 7: traseira, embaixo
    ];

    criarExtrusao(cena, raiz, "corpoFormula", perfil_corpo, largura_corpo, matCorpo);

    // ---------------------------------------------------------------------
    // Bico: fino, desce do corpo ate a asa dianteira

    const perfil_bico = [
        new Vector3( 2.55, 0.15, 0),   // 0: ponta, embaixo
        new Vector3( 2.55, 0.25, 0),   // 1: ponta, em cima
        new Vector3( 1.60, 0.45, 0),   // 2: encontro com o corpo, em cima
        new Vector3( 1.60, 0.15, 0),   // 3: encontro com o corpo, embaixo
    ];

    criarExtrusao(cena, raiz, "bicoFormula", perfil_bico, largura_bico, matCorpo);

    // ---------------------------------------------------------------------
    // Sidepods: um de cada lado do corpo, entre as rodas

    const perfil_sidepod = [
        new Vector3( 0.40, 0.15, 0),   // 0: frente, embaixo
        new Vector3( 0.40, 0.48, 0),   // 1: frente, em cima
        new Vector3(-1.10, 0.40, 0),   // 2: fim, em cima
        new Vector3(-1.30, 0.15, 0),   // 3: fim, embaixo
    ];

    const z_sidepod = largura_corpo / 2 + largura_sidepod / 2;
    for (const lado of [-1, 1]) {
        const sidepod = criarExtrusao(cena, raiz, "sidepodFormula" + lado,
            perfil_sidepod, largura_sidepod, matCorpo);
        sidepod.position.z = z_sidepod * lado; // a extrusao sai centrada em z = 0
    }

    // ---------------------------------------------------------------------
    // Cabeca do piloto: caixa no lugar do cockpit (depois recebe textura)

    criarCaixa(cena, raiz, "cabecaFormula",
        { width: 0.28, height: 0.28, depth: 0.28 },
        -0.05, 0.85, 0, matCabeca);

    // ---------------------------------------------------------------------
    // Asa dianteira, com uma placa em cada ponta

    criarCaixa(cena, raiz, "asaFrenteFormula",
        { width: 0.35, height: 0.04, depth: largura_carro - 0.1 },
        2.4, 0.12, 0, matDetalhe);

    for (const lado of [-1, 1]) {
        criarCaixa(cena, raiz, "placaFrenteFormula" + lado,
            { width: 0.4, height: 0.18, depth: 0.03 },
            2.4, 0.18, (largura_carro / 2 - 0.05) * lado, matDetalhe);
    }

    // ---------------------------------------------------------------------
    // Asa traseira: uma lamina em cima, placas nas pontas e um suporte no meio

    criarCaixa(cena, raiz, "asaTrasFormula",
        { width: 0.35, height: 0.05, depth: 1.1 },
        -1.8, 0.97, 0, matDetalhe);

    for (const lado of [-1, 1]) {
        criarCaixa(cena, raiz, "placaTrasFormula" + lado,
            { width: 0.45, height: 0.2, depth: 0.03 },
            -1.8, 0.97, 0.55 * lado, matDetalhe);
    }

    criarCaixa(cena, raiz, "suporteAsaFormula",
        { width: 0.1, height: 0.45, depth: 0.06 },
        -1.8, 0.72, 0, matDetalhe);

    // ---------------------------------------------------------------------
    // Farois pequenos nas laterais do bico

    for (const lado of [-1, 1]) {
        criarCaixa(cena, raiz, "farolFormula" + lado,
            { width: 0.08, height: 0.06, depth: 0.08 },
            2.2, 0.25, 0.2 * lado, matFarol);
    }

    const luzesFarois = criarLuzesFarois(cena, raiz, 2.3, 0.25, 0.2);

    // ---------------------------------------------------------------------
    // Rodas e os eixos

    const z_rodas = largura_carro / 2 - 0.2;

    const diametro_frente = 0.66;
    const largura_frente = 0.3;
    criarRoda(cena, raiz, "rodaDianteiraEsqFormula",  1.65,  z_rodas, diametro_frente, largura_frente, matPneu);
    criarRoda(cena, raiz, "rodaDianteiraDirFormula",  1.65, -z_rodas, diametro_frente, largura_frente, matPneu);

    // eixo dianteiro
    criarCaixa(cena, raiz, "eixoDianteiroFormula",
            { width: 0.1, height: 0.1, depth: largura_carro - 0.2},
            1.65, 0.36, 0, matDetalhe)


    const diametro_tras = 0.72;
    const largura_tras = 0.4;
    criarRoda(cena, raiz, "rodaTraseiraEsqFormula", -1.75,  z_rodas, diametro_tras, largura_tras, matPneu);
    criarRoda(cena, raiz, "rodaTraseiraDirFormula", -1.75, -z_rodas, diametro_tras, largura_tras, matPneu);

    // eixo traseiro
    criarCaixa(cena, raiz, "eixoDianteiroFormula",
            { width: 0.1, height: 0.1, depth: largura_carro },
            -1.75, 0.36, 0, matDetalhe)


    // Valores provisorios
    return {
        raiz,
        luzesFarois,
        dimensoes: { comprimento: 5.0, largura: largura_carro },
        direcao: {
            aceleracao: 18.0,
            velMaxima: 48.0,
            velMaxRe: 8.0,
            atrito: 9.0,
            freio: 55.0,
            velEsterco: 2.9,
            velEstercoMin: 6.0,
            velEstercoCheio: 24.0,
            velEstercoMinimo: 0.4,
            volanteVel: 4.0,
            volanteRetorno: 6.0,
        },
        cameras: {
            terceiraPessoa: new Vector3(-7.5, 2.6, 0),
            capo: new Vector3(0.5, 0.95, 0), // logo na frente da cabeca
        },
    };
}
