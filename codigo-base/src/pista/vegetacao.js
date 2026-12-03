function criarVegetacao(cena, pista) {
    const PASTA_TEXTURAS = "./src/assets/texturas/";

    // ----- Parametros de ajuste -----
    const ARQUIVOS   = ["arvore1.png", "arvore2.png", "arvore3.png"];
    const PROPORCOES = [3300 / 3585, 6426 / 3890, 1]; 
    // O tronco nao comeca na borda de baixo do plano
    // Descontamos essa folga pra o tronco encostar no chao
    const FOLGA_BASE = [0.117, 0.070, 0.062];
    const ALTURA     = 22;    // altura media 
    const BORDA      = 400;   // meia-distancia da parede ate o centro da pista
                        
    const FILEIRAS   = 3;     // camadas de arvores 
    const DIST_ENTRE = 18;    // distancia entre fileiras
    const ESPACO     = 13;    // espacamento entre arvores

    const MIOLO_PASSO  = 22;  // espacamento de arvores do miolo
    const FOLGA_PISTA  = 16;  // so planta se estiver a esta distancia da pista
    const CHANCE_MIOLO = 0.45; // chance de nascer em cada ponto

    // Centro da pista. O quadrado de
    // arvores fica centrado AQUI, nao na origem (0,0): a pista nao e centrada
    // na origem, entao um quadrado na origem ficaria perto de um lado e longe do outro.
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of pista.pontosCaminho) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.z < minZ) minZ = p.z;
        if (p.z > maxZ) maxZ = p.z;
    }
    const centroX = (minX + maxX) / 2;
    const centroZ = (minZ + maxZ) / 2;

    // Cria o plano "molde" de cada tipo de arvore
    // fica escondido, aparecem os clones dele, que compartilham a geometria e o material
    const moldes = ARQUIVOS.map((arquivo, i) => {
        const mat = new BABYLON.StandardMaterial("matArvore" + i, cena);
        const tex = new BABYLON.Texture(PASTA_TEXTURAS + arquivo, cena);
        tex.hasAlpha = true;
        mat.diffuseTexture = tex;
        mat.useAlphaFromDiffuseTexture = true;
        mat.specularColor = new BABYLON.Color3(0, 0, 0);
        mat.emissiveColor = new BABYLON.Color3(0.15, 0.17, 0.13);
        mat.backFaceCulling = false;
        mat.transparencyMode = BABYLON.Material.MATERIAL_ALPHATEST;
        mat.alphaCutOff = 0.4;

        const molde = BABYLON.MeshBuilder.CreatePlane("arvoreMolde" + i, {
            width: ALTURA * PROPORCOES[i],
            height: ALTURA,
            sideOrientation: BABYLON.Mesh.DOUBLESIDE,
        }, cena);
        molde.material = mat;
        // Billboard no eixo Y: a arvore gira pra encarar a camera
        molde.billboardMode = BABYLON.Mesh.BILLBOARDMODE_Y;
        molde.isVisible = false;
        molde.isPickable = false;
        return molde;
    });

    // Menor distancia de (x,z) ate a linha central da pista. Usada pra nao
    // plantar arvore em cima do asfalto nem colada nele.
    const pontos = pista.pontosCaminho;
    function distanciaDaPista(x, z) {
        let menor = Infinity;
        for (const p of pontos) {
            const d = (p.x - x) ** 2 + (p.z - z) ** 2;
            if (d < menor) menor = d;
        }
        return Math.sqrt(menor);
    }
    const folgaTotal = pista.larguraPista / 2 + FOLGA_PISTA;

    // Planta uma arvore (clone) na posicao (x,z). O centro
    // do plano fica em ALTURA/2, e descemos a folga transparente 
    // pra o tronco encostar no chao (y=0) em vez de flutuar
    let n = 0;
    function plantar(x, z) {
        const tipo = Math.floor(Math.random() * moldes.length);
        const arvore = moldes[tipo].clone("arvore" + n++);
        arvore.billboardMode = BABYLON.Mesh.BILLBOARDMODE_Y; 
        arvore.position.set(x, ALTURA / 2 - FOLGA_BASE[tipo] * ALTURA, z);
        arvore.isVisible = true;
        arvore.isPickable = false;
    }

    // Anda pelas quatro bordas de um quadrado
    for (let f = 0; f < FILEIRAS; f++) {
        const lim = BORDA - f * DIST_ENTRE;
        const qtd = Math.round((2 * lim) / ESPACO);
        for (let k = 0; k <= qtd; k++) {
            const t = -lim + (k / qtd) * (2 * lim);
            plantar(centroX + t,    centroZ - lim); // borda de baixo
            plantar(centroX + t,    centroZ + lim); // borda de cima
            plantar(centroX - lim,  centroZ + t);   // borda da esquerda
            plantar(centroX + lim,  centroZ + t);   // borda da direita
        }
    }

    // ----- Miolo: vegetacao nos espacos vazios dentro do mapa -----
    // Varre uma grade cobrindo a area da pista e planta nos pontos que estao
    // longe o bastante do asfalto assim o espaco entre as retas e 
    // o meio das alcas ficam preenchidos, sem invadir a pista.
    for (let x = minX; x <= maxX; x += MIOLO_PASSO) {
        for (let z = minZ; z <= maxZ; z += MIOLO_PASSO) {
            if (Math.random() > CHANCE_MIOLO) continue;
            const px = x + (Math.random() - 0.5) * MIOLO_PASSO;
            const pz = z + (Math.random() - 0.5) * MIOLO_PASSO;
            if (distanciaDaPista(px, pz) < folgaTotal) continue; // perto da pista: nao planta
            plantar(px, pz);
        }
    }

    return { total: n };
}