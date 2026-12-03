# Sistema Solar 3D — Computação Gráfica

Aplicação web interativa de um **Sistema Solar 3D** desenvolvida com **HTML5, CSS3, JavaScript puro e Three.js** (via CDN, sem necessidade de build), criada para trabalho acadêmico da disciplina de Computação Gráfica.

## Conceitos Aplicados

- **Cena (`THREE.Scene`)**: Grafo de cena que organiza objetos, luzes e grupos.
- **Câmera Perspectiva (`THREE.PerspectiveCamera`)**: Projeção perspectiva com campo de visão, proporção de tela e planos de recorte (*near* / *far*).
- **Renderizador (`THREE.WebGLRenderer`)**: Rasterização via WebGL com antialiasing e suporte a telas HiDPI.
- **Geometrias e Materiais**: Esferas (`SphereGeometry`), anéis (`RingGeometry`), material emissivo para o Sol e `MeshStandardMaterial` com resposta à luz para os planetas.
- **Iluminação**: Luz pontual (`PointLight`) no centro do Sol irradiando para os planetas + luz ambiente (`AmbientLight`) sutil.
- **Hierarquia de Objetos (`THREE.Object3D`)**: Pivôs orbitais para os planetas e um pivô `Object3D` filho da Terra para a Lua demonstrar translação e rotação relativa.
- **Órbitas e Campo Estrelado**: Linhas circulares (`LineLoop`) e nuvem de partículas (`Points`).
- **Interatividade**: `OrbitControls` (zoom, rotação e pan) + painel flutuante com controle de velocidade, pausar/continuar e foco suave em cada astro.

## Como Executar

Consulte o guia detalhado em [COMO_RODAR.md](COMO_RODAR.md).
