/**
 * ============================================================================
 * SISTEMA SOLAR 3D INTERATIVO — TRABALHO DE COMPUTAÇÃO GRÁFICA
 * ============================================================================
 * Este script implementa uma simulação 3D do Sistema Solar utilizando Three.js.
 * Os comentários ao longo do código explicam os principais conceitos teóricos
 * de Computação Gráfica aplicados na prática:
 *   1. Cena (Scene / Grafo de Cena)
 *   2. Câmera Perspectiva (PerspectiveCamera & Frustum)
 *   3. Renderizador WebGL (WebGLRenderer & Rasterização)
 *   4. Geometrias (Malhas Poligonais, Vértices e Normais)
 *   5. Materiais e Texturas (PBR, Emissão e Sombreamento)
 *   6. Iluminação (PointLight e AmbientLight)
 *   7. Hierarquia de Objetos (Object3D e Transformações Relativas)
 *   8. Partículas (Points) e Linhas Orbitais (LineLoop)
 *   9. Loop de Animação e Controles de Câmera (OrbitControls)
 */

// ============================================================================
// 1. CENA (SCENE)
// ============================================================================
// Em Computação Gráfica, a Cena representa a raiz do Grafo de Cena (Scene Graph):
// uma estrutura em árvore que armazena todos os objetos 3D, luzes e grupos.
// Tudo o que precisa ser renderizado deve ser adicionado direta ou indiretamente
// à cena por meio do método `scene.add(...)`.
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x03050c);

// ============================================================================
// 2. CÂMERA PERSPECTIVA (PERSPECTIVE CAMERA)
// ============================================================================
// A câmera define o ponto de vista e a matriz de projeção usada para mapear
// coordenadas do espaço 3D para o plano 2D da tela.
// Na projeção perspectiva, objetos mais distantes parecem menores (como no olho
// humano), definida por um tronco de pirâmide chamado "View Frustum":
//   - fov (45°): ângulo vertical do campo de visão.
//   - aspect: razão entre largura e altura da tela (evita distorções).
//   - near (0.1) e far (2000): planos de recorte próximo e distante; objetos
//     fora desse intervalo não são rasterizados.
const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  2000
);
const POSICAO_INICIAL_CAMERA = new THREE.Vector3(0, 42, 78);
const ALVO_INICIAL_CAMERA = new THREE.Vector3(0, 0, 0);
camera.position.copy(POSICAO_INICIAL_CAMERA);

// ============================================================================
// 3. RENDERIZADOR WEBGL (WEBGL RENDERER)
// ============================================================================
// O renderizador executa o pipeline gráfico na GPU via WebGL: transforma
// vértices (Vertex Shader), aplica recorte, rasteriza triângulos em fragmentos
// e calcula a cor final de cada pixel (Fragment Shader).
const container = document.getElementById("canvas-container");
const renderer = new THREE.WebGLRenderer({
  antialias: true, // Suaviza bordas serrilhadas (aliasing) nos polígonos
  powerPreference: "high-performance",
});
renderer.setSize(window.innerWidth, window.innerHeight);
// Limita o pixelRatio a 2 para equilibrar nitidez em telas HiDPI e desempenho
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputEncoding = THREE.sRGBEncoding;
container.appendChild(renderer.domElement);

// ============================================================================
// 4. CONTROLES DE CÂMERA (ORBIT CONTROLS)
// ============================================================================
// OrbitControls manipula a posição e orientação da câmera em coordenadas
// esféricas ao redor de um ponto alvo (`controls.target`), permitindo:
//   - Rotação orbital (botão esquerdo)
//   - Zoom aproximação/afastamento (scroll do mouse)
//   - Pan / translação lateral do alvo (botão direito)
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; // Adiciona inércia suave ao movimento da câmera
controls.dampingFactor = 0.06;
controls.minDistance = 4;
controls.maxDistance = 320;
controls.target.copy(ALVO_INICIAL_CAMERA);

// ============================================================================
// 5. ILUMINAÇÃO (LIGHTING)
// ============================================================================
// A iluminação determina como as superfícies respondem à luz com base nos
// vetores normais de cada vértice/fragmento.
//
// PointLight: emite raios de luz a partir de um único ponto (0, 0, 0 — centro
// do Sol) em todas as direções, iluminando o lado diurno dos planetas e
// criando o terminador (transição para o lado noturno).
// decay = 0 garante que os planetas externos continuem bem visíveis na escala
// didática da cena.
const luzSolar = new THREE.PointLight(0xfff4d6, 2.3, 0, 0);
luzSolar.position.set(0, 0, 0);
scene.add(luzSolar);

