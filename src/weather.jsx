
const ELEMENTOS_DEMO = [
  { nome: 'Chuva', emoji: '🌧️' },
  { nome: 'Neve', emoji: '❄️' },
  { nome: 'Vento', emoji: '🌬️' },
  { nome: 'Trovoada', emoji: '⛈️' },
  { nome: 'Nevoeiro', emoji: '🌫️' },
  { nome: 'Calor', emoji: '☀️' },
  { nome: 'Agitação marítima', emoji: '🌊' }
];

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
          aviso.awarenessLevelID !== 'green'
        );
      })
      .map((aviso) => ({
        nome: aviso.awarenessTypeName,
        emoji: obterEmoji(aviso.awarenessTypeName)
      }))
      .filter((elemento) => elemento.emoji !== null);

    return elementos.length > 0 ? elementos : ELEMENTOS_DEMO;
  } catch (erro) {
    console.error('Erro a carregar weather:', erro);
    return ELEMENTOS_DEMO;
  }
}

export function criarWeather(elementos) {
  return elementos.map((elemento) => ({
    ...elemento,
    x: Math.random() * 580 + 30,
    y: -Math.random() * 1500,
    velocidade: 1.5 + Math.random() * 2,
    tamanho: 30 + Math.random() * 15
  }));
}

export function desenharWeather(ctx, elementos, largura, altura) {
  elementos.forEach((elemento) => {
    elemento.y += elemento.velocidade;

    ctx.save();
    ctx.font = `${elemento.tamanho}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText(elemento.emoji, elemento.x, elemento.y);
    ctx.restore();

    // Quando chega ao fundo, volta ao início.
    if (elemento.y > altura + 40) {
      elemento.y = -40;
      elemento.x = Math.random() * (largura - 60) + 30;
    }
  });
}
