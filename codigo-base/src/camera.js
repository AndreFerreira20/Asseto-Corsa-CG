// cameras.js
// Cria as duas câmeras do jogo. As duas usam projecao perspectiva

function criarCameras(cena, carroGenerico) {
    const { Vector3, FreeCamera, Camera } = BABYLON;
    const carro = carroGenerico.raiz;

    // camera 3a pessoa
    // segue o carro por um pivo atrasado, para dar efeito fluido
    const zonaMorta = 0.18;
    const seguirDentro = 4;
    const seguirFora = 5;

    const pivoCamera = new BABYLON.TransformNode("pivoCamera", cena);
    pivoCamera.position.copyFrom(carro.position);
    pivoCamera.rotation.y = carro.rotation.y;

    const terceiraPessoa = new FreeCamera("3a pessoa", carroGenerico.cameras.terceiraPessoa.clone(), cena);
    terceiraPessoa.parent = pivoCamera;           // anda junto com o pivo
    terceiraPessoa.rotation.y = Math.PI / 2; // olha para +X (frente do pivo)
    terceiraPessoa.rotation.x = 0.22;        // inclina para baixo

    cena.onBeforeRenderObservable.add(( )=> {
        const dt = cena.getEngine().getDeltaTime() / 1000;
        
        if (dt <= 0)
            return;
        
        // vai acompanhar a posicao do carro
        pivoCamera.position.copyFrom(carro.position);

        // diferenca da direcao do carro e camera
        let dif = carro.rotation.y - pivoCamera.rotation.y;
        dif = Math.atan2(Math.sin(dif), Math.cos(dif));

        // parte que passou da zona morta, 0 se tiver dentro
        const excesso = Math.max(0, Math.abs(dif) - zonaMorta) * Math.sign(dif);

        // fator independente de FPS
        const frameDentro = 1 - Math.exp(-seguirDentro * dt);
        const frameFora = 1 - Math.exp(-seguirFora * dt);

        pivoCamera.rotation.y += (dif - excesso) * frameDentro + excesso * frameFora;
    });


    // camera no capo
    const capo = new FreeCamera("Capo", carroGenerico.cameras.capo.clone(), cena);
    capo.parent = carro;
    capo.rotation.y = Math.PI / 2;
    capo.rotation.x = 0.1;

    
    // camera 360
    const alvo360 = new BABYLON.TransformNode("alvo360", cena);
    alvo360.parent = carro;                  // acompanha o carro
    alvo360.position.set(0, 1, 0);           // ponto observado, no meio do carro

    const camera360 = new BABYLON.ArcRotateCamera("360", Math.PI, 1.2, 8, Vector3.Zero(), cena);
    camera360.lockedTarget = alvo360;        // sempre olha para o carro
    camera360.lowerRadiusLimit = 8;
    camera360.upperRadiusLimit = 8;
    camera360.upperBetaLimit = Math.PI / 2 - 0.05; // nao desce abaixo do chao
    camera360.panningSensibility = 0;        // sem mover de lado
    camera360.inputs.removeByType("ArcRotateCameraKeyboardMoveInput"); // teclado nao mexe na camera
    camera360.attachControl(cena.getEngine().getRenderingCanvas(), true);


    // camera 3a pessoa antiga
    // filha direta do carro, posicao fixa olhando para ele
    const terceiraPessoaFixa = new FreeCamera("3a pessoa fixa", carroGenerico.cameras.terceiraPessoa.clone(), cena);
    terceiraPessoaFixa.parent = carro;
    terceiraPessoaFixa.rotation.y = Math.PI / 2;
    terceiraPessoaFixa.rotation.x = 0.22;

    const cameras = [capo, camera360, terceiraPessoa, terceiraPessoaFixa];

    // projecao perspectiva 
    for (const cam of cameras) {
        cam.mode = Camera.PERSPECTIVE_CAMERA; // tipo de projecao
        cam.fov = 0.8;                        // abertura vertical, em radianos (~46°)
        cam.minZ = 0.1;                       // plano near 
        cam.maxZ = 500;                       // plano far
    }

    return cameras;
}
