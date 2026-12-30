
import ELEMENTOS_RESERVA from './dados/weather.json';

// Indica a origem dos dados meteorológicos.
export let fonteDados = 'a carregar';

// Identifica o emoji correspondente a cada fenómeno meteorológico.
function obterEmoji(fenomeno = '') {
  const texto = fenomeno.toLowerCase();

  if (texto.includes('agitação marítima') || texto.includes('mar')) return '🌊';
  if (texto.includes('nevoeiro')) return '🌫️';
  if (texto.includes('temperatura máxima') || texto.includes('calor')) return '☀️';
  if (texto.includes('temperatura mínima') || texto.includes('frio') || texto.includes('neve')) return '❄️';
  if (texto.includes('precipitação') || texto.includes('chuva')) return '🌧️';
  if (texto.includes('vento')) return '🌬️';
  if (texto.includes('trovoada')) return '⛈️';

  return null;
}

export async function carregarWeather() {
  try {
    const resposta = await fetch(
      'https://api.ipma.pt/open-data/forecast/warnings/warnings_www.json'
    );

    if (!resposta.ok) {
      throw new Error('Erro ao consultar o IPMA');
    }

    const avisos = await resposta.json();
    const agora = Date.now();

    const elementos = avisos
      .filter((aviso) => {
        const inicio = new Date(aviso.startTime).getTime();
        const fim = new Date(aviso.endTime).getTime();

        return (
          Number.isFinite(inicio) &&
          Number.isFinite(fim) &&
          agora >= inicio &&
          agora <= fim &&
          aviso.awarenessLevelID === 'green'
        );
      })
      .map((aviso) => ({
        nome: aviso.awarenessTypeName,
        emoji: obterEmoji(aviso.awarenessTypeName)
      }))
      .filter((elemento) => elemento.emoji !== null);

    // Se a API devolver fenómenos válidos, utiliza-os.
    if (elementos.length > 0) {
      fonteDados = 'API IPMA';
      return elementos;
    }

    // Se a API não devolver fenómenos válidos, utiliza os dados de reserva.
    fonteDados = 'JSON de reserva';
    return ELEMENTOS_RESERVA;

  } catch (erro) {
    console.error('Erro a carregar weather:', erro);

    // Se ocorrer um erro na API, utiliza os dados de reserva.
    fonteDados = 'JSON de reserva';
    return ELEMENTOS_RESERVA;
  }
}

// Gera números aleatórios dentro de um intervalo.
function aleatorio(min, max) {
  return Math.random() * (max - min) + min;
}

export function criarWeather(elementos) {

  // Cria entre 5 e 15 elementos no jogo.
  const quantidade = Math.floor(aleatorio(5, 16));

  return Array.from({ length: quantidade }, () => {
    // Escolhe aleatoriamente um fenómeno meteorológico.
    const elemento = elementos[
      Math.floor(Math.random() * elementos.length)
    ];

    return {
      ...elemento,

      // Posição aleatória.
      x: aleatorio(123, 500),
      y: -Math.random() * 150,

      // Velocidade diferente para cada elemento.
      velocidade: aleatorio(1, 5),

      // Tamanhos diferentes.
      tamanho: aleatorio(20, 55),

      // Movimento lateral aleatório.
      movimentoLateral: aleatorio(-2, 2),

      // Oscilação.
      oscilacao: aleatorio(0, Math.PI * 2),
      intensidade: aleatorio(0.5, 2),

      // Cada elemento tem uma trajetória diferente.
      tipoMovimento: Math.floor(aleatorio(0, 3)),

      // Começa sem estar agarrado
      agarrado: false
    };
  });

}

export function adicionarWeather(elementos, comprar) {

  // Escolhe aleatoriamente um fenómeno meteorológico.
  const elemento = elementos[
    Math.floor(Math.random() * elementos.length)
  ];

  return {
    ...elemento,

    // Posição aleatória.
    x: aleatorio(123, 500),
    y: -Math.random() * 150,

    // Velocidade diferente para cada elemento.
    velocidade: aleatorio(1, 5),

    // Tamanhos diferentes.
    tamanho: aleatorio(20, 55),

    // Movimento lateral aleatório.
    movimentoLateral: aleatorio(-2, 2),

    // Oscilação.
    oscilacao: aleatorio(0, Math.PI * 2),
    intensidade: aleatorio(0.5, 2),

    // Cada elemento tem uma trajetória diferente.
    tipoMovimento: Math.floor(aleatorio(0, 3)),

    // Começa sem estar agarrado
    agarrado: false
  };

}

export function desenharWeather(ctx, elementos, largura, altura) {

  elementos.forEach((elemento) => {
    if (!elemento.agarrado) {
      elemento.y += elemento.velocidade;
    }

    // Diferentes tipos de movimento.
    if (elemento.tipoMovimento === 0) {
      // Cai a direito.
      elemento.x += elemento.movimentoLateral;

    } else if (elemento.tipoMovimento === 1) {
      // Cai com movimento ondulado.
      elemento.oscilacao += 0.05;
      elemento.x += Math.sin(elemento.oscilacao) * elemento.intensidade;

    } else {
      // Cai na diagonal.
      elemento.x += elemento.movimentoLateral * 1.5;
    }

    // Desenha o elemento.
    ctx.save();

    ctx.font = `${elemento.tamanho}px Arial`;
    ctx.textAlign = 'center';

    // Efeito luminoso quando o elemento está agarrado.
    if (elemento.agarrado) {
      ctx.shadowColor = '#2475e8';
      ctx.shadowBlur = 25;

      ctx.translate(elemento.x, elemento.y);
      ctx.scale(1.25, 1.25);
      ctx.fillText(elemento.emoji, 0, 0);
    } else {
      ctx.fillText(elemento.emoji, elemento.x, elemento.y);
    }

    ctx.restore();

    // Se sair do ecrã, volta a aparecer numa posição aleatória.
    /*if (
      elemento.y > altura + 50 ||
      elemento.x < -50 ||
      elemento.x > largura + 50
    ) {
      const novosElementos = elementos;

      elemento.y = aleatorio(-250, -30);
      elemento.x = aleatorio(20, largura - 20);
      elemento.velocidade = aleatorio(1, 5);
      elemento.tamanho = aleatorio(20, 55);
      elemento.movimentoLateral = aleatorio(-2, 2);
      elemento.oscilacao = aleatorio(0, Math.PI * 2);
      elemento.intensidade = aleatorio(0.5, 1);
      elemento.tipoMovimento = Math.floor(aleatorio(0, 3));

      // Também pode mudar o fenómeno meteorológico.
      const novo = novosElementos[
        Math.floor(Math.random() * novosElementos.length)
      ];

      elemento.nome = novo.nome;
      elemento.emoji = novo.emoji;
    }*/

    if (elemento.y > altura + elemento.tamanho) {
      elemento.y = -Math.random() * 150;
    }

    if (elemento.x >= largura || (elemento.x + elemento.tamanho) <= 0) {
      elemento.movimentoLateral = -elemento.movimentoLateral;
    }

  });
}
