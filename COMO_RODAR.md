# Como Rodar o Sistema Solar 3D

Este projeto foi desenvolvido com **HTML5, CSS3, JavaScript puro e Three.js via CDN**, sem necessidade de Node.js, npm ou ferramentas de build.

## Estrutura dos Arquivos

- `index.html`: Estrutura da página, importação do Three.js e do `OrbitControls` via CDN e painel de controle.
- `style.css`: Estilização em tela cheia e painel flutuante minimalista.
- `main.js`: Cena 3D, câmera perspectiva, iluminação, planetas, hierarquia Terra–Lua e loop de animação (com comentários didáticos em português).
- `COMO_RODAR.md`: Este guia de execução.

---

## Opção 1: Abrir diretamente no navegador

1. Certifique-se de estar conectado à internet (necessário para carregar o Three.js via CDN).
2. Abra o gerenciador de arquivos na pasta do projeto (`/home/flavia/.gemini/antigravity/scratch/sistema-solar-3d`).
3. Dê um **duplo clique** no arquivo `index.html` (ou clique com o botão direito → **Abrir com** → escolha seu navegador, como Chrome, Edge ou Firefox).

---

## Opção 2: Rodar via servidor HTTP local (Recomendado)

### Usando Python 3 (já instalado na maioria dos sistemas Linux/macOS)

1. Abra o terminal na pasta do projeto:
   ```bash
   cd /home/flavia/.gemini/antigravity/scratch/sistema-solar-3d
   ```
2. Inicie um servidor HTTP simples na porta `8080`:
   ```bash
   python3 -m http.server 8080
   ```
3. Acesse no navegador:
   ```
   http://localhost:8080
   ```
4. Para encerrar o servidor, pressione `Ctrl + C` no terminal.

### Usando VS Code (Extensão Live Server)

1. Abra a pasta do projeto no VS Code.
2. Clique com o botão direito em `index.html` e selecione **Open with Live Server**.

---

## Controles da Simulação

- **Rotacionar câmera:** Clique e arraste com o botão esquerdo do mouse.
- **Zoom:** Role a roda (scroll) do mouse.
- **Pan (mover lateralmente):** Clique e arraste com o botão direito do mouse.
- **Painel flutuante (canto superior direito):**
  - **Velocidade:** Ajuste de `0.0x` a `4.0x`.
  - **Pausar / Continuar Simulação:** Congela ou retoma o movimento orbital e de rotação.
  - **Focar Câmera:** Selecione *Visão Geral*, *Sol* ou qualquer planeta (incluindo a *Lua*) para centralizar e acompanhar o astro escolhido.
