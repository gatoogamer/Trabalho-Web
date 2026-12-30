
import React, { useEffect, useRef, useState } from 'react';
import { carregarWeather, criarWeather, fonteDados } from './weather';
import { iniciarMusica, pararMusica } from './musica';
import './JogoManual.css';


const ZONAS = [
  { nome: 'Chuva', emoji: '🌧️', x: 23, y: 80, cor: 'red' },
  { nome: 'Neve', emoji: '❄️', x: 23, y: 190, cor: 'pink' },
  { nome: 'Vento', emoji: '🌬️', x: 23, y: 300, cor: 'purple' },
  { nome: 'Trovoada', emoji: '⛈️', x: 500, y: 80, cor: 'blue' },
  { nome: 'Nevoeiro', emoji: '🌫️', x: 500, y: 190, cor: 'green' },
  { nome: 'Calor', emoji: '☀️', x: 500, y: 300, cor: 'black' },
  {
    nome: 'Agitação marítima', emoji: '🌊', x: 170, y: 350, cor: 'orange'
    // ,largura: 300,
    // altura: 100
  }
];

function JogoManual() {
  const boardRef = useRef(null);
  const nextId = useRef(0);
  const elementosRef = useRef([]);
  const arrastadoRef = useRef(null);
  const dadosWeatherRef = useRef([]);

  const [elementos, setElementos] = useState([]);
  const [pontuacao, setPontuacao] = useState(0);
  const [segundos, setSegundos] = useState(60);
  const [ativo, setAtivo] = useState(false);
  const [carregado, setCarregado] = useState(false);
  const [particulas, setParticulas] = useState([]);
  const [avisoFonte, setAvisoFonte] = useState('a carregar');


  function criarParticulas(x, y) {
    const novasParticulas = Array.from({ length: 12 }, (_, i) => ({
      id: Date.now() + i,
      x: x + 50,
      y: y + 50,
      angulo: (Math.PI * 2 * i) / 12
    }));

    setParticulas(novasParticulas);

    setTimeout(() => {
      setParticulas([]);
    }, 600);
  }
  // Atualizar elementos
  function atualizarElementos(novos) {
    elementosRef.current = novos;
    setElementos(novos);
  }

  // Criar as peças meteorológicas
  function criarPecas() {
    const novos = criarWeather(dadosWeatherRef.current);

    // Acrescentar um identificador único a cada peça
    const pecas = novos.map(elemento => ({
      ...elemento,
      id: nextId.current++
    }));

    atualizarElementos(pecas);
  }

  // Carregar fenómenos meteorológicos
  useEffect(() => {
    let cancelado = false;

async function iniciar() {
  const dados = await carregarWeather();

  if (cancelado) return;

  dadosWeatherRef.current = dados;

  criarPecas();

  setAvisoFonte(fonteDados);

  setCarregado(true);
}

    iniciar();

    return () => {
      cancelado = true;
    };
  }, []);

  // Movimento automático das peças
  useEffect(() => {
    if (!ativo) return;

    const intervalo = setInterval(() => {
      const novos = elementosRef.current.map(elemento => {
        // Não movimentar a peça que está a ser arrastada
        if (arrastadoRef.current?.id === elemento.id) {
          return elemento;
        }

        let x = elemento.x;
        let y = elemento.y;
        let oscilacao = elemento.oscilacao;

        y += elemento.velocidade;

        // Movimento a direito
        if (elemento.tipoMovimento === 0) {
          x += elemento.movimentoLateral;

          // Movimento ondulado
        } else if (elemento.tipoMovimento === 1) {
          oscilacao += 0.05;
          x += Math.sin(oscilacao) * elemento.intensidade;

          // Movimento diagonal
        } else {
          x += elemento.movimentoLateral * 1.5;
        }

        // Inverter direção nas extremidades
        if (x < 135 || x > 505) {
          elemento.movimentoLateral *= -1;
        }

        // Reaparecer no topo
        if (y > 500) {
          y = -Math.random() * 150;
          x = 180 + Math.random() * 280;
        }

        return {
          ...elemento,
          x,
          y,
          oscilacao
        };
      });

      atualizarElementos(novos);
    }, 30);

    return () => clearInterval(intervalo);
  }, [ativo]);


  // Temporizador
  useEffect(() => {
    if (!ativo) return;

    const intervalo = setInterval(() => {
      setSegundos(s => {
        if (s <= 1) {
          setAtivo(false);
          pararMusica();
          arrastadoRef.current = null;

          // Guardar a pontuação final
          localStorage.setItem("Score", pontuacao);
          localStorage.setItem("Modo", "Manual");

          return 0;
        }

        return s - 1;
      });
    }, 1000);

    return () => clearInterval(intervalo);
  }, [ativo, pontuacao]);


  // Iniciar ou reiniciar o jogo
  function reiniciar() {
    criarPecas();

    arrastadoRef.current = null;
    setPontuacao(0);
    setSegundos(60);
    setAtivo(true);
    iniciarMusica();
  }

  // Verificar se a peça foi colocada na zona correta
  function verificarZona(elemento) {
    for (const zona of ZONAS) {
      const largura = zona.largura || 100;
      const altura = zona.altura || 100;

      if (
        elemento.x >= zona.x &&
        elemento.x <= zona.x + largura &&
        elemento.y >= zona.y &&
        elemento.y <= zona.y + altura
      ) {
        if (elemento.emoji === zona.emoji) {
          setPontuacao(p => p + 10);
          criarParticulas(zona.x, zona.y);

          atualizarElementos([
            ...elementosRef.current.filter(
              e => e.id !== elemento.id
            ),
            ...criarWeather(dadosWeatherRef.current).slice(0, 1).map(
              novaPeca => ({
                ...novaPeca,
                id: nextId.current++
              })
            )
          ]);
        }
        else if (elemento.emoji !== zona.emoji) {
          setPontuacao(p => p - 10);

          atualizarElementos([
            ...elementosRef.current.filter(
              e => e.id !== elemento.id
            ),
            ...criarWeather(dadosWeatherRef.current).slice(0, 1).map(
              novaPeca => ({
                ...novaPeca,
                id: nextId.current++
              })
            )
          ]);

        }

        return;
      }
    }
  }

  // Agarrar peça
  function agarrar(event, elemento) {
    if (!ativo || arrastadoRef.current) return;

    event.preventDefault();

    const rect = boardRef.current.getBoundingClientRect();

    const escalaX = 640 / rect.width;
    const escalaY = 480 / rect.height;

    arrastadoRef.current = {
      id: elemento.id,
      offsetX:
        (event.clientX - rect.left) * escalaX - elemento.x,
      offsetY:
        (event.clientY - rect.top) * escalaY - elemento.y
    };

    event.currentTarget.setPointerCapture(event.pointerId);

    atualizarElementos([...elementosRef.current]);
  }

  // Mover peça
  function mover(event) {
    if (!arrastadoRef.current) return;

    const rect = boardRef.current.getBoundingClientRect();

    const escalaX = 640 / rect.width;
    const escalaY = 480 / rect.height;

    const x =
      (event.clientX - rect.left) * escalaX -
      arrastadoRef.current.offsetX;

    const y =
      (event.clientY - rect.top) * escalaY -
      arrastadoRef.current.offsetY;

    atualizarElementos(
      elementosRef.current.map(elemento =>
        elemento.id === arrastadoRef.current.id
          ? { ...elemento, x, y }
          : elemento
      )
    );
  }

  // Largar peça
  function largar() {
    if (!arrastadoRef.current) return;

    const id = arrastadoRef.current.id;

    const elemento = elementosRef.current.find(
      e => e.id === id
    );

    if (elemento) {
      verificarZona(elemento);
    }

    arrastadoRef.current = null;
    atualizarElementos([...elementosRef.current]);
  }

  useEffect(() => {
      return () => {
        pararMusica(); // runs when you leave this page
      };
    }, []);

  return (
    <div className="manual-page">

      <header className="manual-header">
        <h2>🌦️ Jogo Meteorológico</h2>
      </header>

      <div className="manual-info">
        <h2>{segundos} segundos restantes</h2>
        <h2>Pontuação: {pontuacao} pontos</h2>
      </div>

      {!ativo && (
        <div className="manual-controls">
          <button onClick={reiniciar} disabled={!carregado}>
            {carregado
              ? segundos === 0
                ? 'Jogar novamente'
                : 'Começar jogo'
              : 'A carregar...'}
          </button>
        </div>
      )}

      {segundos === 0 && (
        <div className="fim-jogo">
          <h2>Fim do jogo!</h2>
          <p>Pontuação final: {pontuacao} pontos</p>
        </div>
      )}

      <div className="manual-board" ref={boardRef}>
        {/* Efeito de partículas ao acertar */}
        {particulas.map(p => (
          <span
            key={p.id}
            className="particula"
            style={{
              left: p.x,
              top: p.y,
              '--x': `${Math.cos(p.angulo) * 55}px`,
              '--y': `${Math.sin(p.angulo) * 55}px`
            }}
          >
            ✨
          </span>
        ))}

        {/* Zonas meteorológicas */}
        {ZONAS.map(zona => (
          <div
            key={zona.nome}
            className="zona-manual"
            style={{
              left: zona.x,
              top: zona.y,
              width: zona.largura || 100,
              height: zona.altura || 100,
              borderColor: zona.cor
            }}
          >
            {zona.emoji}
          </div>
        ))}

        {/* Peças meteorológicas */}
        {elementos.map(elemento => (
          <div
            key={elemento.id}
            className={`peca-manual ${arrastadoRef.current?.id === elemento.id
                ? 'agarrada'
                : ''
              }`}
            style={{
              left: elemento.x,
              top: elemento.y,
              fontSize: elemento.tamanho,
              zIndex:
                arrastadoRef.current?.id === elemento.id
                  ? 20
                  : 5
            }}
            onPointerDown={event => agarrar(event, elemento)}
            onPointerMove={mover}
            onPointerUp={largar}
            onPointerCancel={largar}
          >
            {elemento.emoji}
          </div>
        ))}

      </div>

      <p className="manual-instrucoes">
        Segura uma peça com o rato, arrasta-a para a zona correta
        e larga-a!
      </p>

      <button
        className="manual-voltar"
        onClick={() => window.history.back()}
      >
        Voltar
      </button>
      <div className={`aviso-fonte ${avisoFonte === 'API IPMA' ? 'fonte-api' : 'fonte-json'}`}>
  {avisoFonte === 'a carregar'
    ? '⏳ A carregar dados...'
    : avisoFonte === 'API IPMA'
      ? '🌐 API IPMA'
      : '⚠️ JSON de reserva'}
</div>

    </div>
  );
}

export default JogoManual;
