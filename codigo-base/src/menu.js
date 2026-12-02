// Cena do menu inicial
// Tem uma camera so pra a cena renderizar e a
// interface (botoes) desenhada por cima, usando o Babylon GUI.

// aoIniciar eh chamada quando o jogador clica no botao de iniciar
function criarMenu(motor, aoIniciar) {
    const { Scene, Color4, Vector3, FreeCamera } = BABYLON;
    const { AdvancedDynamicTexture, Button, TextBlock, StackPanel, Control } = BABYLON.GUI;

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
    botaoIniciar.onPointerUpObservable.add(aoIniciar);
    painelInicial.addControl(botaoIniciar);

    
    // ================================================= //
    // selecao de paineis
    // Todo painel novo precisa de tela.addControl(painel) e entrar nessa lista

    const paineis = [painelInicial];

    // Mostra so o painel escolhido e esconde os outros
    function mostraPainel(painelEscolhido) {
        for (const p of paineis)
            p.isVisible = (p === painelEscolhido);
    }

    mostraPainel(painelInicial); // o menu comeca no painel inicial

    return cenaMenu;
}