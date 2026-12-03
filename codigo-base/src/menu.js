// Cena do menu inicial
// Tem uma camera so pra a cena renderizar e a
// interface (botoes) desenhada por cima, usando o Babylon GUI.

// Cena do menu inicial. Mostra os paineis de botoes (inicio, carro e dia/noite)
// e chama aoIniciar(tipoCarro, periodo) quando o jogador escolhe a ultima opcao.
// tipoCarro: "popular", "superesportivo" ou "formula"
// periodo: "dia" ou "noite"
function criarMenu(motor, aoIniciar) {
    const { Scene, Color4, Vector3, FreeCamera } = BABYLON;
    const { AdvancedDynamicTexture, Button, TextBlock, StackPanel, Control } = BABYLON.GUI;
    let carroEscolhido = "popular";
    let periodoEscolhido = "dia";

    const cenaMenu = new Scene(motor);
    cenaMenu.clearColor = new Color4(0.05, 0.06, 0.1, 1);

    // O GUI nao precisa dela, mas a cena so renderiza com uma camera ativa
    new FreeCamera("cameraMenu", new Vector3(0, 0, -5), cenaMenu);

    // Tela do menu: cobre o canvas inteiro
    const tela = AdvancedDynamicTexture.CreateFullscreenUI("menu", true, cenaMenu);

    // ================================================= // 
    // Painel inicial
    const painelInicial = new StackPanel();
    painelInicial.width = "320px";
    painelInicial.verticalAlignment = Control.VERTICAL_ALIGNMENT_CENTER;
    tela.addControl(painelInicial);

    const titulo = new TextBlock("titulo", "Assetto Corsa");
    titulo.height = "80px";
    titulo.color = "white";
    titulo.fontSize = 40;
    painelInicial.addControl(titulo);

    const botaoIniciar = Button.CreateSimpleButton("botaoIniciar", "Iniciar");
    botaoIniciar.height = "60px";
    botaoIniciar.color = "white";
    botaoIniciar.background = "#c0392b";
    botaoIniciar.onPointerUpObservable.add(() => mostraPainel(painelCarro));
    painelInicial.addControl(botaoIniciar);

    // ================================================= // 
    // Painel carros
    const painelCarro = new StackPanel();
    painelCarro.width = "320px";
    painelCarro.spacing = 16;
    painelCarro.verticalAlignment = Control.VERTICAL_ALIGNMENT_CENTER
    tela.addControl(painelCarro);

    const botaoPopular = Button.CreateSimpleButton("botaoPopular", "Popular");
    botaoPopular.height = "60px";
    botaoPopular.color = "white";
    botaoPopular.background = "#409f38";

    botaoPopular.onPointerUpObservable.add(() => {
        carroEscolhido = "popular";
        mostraPainel(painelDN);
    });

    painelCarro.addControl(botaoPopular);


    const botaoSuperesportivo = Button.CreateSimpleButton("botaoSuperesportivo", "Superesportivo");
    botaoSuperesportivo.height = "60px";
    botaoSuperesportivo.color = "white";
    botaoSuperesportivo.background = "#409f38";

    botaoSuperesportivo.onPointerUpObservable.add(() => {
        carroEscolhido = "superesportivo";
        mostraPainel(painelDN);
    });

    painelCarro.addControl(botaoSuperesportivo);


    const botaoFormula = Button.CreateSimpleButton("botaoFormula", "Fórmula");
    botaoFormula.height = "60px";
    botaoFormula.color = "white";
    botaoFormula.background = "#409f38";

    botaoFormula.onPointerUpObservable.add(() => {
        carroEscolhido = "formula";
        mostraPainel(painelDN);
    });

    painelCarro.addControl(botaoFormula);


    // ================================================= // 
    // Painel dia / noite
    const painelDN = new StackPanel();
    painelDN.width = "320px";
    painelDN.spacing = 16;
    painelDN.verticalAlignment = Control.VERTICAL_ALIGNMENT_CENTER
    tela.addControl(painelDN);

    const botaoDia = Button.CreateSimpleButton("botaoDia", "Dia");
    botaoDia.height = "60px";
    botaoDia.color = "black";
    botaoDia.background = "#d7c52a";

    botaoDia.onPointerUpObservable.add(() => {
        periodoEscolhido = "dia";
        aoIniciar(carroEscolhido, periodoEscolhido);
    });

    painelDN.addControl(botaoDia);


    const botaoNoite = Button.CreateSimpleButton("botaoNoite", "Noite");
    botaoNoite.height = "60px";
    botaoNoite.color = "white";
    botaoNoite.background = "#174261";

    botaoNoite.onPointerUpObservable.add(() => {
        periodoEscolhido = "noite";
        aoIniciar(carroEscolhido, periodoEscolhido);
    });
    
    painelDN.addControl(botaoNoite);


    // ================================================= //
    // selecao de paineis

    const paineis = [painelInicial, painelCarro, painelDN];

    // Mostra so o painel escolhido e esconde os outros
    function mostraPainel(painelEscolhido) {
        for (const p of paineis)
            p.isVisible = (p === painelEscolhido);
    }

    mostraPainel(painelInicial); // o menu comeca no painel inicial

    return cenaMenu;
}