// AmbientLight: iluminação global uniforme sem direção definida. Simula a luz
// indireta dispersa para que a face noturna dos planetas permaneça perceptível.
const luzAmbiente = new THREE.AmbientLight(0x3a4a6b, 0.42);
scene.add(luzAmbiente);

// ============================================================================
// 6. FUNDO ESTRELADO COM PARTÍCULAS (POINTS)
// ============================================================================
// Em vez de criar milhares de esferas individuais (o que seria caro para a GPU),
// usamos THREE.Points: uma nuvem de vértices armazenada em um BufferGeometry
// renderizada como pontos 2D no espaço 3D.
function criarCampoEstrelado(quantidade = 2400) {
  const posicoes = new Float32Array(quantidade * 3);
  const cores = new Float32Array(quantidade * 3);

  for (let i = 0; i < quantidade; i++) {
    // Distribuição esférica uniforme ao redor do Sistema Solar
    const raio = 260 + Math.random() * 480;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    const idx = i * 3;
    posicoes[idx] = raio * Math.sin(phi) * Math.cos(theta);
    posicoes[idx + 1] = raio * Math.sin(phi) * Math.sin(theta);
    posicoes[idx + 2] = raio * Math.cos(phi);

    // Pequena variação cromática entre estrelas azuladas, brancas e amareladas
    const tom = 0.72 + Math.random() * 0.28;
    cores[idx] = tom;
    cores[idx + 1] = tom * (0.9 + Math.random() * 0.1);
    cores[idx + 2] = Math.min(1, tom + Math.random() * 0.15);
  }

  const geometriaEstrelas = new THREE.BufferGeometry();
  geometriaEstrelas.setAttribute(
    "position",
    new THREE.BufferAttribute(posicoes, 3)
  );
  geometriaEstrelas.setAttribute("color", new THREE.BufferAttribute(cores, 3));

  const materialEstrelas = new THREE.PointsMaterial({
    size: 1.35,
    sizeAttenuation: true, // Estrelas mais distantes ficam visualmente menores
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
  });

  const estrelas = new THREE.Points(geometriaEstrelas, materialEstrelas);
  scene.add(estrelas);
}

criarCampoEstrelado();

