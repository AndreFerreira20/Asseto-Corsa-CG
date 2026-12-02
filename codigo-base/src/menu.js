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

    // Painel em coluna no centro, onde os controles vao sendo empilhados
    const painel = new StackPanel();
    painel.width = "320px";
    painel.verticalAlignment = Control.VERTICAL_ALIGNMENT_CENTER;
    tela.addControl(painel);

    const titulo = new TextBlock("titulo", "Assetto Corsa");
    titulo.height = "80px";
    titulo.color = "white";
    titulo.fontSize = 40;
    painel.addControl(titulo);

    const botaoIniciar = Button.CreateSimpleButton("botaoIniciar", "Iniciar");
    botaoIniciar.height = "60px";
    botaoIniciar.color = "white";
    botaoIniciar.background = "#c0392b";
    botaoIniciar.onPointerUpObservable.add(aoIniciar);
    painel.addControl(botaoIniciar);

    return cenaMenu;
}
