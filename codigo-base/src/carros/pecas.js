// Funcoes reutilizaveis para montar qualquer carro

function criarMaterial(cena, nome, r, g, b) {
    const material = new BABYLON.StandardMaterial(nome, cena);
    material.diffuseColor = new BABYLON.Color3(r, g, b);

    return material;
}
  
// Cria a caixa ja posicionada e pendurada no carro
function criarCaixa(cena, raiz, nome, medidas, x, y, z, material) {
    const caixa = BABYLON.MeshBuilder.CreateBox(nome, medidas, cena);

    caixa.position.set(x, y, z);
    caixa.material = material;
    caixa.parent = raiz;

    return caixa;
}

function criarExtrusao(cena, raiz, nome, perfil, largura, material) {
    const metade = largura / 2;

    const corpo = BABYLON.MeshBuilder.ExtrudeShape(nome, {
        shape: perfil,
        path: [new BABYLON.Vector3(0, 0, -metade), new BABYLON.Vector3(0, 0, metade)],
        cap: BABYLON.Mesh.CAP_ALL,
        closeShape: true,
        sideOrientation: BABYLON.Mesh.DOUBLESIDE,
    }, cena);

    corpo.material = material;
    corpo.parent = raiz;
    corpo.convertToFlatShadedMesh();

    // aqui entra vai ser o laco de UVs que hoje esta no twingo

    return corpo;
}
  
// Roda eh um cilindro deitado. Altura = raio + altura da pista (0.02)
function criarRoda(cena, raiz, nome, x, z, diametro, largura, material) {
    const roda = BABYLON.MeshBuilder.CreateCylinder(nome, { diameter: diametro, height: largura }, cena);

    roda.rotation.x = Math.PI / 2;
    roda.position.set(x, diametro / 2 + 0.02, z);
    roda.material = material;
    roda.parent = raiz;

    return roda;
}

// Um SpotLight em cada lado (z e -z), apontando para +X
function criarLuzesFarois(cena, raiz, x, y, z) {
    const luzes = [];

    for (const lado of [-1, 1]) 
    {
        const luz = new BABYLON.SpotLight(
            "luzFarol" + lado,
            new BABYLON.Vector3(x, y, z * lado),
            new BABYLON.Vector3(1, -0.15, 0),
            Math.PI / 6,
            20,
            cena
        );

        luz.diffuse = new BABYLON.Color3(1, 0.96, 0.8);
        luz.intensity = 6.0;
        luz.range = 50;
        luz.parent = raiz;

        luzes.push(luz);
    }

    return luzes;
}