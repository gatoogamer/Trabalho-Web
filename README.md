# weather drag— Jogo Meteorológico

## 1. Identificação do projeto

**Nome do jogo:** weather drag

**Unidade curricular:**  Programação e Desenvolvimento Web

**Ano letivo:** 2026/2027

**Elementos do grupo:**
- Gabriel Gonçalves Lima
- Gonçalo Barbosa de Vasconcelos

**Link do jogo publicado:** [Inserir link do jogo]

---

## 2. Descrição do jogo

O **weather drag** é um jogo interativo inspirado nos fenómenos meteorológicos. O objetivo é identificar e organizar os diferentes elementos meteorológicos nas respetivas zonas, utilizando movimentos do corpo ou controlos tradicionais no caso o mouse.

O jogo disponibiliza dois modos de funcionamento:
- **Modo Câmara:** utiliza a webcam e modelos de inteligência artificial para detetar as mãos e a cara do jogador.
- **Modo Manual:** permite jogar sem câmara, utilizando o rato para agarrar e arrastar os elementos meteorológicos.

Os elementos apresentados no jogo são selecionados com base em informação meteorológica obtida através de uma API externa.

---

## 3. Como jogar

### Modo Câmara

1. Aceder ao modo Câmara através do menu do jogo.
2. Posicionar-se em frente à câmara, garantindo que as mãos e a cara estão visíveis.
3. Utilizar o dedo indicador para agarrar os elementos meteorológicos que aparecem no ecrã.
4. usar a cara para movimentar a caixa correspondente ao elemento agitação maritima.
5. Arrastar cada elemento para a zona correspondente.
6. Tentar obter a maior pontuação possível antes de o tempo terminar.

A deteção das mãos é realizada através do modelo Handpose e a deteção da cara através do BlazeFace, utilizando TensorFlow.js.

### Modo Manual (sem câmara)

1. Aceder ao modo Manual através do menu do jogo.
2. Carregar no botão para iniciar o jogo.
3. Utilizar o rato para clicar num elemento meteorológico e arrastá-lo.
4. Largar o elemento na zona correspondente.
5. Tentar obter a maior pontuação possível antes de o tempo terminar.

Este modo permite jogar sem necessidade de utilizar uma webcam.

---

## 4. API utilizada

O projeto utiliza a **API do IPMA (Instituto Português do Mar e da Atmosfera)** para obter informação meteorológica.

A API fornece avisos meteorológicos que são utilizados para selecionar os fenómenos apresentados no jogo.

### Dados e utilização no jogo

Os fenómenos meteorológicos obtidos através da API determinam os elementos que aparecem durante a partida.

| Fenómeno meteorológico | Elemento apresentado |
|---|---|
| Chuva | 🌧️ |
| Neve | ❄️ |
| Vento | 🌬️ |
| Trovoada | ⛈️ |
| Nevoeiro | 🌫️ |
| Calor | ☀️ |
| Agitação marítima | 🌊 |

Os elementos são apresentados no ecrã e devem ser arrastados para a zona com o símbolo correspondente.

### Tratamento dos dados

O jogo utiliza geração procedimental para criar e movimentar os elementos meteorológicos durante as partidas.

Depois de obter os fenómenos meteorológicos através da API do IPMA, o jogo transforma os dados recebidos em elementos visuais que aparecem no ecrã.

Cada elemento é criado com características próprias, nomeadamente:
- Posição inicial no ecrã.
- Velocidade de movimento.
- Tamanho.
- Movimento lateral e oscilação.

Os elementos movimentam-se continuamente pelo ecrã.

Quando não existem dados disponíveis na API, são utilizados elementos de demonstração guardados localmente.

---

## 5. Tecnologias utilizadas

- **React:** desenvolvimento da interface e dos componentes do jogo.
- **JavaScript:** implementação da lógica e das interações.
- **HTML e CSS:** estrutura e apresentação visual.
- **TensorFlow.js:** execução dos modelos de inteligência artificial no navegador.
- **Handpose:** deteção e localização das mãos.
- **BlazeFace:** deteção de caras.
- **React Webcam:** acesso à câmara do dispositivo.
- **API do IPMA:** obtenção de informação meteorológica.
- **LocalStorage:** armazenamento local de informação, incluindo a pontuação e o modo de jogo.

---

## 6. Estrutura do projeto

A estrutura principal do projeto inclui:

- `App.jsx` — lógica principal do modo Câmara.
- `JogoManual.jsx` — lógica do modo Manual.
- `Home.jsx` — Página inicial e menu principal do jogo.
- `Ranking.jsx` — Página de classificação e apresentação das pontuações.
- `Timer.jsx` — Componente responsável pela gestão do temporizador.
- `weather.js` — comunicação com a API e gestão dos elementos meteorológicos.
- `musica.js` — gestão da música de fundo.
- `App.css` — estilos do modo Câmara.
- `JogoManual.css` — estilos do modo Manual.
- `Ranking.css` — Estilos da página de ranking..
- `utilities.js` — funções auxiliares, incluindo o desenho da mão.

---

## 7. Pontuação e duração

Cada partida tem uma duração limitada.

O jogador ganha pontos ao colocar corretamente os elementos meteorológicos nas zonas correspondentes.

O jogo utiliza o **LocalStorage** do navegador para guardar informação localmente.

No final de cada partida, a pontuação e o modo de jogo são guardados no armazenamento local do dispositivo.

Esta solução permite conservar informação entre sessões, sem necessidade de utilizar uma base de dados externa ou criar uma conta de utilizador.

Os dados ficam guardados no navegador e no dispositivo onde o jogo é utilizado.
---

## 8. Música

O jogo inclui música de fundo durante a partida, contribuindo para a experiência de jogo.

A reprodução da música é gerida através do ficheiro `musica.js`.

---

## 9. Como executar o projeto localmente

### Pré-requisitos

- Node.js instalado.
- npm instalado.
- Navegador atualizado.
- Webcam para utilizar o modo Câmara.

## 10. Créditos de imagens e sons
### Recursos visuais
- Os símbolos dos fenómenos meteorológicos são representados através de emojis.

### Música e áudio
- A musica de fundo usada é licenciada para uso livre

## 11. Utilização de Inteligência Artificial

- Esclarecimento de dúvidas relacionadas com React e JavaScript.
- Apoio na identificação e resolução de erros no código.
- Sugestões de melhoria e organização de código.
- Apoio na elaboração da documentação do projeto.

