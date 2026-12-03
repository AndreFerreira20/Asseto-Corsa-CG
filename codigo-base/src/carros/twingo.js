// Renault Twingo.
//
// Corpo feito por extrusao, por um poligono no (x/y)
// resto eh caixas e cilindros
//
// Eixos: X = comprimento (frente em +X), Y = altura, Z = largura.

function criarTwingo(cena) {
    const { Vector3, Color3, MeshBuilder, StandardMaterial, TransformNode, Mesh } = BABYLON;

    const raiz = new TransformNode("twingo", cena);

    const LARGURA = 1.6;
    const metadeLargura = LARGURA / 2;

    // Materiais
    const matCorpo = criarMaterial(cena, "matCorpo", 0.8, 0.12, 0.12);
    const matParachoque = criarMaterial(cena, "matParachoque", 0.45, 0.47, 0.5);
    const matVidro = criarMaterial(cena, "matVidro", 0.1, 0.7, 0.78);
    const matPneu = criarMaterial(cena, "matPneu", 0.07, 0.07, 0.07);
    const matFarol = criarMaterial(cena, "matFarol", 0.95, 0.95, 1);


    // Textura
    const TEXTURA_LATARIA = "./src/assets/texturas/";

    const texturaLataria = new BABYLON.Texture(TEXTURA_LATARIA + "lataria_ferrugem.jpg", cena);
    texturaLataria.uScale = 1;
    texturaLataria.vScale = 1;

    // A textura e multiplicada pelo diffuseColor vermelho do matCorpo
    matCorpo.diffuseTexture = texturaLataria;

    // ---------------------------------------------------------------------
    // Corpo do carro: perfil lateral, da frente embaixo até a traseira embaixo

    const perfil = [
        new Vector3( 1.68, 0.40, 0),   // 0: frente, embaixo
        new Vector3( 1.72, 1.00, 0),   // 1: topo do capo
        new Vector3( 1.20, 1.08, 0),   // 2: fim do capo (base do para-brisa)
        new Vector3( 0.65, 1.70, 0),   // 3: topo do para-brisa
        new Vector3(-1.70, 1.70, 0),   // 4: fim do teto
        new Vector3(-1.77, 0.40, 0),   // 5: traseira, embaixo
    ];

    // Extrusao indo de um lado pro outro
    const Corpo = MeshBuilder.ExtrudeShape("Corpo", {
        shape: perfil,
        path: [new Vector3(0, 0, -metadeLargura), new Vector3(0, 0, metadeLargura)],
        cap: Mesh.CAP_ALL,
        closeShape: true,
        sideOrientation: Mesh.DOUBLESIDE,
    }, cena);

    Corpo.material = matCorpo;
    Corpo.parent = raiz;
    Corpo.convertToFlatShadedMesh();

    // ---------------------------------------------------------------------
    // escolhe o plano conforme pra onde a face aponta.
    const posicoes = Corpo.getVerticesData(BABYLON.VertexBuffer.PositionKind);
    const normais = Corpo.getVerticesData(BABYLON.VertexBuffer.NormalKind);
    const uvs = [];
  
    for (let i = 0; i < posicoes.length; i += 3) {
        const x = posicoes[i];
        const y = posicoes[i + 1];
        const z = posicoes[i + 2];
        const normalX = Math.abs(normais[i]);
        const normalY = Math.abs(normais[i + 1]);
        const normalZ = Math.abs(normais[i + 2]);
  
      if (normalZ >= normalX && normalZ >= normalY) {
          uvs.push(x, y);   // lateral (aponta em Z)
      } else if (normalY >= normalX) {
          uvs.push(x, z);   // teto, capo, para-brisa e fundo (aponta em Y)
      } else {
          uvs.push(z, y);   // frente e traseira (aponta em X)
      }
    }
  
    Corpo.setVerticesData(BABYLON.VertexBuffer.UVKind, uvs);
  

    // ---------------------------------------------------------------------
    // Vidros

    // Para-brisa em cima do segmento 2 -> 3 do perfil
    const dx = perfil[3].x - perfil[2].x;
    const dy = perfil[3].y - perfil[2].y;
    const comprimento = Math.sqrt(dx * dx + dy * dy);

    // (dy, -dx) é a normal do segmento apontando pra fora do carro
    const parabrisa = criarCaixa(cena, raiz, "parabrisa",
        { width: comprimento * 0.85, height: 0.02, depth: LARGURA - 0.2 },
        (perfil[2].x + perfil[3].x) / 2 + (dy / comprimento) * 0.012,
        (perfil[2].y + perfil[3].y) / 2 - (dx / comprimento) * 0.012,
        0, matVidro);

    parabrisa.rotation.z = Math.atan2(dy, dx);

    // Janela lateral eh uma caixa fina em cada lado
    for (const lado of [-1, 1]) {
        criarCaixa(cena, raiz, "janela" + lado,
            { width: 1.8, height: 0.35, depth: 0.02 },
            -0.4, 1.43, (metadeLargura + 0.01) * lado, matVidro);
    }

    // ---------------------------------------------------------------------
    // Para-choques e farois

    criarCaixa(cena, raiz, "parachoqueFrente",
        { width: 0.3, height: 0.35, depth: LARGURA + 0.06 },
        1.68, 0.55, 0, matParachoque);

    criarCaixa(cena, raiz, "parachoqueTras",
        { width: 0.3, height: 0.35, depth: LARGURA + 0.06 },
        -1.68, 0.55, 0, matParachoque);

    // Lampada (mesh) de cada farol
    for (const lado of [-1, 1]) {
        criarCaixa(cena, raiz, "farol" + lado,
            { width: 0.1, height: 0.22, depth: 0.35 },
            1.7, 0.88, 0.5 * lado, matFarol);
    }

    // Os dois SpotLights dos farois, presos na raiz
    const luzesFarois = criarLuzesFarois(cena, raiz, 1.75, 0.88, 0.5);

    // ---------------------------------------------------------------------
    // Rodas eh so o pneu, um cilindro deitado em cada canto

    const zRodas = metadeLargura - 0.02;
    criarRoda(cena, raiz, "rodaDianteiraEsq",  1.10,  zRodas, 0.62, 0.22, matPneu);
    criarRoda(cena, raiz, "rodaDianteiraDir",  1.10, -zRodas, 0.62, 0.22, matPneu);
    criarRoda(cena, raiz, "rodaTraseiraEsq",  -1.15,  zRodas, 0.62, 0.22, matPneu);
    criarRoda(cena, raiz, "rodaTraseiraDir",  -1.15, -zRodas, 0.62, 0.22, matPneu);


    return {
        raiz,
        luzesFarois,
        dimensoes: { comprimento: 3.5, largura: LARGURA },
        direcao: {
            aceleracao: 7.5,
            velMaxima: 27.0,
            velMaxRe: 10.0,
            atrito: 11.0,
            freio: 36.0,
            velEsterco: 2.7,
            velEstercoMin: 8.0,
            velEstercoCheio: 16.0,
            velEstercoMinimo: 0.35,
            volanteVel: 3.2,
            volanteRetorno: 5.0,
        },
        cameras: {
            terceiraPessoa: new Vector3(-7, 3.4, 0),
            capo: new Vector3(1.25, 1.2, 0),
        },
    };
}