
import React, { useRef, useEffect, useState } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as handpose from '@tensorflow-models/handpose';
import * as blazeface from '@tensorflow-models/blazeface';
import Webcam from 'react-webcam';

//import { useNavigate } from "react-router";

import './App.css';
import { drawHand } from './utilities';
import { iniciarMusica, pararMusica } from './musica';

import {
  carregarWeather,
  criarWeather,
  desenharWeather
} from './weather';

function App() {

  const webcamRef = useRef(null);// Referências para a webcam e o canvas
  const canvasRef = useRef(null);// Referência para o canvas onde será desenhado o jogo
  const weatherRef = useRef([]);// Referência dos elementos meteorológicos

  // Referência para as partículas
  const particulasRef = useRef([]);

  const [score, setScore] = useState(0);//pontuação
  const [segundos, setSegundos] = useState(60);//timer
  const [timer_ativo, setTimerAtivo] = useState(false);
  const [carregado, setCarregado] = useState(false);// verifica se carrego
  const [quadrados, setQuadrados] = useState(false);
  const [mao, setMao] = useState(false);


// Criar partículas quando o jogador acerta
const criarParticulas = (x, y) => {
  const novas = Array.from({ length: 12 }, (_, i) => ({
    id: Date.now() + i,
    x,
    y,
    angulo: (Math.PI * 2 * i) / 12,
    vida: 30
  }));

  particulasRef.current.push(...novas);
};

// Desenhar as partículas no canvas
const desenharParticulas = (ctx) => {
  particulasRef.current = particulasRef.current.filter(
    p => p.vida > 0
  );

  particulasRef.current.forEach(p => {
    const progresso = (30 - p.vida) / 30;

    const distancia = progresso * 55;

    const x = p.x + Math.cos(p.angulo) * distancia;
    const y = p.y + Math.sin(p.angulo) * distancia;

    ctx.save();

    ctx.globalAlpha = p.vida / 30;
    ctx.font = '20px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillText('✨', x, y);

    ctx.restore();

    p.vida--;
  });
};
  // Carregar os modelos de inteligência artificial
  useEffect(() => {
    let intervalId;
    let isMounted = true;
    let isDetecting = false;

    let cancelado = false;

    async function iniciarWeather() {
      const elementos = await carregarWeather();

      if (!(elementos.length >= 0)) {
        document.getElementById('erro_api_msg').style.display = 'flex';
      }

      if (!cancelado) {
        console.log('Weather carregado:', elementos);
        weatherRef.current = criarWeather(elementos);
        //console.log('ele ', weatherRef.current)
      }

      setCarregado(true);
      setTimerAtivo(true);
      iniciarMusica();

    }

    const runModels = async () => {
      try {
        await tf.ready();

        const [handNet, faceNet] = await Promise.all([
          handpose.load(),
          blazeface.load(),
        ]);

        if (!isMounted) return;

        console.log('Handpose and BlazeFace models loaded.');

        intervalId = setInterval(async () => {
          if (!isMounted || isDetecting) return;

          isDetecting = true;

          try {
            await detect(handNet, faceNet);
          } catch (erro) {
            console.error('Erro na deteção:', erro);
          } finally {
            isDetecting = false;
          }
        }, 120);

      } catch (erro) {
        console.error('Erro ao carregar modelos:', erro);
      }
    };

    runModels();
    iniciarWeather();

    return () => {
      cancelado = true;
      isMounted = false;

      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, []);

  useEffect(() => {
    if (!timer_ativo) return;

    const intervalo = setInterval(() => {
      setSegundos(s => {
        if (s <= 1) {
          setTimerAtivo(false);
          pararMusica();
          return 0;
        }

        return s - 1;
      });
    }, 1000);

    if (segundos == 0) {
      clearInterval(intervalo);
      setTimerAtivo(false);
      document.getElementById('reiniciar').style.display = 'block';
      localStorage.setItem("Score", score);
      localStorage.setItem("Modo", "Camara");

    }

    return () => clearInterval(intervalo);
  }, [timer_ativo]);

  // Reiniciar o temporizador
  const reiniciar = () => {
    setScore(0);
    setSegundos(60);
    particulasRef.current = [];
    setTimerAtivo(true);
    iniciarMusica();
    setTimerAtivo(true);
  };


  const sqrs_arr = [
    // Lado esquerdo
    { color: 'red', x: 23, y: 80, emoji: '🌧️', textX: 58, textY: 130 },
    { color: 'pink', x: 23, y: 190, emoji: '❄️', textX: 58, textY: 240 },
    { color: 'purple', x: 23, y: 300, emoji: '🌬️', textX: 58, textY: 350 },

    // Lado direito
    { color: 'blue', x: 500, y: 80, emoji: '⛈️', textX: 535, textY: 130 },
    { color: 'green', x: 500, y: 190, emoji: '🌫️', textX: 535, textY: 240 },
    { color: 'black', x: 500, y: 300, emoji: '☀️', textX: 535, textY: 350 },

    // Retângulo extra em baixo
    { color: 'orange', x: 170, y: 350, /*width: 300, height: 100,*/ emoji: '🌊', textX: 205, textY: 400 },
  ];

  // Desenhar os quadrados coloridos
  const drawZones = (ctx) => {
    ctx.save();
    ctx.lineWidth = 4;
    ctx.font = '30px Arial';

    sqrs_arr.forEach(({ color, x, y, width, height, emoji, textX, textY }) => {
      ctx.strokeStyle = color;
      ctx.strokeRect(x, y, 100, 100);
      ctx.fillText(emoji, textX, textY);
    });

    ctx.restore();
    setQuadrados(true);
  };

  // Desenhar as caras detetadas
  const drawFaces = (predictions, ctx) => {
    if (!predictions || predictions.length === 0) return;

    ctx.save();

    predictions.forEach((pred) => {
      const [x, y] = pred.topLeft;
      const [x2, y2] = pred.bottomRight;

      const width = x2 - x;
      const height = y2 - y;

      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, width, height);

      ctx.fillStyle = '#00e5ff';
      ctx.font = '14px sans-serif';
      ctx.fillText('Face', x, Math.max(16, y - 6));
    });

    ctx.restore();
    setMao(true);
  };

  /*const navigate = useNavigate();

  if (segundos == 60) {
    navigate("/"); // go to Home
  }*/

  let m_points = [];

  // Deteção da mão, cara e desenho do jogo
  const detect = async (handNet, faceNet) => {
    const video = webcamRef.current?.video;
    const canvas = canvasRef.current;

    if (!video || !canvas || video.readyState !== 4) return;

    const videoWidth = video.videoWidth;
    const videoHeight = video.videoHeight;

    if (canvas.width !== videoWidth) {
      canvas.width = videoWidth;
    }

    if (canvas.height !== videoHeight) {
      canvas.height = videoHeight;
    }

    const [hand, faces] = await Promise.all([
      handNet.estimateHands(video),
      faceNet.estimateFaces(video, false),
    ]);

    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, videoWidth, videoHeight);

    // Espelhar o desenho para acompanhar a webcam
    ctx.save();
    ctx.translate(videoWidth, 0);
    ctx.scale(-1, 1);

    // Desenhar as casas
    drawZones(ctx);

    // Desenhar as caras
    drawFaces(faces, ctx);

    // Desenhar as mãos
    m_points = drawHand(hand, ctx);
    console.log(m_points);

    // Desenhar os elementos meteorológicos a cair
    desenharWeather(
      ctx,
      weatherRef.current,
      videoWidth,
      videoHeight
    );

    if (m_points.length > 0) {
      const ponto = m_points[8]; // 
      //console.log("wrist X:" + m_points[0].x); 

      if (ponto) {
        weatherRef.current.forEach((element) => {
          const size = element.tamanho;

          const sobre =
            element.x < ponto.x && ponto.x < element.x + size &&
            element.y < ponto.y && ponto.y < element.y + size;

          if (sobre) {
            element.agarrado = true;
          }

          // quando iguala segue a mão
          if (element.agarrado) {
            element.x = ponto.x - size / 2;
            element.y = ponto.y - size / 2;

            const sqr_wet = sqrs_arr.find(s => s.emoji === element.emoji);

            if (
              sqr_wet &&
              element.x >= sqr_wet.x && element.x <= sqr_wet.x + 100 &&
              element.y >= sqr_wet.y && element.y <= sqr_wet.y + 100
            ) {
              setScore(p => p + 10);

              // Criar partículas no centro da caixa quando acerta
              criarParticulas(
                sqr_wet.x + 50,
                sqr_wet.y + 50
              );

              element.agarrado = false;
              element.y = videoHeight + element.tamanho;
            }
          }
        });
      }


      /*if (24 < (m_points[0].x) && (m_points[0].x) < 123) {
        if ((80 < (m_points[0].y) && (m_points[0].y) < 180) ||
          (190 < (m_points[0].y) && (m_points[0].y) < 290) ||
          (300 < (m_points[0].y) && (m_points[0].y) < 400)) {
          setScore((p) => p + 10);
        }
      }
      else
        if (500 < (m_points[0].x) && (m_points[0].x) < 599) {
          if ((80 < (m_points[0].y) && (m_points[0].y) < 180) ||
            (190 < (m_points[0].y) && (m_points[0].y) < 290) ||
            (300 < (m_points[0].y) && (m_points[0].y) < 400)) {
            setScore((p) => p + 10);
          }
        }*/
    }

    // Desenhar as partículas
    desenharParticulas(ctx);

    ctx.restore();

    if (!quadrados || !mao) {
      console.log('Quadrados desenhados:', quadrados);
      console.log('Mão desenhada:', mao);
      setTimerAtivo(!timer_ativo);
      document.getElementById('dots-container').style.display = 'none';
    }
  };

  return (
    <div className="App">
      <header className="App-header">

        <h2 id="erro_api_msg"
          className='erro_api_msg'>
          Sem conexão à API
        </h2>

        <section id="dots-container" className="dots-container">
          <div className="dot"></div>
          <div className="dot"></div>
          <div className="dot"></div>
          <div className="dot"></div>
          <div className="dot"></div>
        </section>

        <Webcam
          mirrored={true}
          ref={webcamRef}
          videoConstraints={{
            width: 640,
            height: 480,
            facingMode: 'user'
          }}
          style={{
            position: 'absolute',
            marginLeft: 'auto',
            marginRight: 'auto',
            left: 0,
            right: 0,
            textAlign: 'center',
            zIndex: 10,
            width: 640,
            height: 480,
          }}
        />

        <canvas
          ref={canvasRef}
          style={{
            position: 'absolute',
            marginLeft: 'auto',
            marginRight: 'auto',
            left: 0,
            right: 0,
            textAlign: 'center',
            zIndex: 10,
            width: 640,
            height: 480,
          }}
        />

        <div
          style={{
            position: 'absolute',
            marginTop: 550,
            marginLeft: 20,
            zIndex: 10
          }}
        >
          <h2>
            {segundos} segundos restantes
          </h2>
          <h2>
            Pontuação: {score} pontos
          </h2>
          <button className='reiniciar'
            id='reiniciar'
            onClick={reiniciar}>
            Reiniciar
          </button>
        </div>

      </header>
    </div >
  );
}

export default App;