// ============================================================================
// TEXTURAS PROCEDURAIS AUXILIARES (SEM ARQUIVOS EXTERNOS)
// ============================================================================
// Geramos texturas 2D em memória usando <canvas> para enriquecer o relevo visual
// dos planetas mantendo o projeto autocontido e livre de erros de CORS.
function criarTexturaPlaneta(corBaseHex, corSecundariaHex, estilo = "faixas") {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = corBaseHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (estilo === "faixas") {
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = corSecundariaHex;
      ctx.globalAlpha = 0.12 + Math.random() * 0.22;
      const y = Math.random() * canvas.height;
      const altura = 3 + Math.random() * 14;
      ctx.fillRect(0, y, canvas.width, altura);
    }
  } else if (estilo === "manchas") {
    for (let i = 0; i < 55; i++) {
      ctx.fillStyle = corSecundariaHex;
      ctx.globalAlpha = 0.25 + Math.random() * 0.45;
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const rx = 6 + Math.random() * 24;
      const ry = 4 + Math.random() * 14;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (estilo === "crateras") {
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = corSecundariaHex;
      ctx.globalAlpha = 0.22 + Math.random() * 0.3;
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const r = 2 + Math.random() * 7;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.globalAlpha = 1;
  const textura = new THREE.CanvasTexture(canvas);
  textura.encoding = THREE.sRGBEncoding;
  return textura;
}

// Textura radial suave para simular a coroa/brilho atmosférico do Sol
function criarTexturaBrilhoSolar() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  const gradiente = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
  gradiente.addColorStop(0, "rgba(255, 240, 170, 0.95)");
  gradiente.addColorStop(0.35, "rgba(255, 165, 45, 0.45)");
  gradiente.addColorStop(0.7, "rgba(255, 110, 20, 0.12)");
  gradiente.addColorStop(1, "rgba(255, 90, 0, 0)");

  ctx.fillStyle = gradiente;
  ctx.fillRect(0, 0, 256, 256);

  const textura = new THREE.CanvasTexture(canvas);
  textura.encoding = THREE.sRGBEncoding;
  return textura;
}

// ============================================================================
// 7. SOL CENTRAL (GEOMETRIA + MATERIAL EMISSIVO)
// ============================================================================
// Geometria: SphereGeometry gera uma malha esférica com 48 segmentos horizontais
// e 48 verticais (quanto maior a subdivisão, mais suave a silhueta).
// Material: MeshStandardMaterial com `emissive` faz a própria superfície emitir
// cor independentemente de luz externa, representando uma estrela incandescente.
const geometriaSol = new THREE.SphereGeometry(4.8, 48, 48);
const materialSol = new THREE.MeshStandardMaterial({
  color: 0xffb32c,
  emissive: 0xff8c1a,
  emissiveIntensity: 1.35,
  roughness: 0.9,
  map: criarTexturaPlaneta("#ffbe3b", "#ff6f00", "manchas"),
});
const solMesh = new THREE.Mesh(geometriaSol, materialSol);
scene.add(solMesh);

// Sprite de halo luminoso acoplado como filho do Sol para reforçar o brilho
const materialHalo = new THREE.SpriteMaterial({
  map: criarTexturaBrilhoSolar(),
  color: 0xffb84d,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const haloSolar = new THREE.Sprite(materialHalo);
haloSolar.scale.set(18, 18, 1);
solMesh.add(haloSolar);

// ============================================================================
// 8. ÓRBITAS CIRCULARES (LINHAS FINAS COM LINELOOP)
// ============================================================================
// Cada órbita é construída calculando N pontos sobre uma circunferência no
// plano XZ (y = 0) usando seno e cosseno, conectados por THREE.LineLoop.
function criarLinhaOrbita(raio, cor = 0x3b4d7a) {
  const segmentos = 128;
  const pontos = [];

  for (let i = 0; i < segmentos; i++) {
    const angulo = (i / segmentos) * Math.PI * 2;
    pontos.push(
      new THREE.Vector3(Math.cos(angulo) * raio, 0, Math.sin(angulo) * raio)
    );
  }

  const geometriaOrbita = new THREE.BufferGeometry().setFromPoints(pontos);
  const materialOrbita = new THREE.LineBasicMaterial({
    color: cor,
    transparent: true,
    opacity: 0.38,
  });

  const linha = new THREE.LineLoop(geometriaOrbita, materialOrbita);
  scene.add(linha);
  return linha;
}

// ============================================================================
// 9. PLANETAS E HIERARQUIA DE OBJETOS (OBJECT3D)
// ============================================================================
// Para implementar translação orbital de forma limpa, aplicamos o conceito de
// Transformação Hierárquica:
//   - Criamos um nó pivô (`THREE.Object3D`) posicionado na origem (0, 0, 0).
//   - Adicionamos a malha do planeta como FILHA desse pivô, deslocada no eixo X
//     pelo raio orbital (`planeta.position.x = distancia`).
//   - Ao rotacionar o pivô no eixo Y (`pivo.rotation.y += ...`), a matriz de
//     transformação do pai multiplica a do filho, fazendo o planeta orbitar o Sol!
//   - Da mesma forma, a Lua usa um `Object3D` filho da Terra para herdar toda a
//     translação da Terra e ainda girar ao redor dela.

const dadosPlanetas = [
  {
    id: "mercurio",
    nome: "Mercúrio",
    descricao: "Planeta mais próximo do Sol e o menor do grupo rochoso.",
    raio: 0.65,
    distancia: 9.5,
    velocidadeOrbita: 1.55,
    velocidadeRotacao: 0.45,
    anguloInicial: 0.4,
    cor: 0xa8a29e,
    textura: criarTexturaPlaneta("#9d9792", "#6b6560", "crateras"),
    roughness: 0.92,
  },
  {
    id: "venus",
    nome: "Vênus",
    descricao: "Atmosfera densa amarelada e rotação retrógrada lenta.",
    raio: 1.05,
    distancia: 14,
    velocidadeOrbita: 1.12,
    velocidadeRotacao: -0.25, // Rotação retrógrada (sinal negativo)
    anguloInicial: 2.1,
    cor: 0xe6b86a,
    textura: criarTexturaPlaneta("#e5b96d", "#c78e3c", "faixas"),
    roughness: 0.78,
  },
  {
    id: "terra",
    nome: "Terra",
    descricao: "Nosso planeta, com a Lua orbitando via hierarquia Object3D.",
    raio: 1.18,
    distancia: 19.5,
    velocidadeOrbita: 0.82,
    velocidadeRotacao: 1.8,
    anguloInicial: 4.0,
    inclinacaoAxial: 0.41, // ~23.5 graus em radianos
    cor: 0x3b82f6,
    textura: criarTexturaPlaneta("#1d4ed8", "#22c55e", "manchas"),
    roughness: 0.65,
  },
  {
    id: "marte",
    nome: "Marte",
    descricao: "Planeta vermelho, rico em óxido de ferro na superfície.",
    raio: 0.85,
    distancia: 25.5,
    velocidadeOrbita: 0.62,
    velocidadeRotacao: 1.65,
    anguloInicial: 5.2,
    cor: 0xd95f3b,
    textura: criarTexturaPlaneta("#d45b38", "#8f341c", "crateras"),
    roughness: 0.88,
  },
  {
    id: "jupiter",
    nome: "Júpiter",
    descricao: "Gigante gasoso com faixas atmosféricas bem definidas.",
    raio: 2.5,
    distancia: 34.5,
    velocidadeOrbita: 0.36,
    velocidadeRotacao: 2.6,
    anguloInicial: 1.1,
    cor: 0xd8a878,
    textura: criarTexturaPlaneta("#d9ae82", "#a96843", "faixas"),
    roughness: 0.7,
  },
  {
    id: "saturno",
    nome: "Saturno",
    descricao: "Gigante gasoso cercado por um sistema de anéis planos.",
    raio: 2.1,
    distancia: 44.5,
    velocidadeOrbita: 0.25,
    velocidadeRotacao: 2.3,
    anguloInicial: 3.3,
    inclinacaoAxial: 0.46,
    aneis: true,
    cor: 0xe6cf9c,
    textura: criarTexturaPlaneta("#e5cf9e", "#bfa36f", "faixas"),
    roughness: 0.72,
  },
];

// Mapa de astros para acesso rápido pela câmera e pelo loop de animação
const planetas = [];
const registroAstros = {
  sol: {
    nome: "Sol",
    descricao: "Estrela central emissiva com luz pontual irradiando pela cena.",
    objeto: solMesh,
    distanciaFoco: 18,
  },
};

dadosPlanetas.forEach((dados) => {
  // 1) Nó pivô na origem do Sistema Solar
  const pivoOrbita = new THREE.Object3D();
  pivoOrbita.rotation.y = dados.anguloInicial;
  scene.add(pivoOrbita);

  // 2) Geometria esférica e material PBR (MeshStandardMaterial reage à PointLight)
  const geometria = new THREE.SphereGeometry(dados.raio, 36, 36);
  const material = new THREE.MeshStandardMaterial({
    map: dados.textura,
    roughness: dados.roughness,
    metalness: 0.05,
  });

  const planetaMesh = new THREE.Mesh(geometria, material);
  planetaMesh.position.x = dados.distancia;
  if (dados.inclinacaoAxial) {
    planetaMesh.rotation.z = dados.inclinacaoAxial;
  }

  // Adicionamos o planeta como filho do pivô orbital
  pivoOrbita.add(planetaMesh);

  // Anéis opcionais de Saturno usando RingGeometry (também filho do planeta)
  if (dados.aneis) {
    const geoAnel = new THREE.RingGeometry(dados.raio * 1.35, dados.raio * 2.2, 64);
    const matAnel = new THREE.MeshStandardMaterial({
      color: 0xd6c39a,
      side: THREE.DoubleSide, // Renderiza frente e verso do anel plano
      transparent: true,
      opacity: 0.75,
      roughness: 0.85,
    });
    const anelMesh = new THREE.Mesh(geoAnel, matAnel);
    anelMesh.rotation.x = Math.PI / 2;
    planetaMesh.add(anelMesh);
  }

  // 3) Linha circular da órbita do planeta
  criarLinhaOrbita(dados.distancia);

  planetas.push({
    ...dados,
    pivoOrbita,
    mesh: planetaMesh,
  });

  registroAstros[dados.id] = {
    nome: dados.nome,
    descricao: dados.descricao,
    objeto: planetaMesh,
    distanciaFoco: Math.max(5.5, dados.raio * 4.8),
  };
});

// ============================================================================
// 10. LUA — HIERARQUIA FILHA DA TERRA COM OBJECT3D
// ============================================================================
// Buscamos a malha da Terra criada acima e acoplamos nela um `Object3D` pivô.
// Assim, o sistema de coordenadas da Lua passa a ser RELATIVO ao centro da
// Terra: quando a Terra gira ao redor do Sol, o pivô da Lua vai junto!
const terraObjeto = registroAstros.terra.objeto;
const pivoLua = new THREE.Object3D();
// Pequena inclinação do plano orbital lunar para enriquecer a visualização 3D
pivoLua.rotation.z = 0.14;
terraObjeto.add(pivoLua);

const DISTANCIA_LUA = 2.6;
const geometriaLua = new THREE.SphereGeometry(0.32, 24, 24);
const materialLua = new THREE.MeshStandardMaterial({
  map: criarTexturaPlaneta("#cbd5e1", "#64748b", "crateras"),
  roughness: 0.95,
  metalness: 0.02,
});
const luaMesh = new THREE.Mesh(geometriaLua, materialLua);
luaMesh.position.x = DISTANCIA_LUA;
pivoLua.add(luaMesh);

// Linha da órbita da Lua também é filha do pivô da Lua para acompanhá-la
const pontosOrbitaLua = [];
for (let i = 0; i < 64; i++) {
  const angulo = (i / 64) * Math.PI * 2;
  pontosOrbitaLua.push(
    new THREE.Vector3(
      Math.cos(angulo) * DISTANCIA_LUA,
      0,
      Math.sin(angulo) * DISTANCIA_LUA
    )
  );
}
const linhaOrbitaLua = new THREE.LineLoop(
  new THREE.BufferGeometry().setFromPoints(pontosOrbitaLua),
  new THREE.LineBasicMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.35,
  })
);
pivoLua.add(linhaOrbitaLua);

registroAstros.lua = {
  nome: "Lua",
  descricao: "Satélite natural acoplado como filho da Terra via pivô Object3D.",
  objeto: luaMesh,
  distanciaFoco: 4.5,
};

// ============================================================================
// 11. INTERATIVIDADE DA INTERFACE (UI) E FOCO SUAVE DE CÂMERA
// ============================================================================
let velocidadeSimulacao = 1.0;
let simulacaoPausada = false;
let alvoFocoAtual = "geral";
let emTransicaoCamera = false;

const posicaoAlvoMundo = new THREE.Vector3();
const posicaoAlvoAnterior = new THREE.Vector3();
const deslocamentoPlaneta = new THREE.Vector3();
const destinoCamera = new THREE.Vector3();

const sliderVelocidade = document.getElementById("slider-velocidade");
const valorVelocidade = document.getElementById("valor-velocidade");
const btnPausar = document.getElementById("btn-pausar");
const btnRecolher = document.getElementById("btn-recolher");
const painelConteudo = document.getElementById("painel-conteudo");
const infoAstro = document.getElementById("info-astro");
const botoesFoco = document.querySelectorAll(".btn-foco");

sliderVelocidade.addEventListener("input", (evento) => {
  velocidadeSimulacao = parseFloat(evento.target.value);
  valorVelocidade.textContent = `${velocidadeSimulacao.toFixed(1)}x`;
});

btnPausar.addEventListener("click", () => {
  simulacaoPausada = !simulacaoPausada;
  btnPausar.textContent = simulacaoPausada
    ? "Continuar Simulação"
    : "Pausar Simulação";
  btnPausar.classList.toggle("pausado", simulacaoPausada);
});

btnRecolher.addEventListener("click", () => {
  const estaRecolhido = painelConteudo.classList.toggle("recolhido");
  btnRecolher.textContent = estaRecolhido ? "+" : "−";
  btnRecolher.setAttribute("aria-expanded", String(!estaRecolhido));
});

function selecionarAlvoFoco(chaveAlvo) {
  alvoFocoAtual = chaveAlvo;
  emTransicaoCamera = true;

  botoesFoco.forEach((btn) => {
    btn.classList.toggle("ativo", btn.dataset.alvo === chaveAlvo);
  });

  if (chaveAlvo === "geral") {
    infoAstro.innerHTML =
      "<strong>Visão Geral:</strong> Sistema completo em perspectiva.";
    return;
  }

  const astro = registroAstros[chaveAlvo];
  if (!astro) return;

  // Salva a posição global atual do astro para acompanhar seu movimento orbital
  astro.objeto.getWorldPosition(posicaoAlvoAnterior);
  infoAstro.innerHTML = `<strong>${astro.nome}:</strong> ${astro.descricao}`;
}

botoesFoco.forEach((btn) => {
  btn.addEventListener("click", () => {
    selecionarAlvoFoco(btn.dataset.alvo);
  });
});

// ============================================================================
// 12. RESPONSIVIDADE DA JANELA
// ============================================================================
// Atualiza o aspect ratio da câmera e o tamanho do buffer do renderizador
// sempre que a janela do navegador for redimensionada.
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// ============================================================================
// 13. LOOP PRINCIPAL DE ANIMAÇÃO (RENDER LOOP)
// ============================================================================
// Usa `requestAnimationFrame` para sincronizar as atualizações com a taxa de
// atualização do monitor (~60 FPS) e `THREE.Clock` para obter o `deltaTime`
// (tempo decorrido entre quadros), tornando a velocidade independente do hardware.
const relogio = new THREE.Clock();

function animar() {
  requestAnimationFrame(animar);

  // Limita delta máximo para evitar saltos caso a aba fique em segundo plano
  const delta = Math.min(relogio.getDelta(), 0.1);

  if (!simulacaoPausada) {
    const passo = delta * velocidadeSimulacao;

    // Rotação própria do Sol em torno do eixo Y
    solMesh.rotation.y += 0.18 * passo;

    // Atualização da órbita (translação via pivô) e rotação própria de cada planeta
    planetas.forEach((planeta) => {
      planeta.pivoOrbita.rotation.y += planeta.velocidadeOrbita * 0.45 * passo;
      planeta.mesh.rotation.y += planeta.velocidadeRotacao * passo;
    });

    // Órbita e rotação relativa da Lua ao redor da Terra
    pivoLua.rotation.y += 2.2 * passo;
    luaMesh.rotation.y += 1.1 * passo;
  }

  // Atualiza as matrizes globais do grafo de cena antes de consultar posições
  scene.updateMatrixWorld();

  // Lógica de foco e acompanhamento suave da câmera
  if (alvoFocoAtual === "geral") {
    if (emTransicaoCamera) {
      controls.target.lerp(ALVO_INICIAL_CAMERA, 0.08);
      camera.position.lerp(POSICAO_INICIAL_CAMERA, 0.08);

      if (
        camera.position.distanceTo(POSICAO_INICIAL_CAMERA) < 0.25 &&
        controls.target.distanceTo(ALVO_INICIAL_CAMERA) < 0.1
      ) {
        emTransicaoCamera = false;
      }
    }
  } else {
    const astro = registroAstros[alvoFocoAtual];
    if (astro) {
      astro.objeto.getWorldPosition(posicaoAlvoMundo);

      if (emTransicaoCamera) {
        // Interpola o alvo e aproxima a câmera para uma distância ideal do astro
        controls.target.lerp(posicaoAlvoMundo, 0.1);

        const direcao = new THREE.Vector3(0.75, 0.45, 1).normalize();
        destinoCamera
          .copy(posicaoAlvoMundo)
          .addScaledVector(direcao, astro.distanciaFoco);
        camera.position.lerp(destinoCamera, 0.08);

        if (camera.position.distanceTo(destinoCamera) < 0.35) {
          emTransicaoCamera = false;
        }
      } else {
        // Acompanha o deslocamento orbital do astro sem bloquear o OrbitControls
        deslocamentoPlaneta.subVectors(posicaoAlvoMundo, posicaoAlvoAnterior);
        controls.target.add(deslocamentoPlaneta);
        camera.position.add(deslocamentoPlaneta);
      }

      posicaoAlvoAnterior.copy(posicaoAlvoMundo);
    }
  }

  controls.update();
  renderer.render(scene, camera);
}

// Inicia o loop de renderização
animar();
