import React, { useRef, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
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
  adicionarWeather,
  desenharWeather,
  fonteDados
} from './weather';

function App() {
  const navigate = useNavigate();

  const webcamRef = useRef(null);// Referências para a webcam e o canvas
  const canvasRef = useRef(null);// Referência para o canvas onde será desenhado o jogo
  const elementosRef = useRef(null);//Referencia ao array de metereologia
  const weatherRef = useRef([]);// Referência dos elementos meteorológicos
  const particulasRef = useRef([]);// Referência para as partículas


  const [score, setScore] = useState(0);//pontuação
  const [segundos, setSegundos] = useState(60);//timer
  const [timer_ativo, setTimerAtivo] = useState(false);
  const [carregado, setCarregado] = useState(false);// verifica se carrego
  const [quadrados, setQuadrados] = useState(false);
  const [musicando, setMusica] = useState(false);
  const [mao, setMao] = useState(false);
  const [avisoFonte, setAvisoFonte] = useState('a carregar');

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
    //{ color: 'orange', x: 170, y: 350, /*width: 300, height: 100,*/ emoji: '🌊', textX: 205, textY: 400 },
  ];

  let m_points = [];
  let face_sqr = [];
  let mar = [];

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
      elementosRef.current = await carregarWeather();

      if (!cancelado) {
        console.log('Weather carregado:', elementosRef.current);

        weatherRef.current = criarWeather(elementosRef.current);

        // Atualiza o aviso com a origem dos dados.
        setAvisoFonte(fonteDados);
      }

      setCarregado(true);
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

  // countdown
  useEffect(() => {
    if (!timer_ativo) return;

    if (!musicando) {
      iniciarMusica();
      setMusica(true);
    }

    const intervalo = setInterval(() => {
      setSegundos(s => Math.max(s - 1, 0));
    }, 1000);

    return () => clearInterval(intervalo);
  }, [timer_ativo]);

  // end of game
  useEffect(() => {
    if (segundos !== 0) return;

    setTimerAtivo(false);
    setMusica(false);
    pararMusica();
    weatherRef.current = [];
    document.getElementById('reiniciar').style.display = 'inline-block';
    document.getElementById('guardar').style.display = 'inline-block';
    localStorage.setItem("Score", score);
    localStorage.setItem("Modo", "Camara");
  }, [segundos]);

  // Reiniciar o temporizador
  const reiniciar = () => {
    setScore(0);
    setSegundos(60);
    weatherRef.current = criarWeather(elementosRef.current);
    particulasRef.current = [];
    setTimerAtivo(true);
    iniciarMusica();
    document.getElementById('reiniciar').style.display = 'none';
    document.getElementById('guardar').style.display = 'none';
  };

  // Guardar score
  const guardar = () => {
    navigate('/ranking');
  };

  // Desenhar os quadrados coloridos
  const drawZones = (ctx, lista) => {
    ctx.save();
    ctx.lineWidth = 4;
    ctx.font = '30px Arial';

    lista.forEach(({ color, x, y, emoji, textX, textY }) => {
      ctx.strokeStyle = color;
      ctx.strokeRect(x, y, 100, 100);
      ctx.fillText(emoji, textX, textY);
    });

    ctx.restore();
    setQuadrados(true);
  };

  // Desenhar as caras detetadas
  const drawFaces = (predictions, ctx) => {
    const coords = [];
    if (!predictions || predictions.length === 0) return;

    ctx.save();

    predictions.forEach((pred) => {
      const [x, y] = pred.topLeft;
      const [x2, y2] = pred.bottomRight;

      const width = x2 - x;
      const height = y2 - y;
      coords.push({ x, y, width, height });

      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, width, height);

      ctx.fillStyle = '#00e5ff';
      ctx.font = '14px sans-serif';
      ctx.fillText('Face', x, Math.max(16, y - 6));
    });

    ctx.restore();
    setMao(true);
    return coords;
  };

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
    drawZones(ctx, sqrs_arr);

    // Desenhar as caras
    face_sqr = drawFaces(faces, ctx);

    if (face_sqr && face_sqr.length > 0) {
      const hlf_pt = (face_sqr[0].x) + 50;
      mar = [{ color: 'orange', x: hlf_pt, y: 350, emoji: '🌊', textX: (hlf_pt + 35), textY: 400 }];
    } else {
      mar = [{ color: 'orange', x: 262, y: 350, emoji: '🌊', textX: 297, textY: 400 }];
    }
    drawZones(ctx, mar);

    // Desenhar as mãos
    m_points = drawHand(hand, ctx);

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
            element.x < ponto.x && ponto.x < (element.x + size) &&
            element.y < ponto.y && ponto.y < (element.y + size);

          if (sobre) {
            element.agarrado = true;
          }

          // quando iguala segue a mão
          if (element.agarrado) {
            element.x = ponto.x - size / 2;
            element.y = ponto.y - size / 2;

            const sqr_wet = [...sqrs_arr, ...mar].find(
              s => s.emoji === element.emoji
            );

            if (
              sqr_wet &&
              element.x >= sqr_wet.x && element.x <= sqr_wet.x + 100 &&
              element.y >= sqr_wet.y && element.y <= sqr_wet.y + 100
            ) {
              setScore(p => p + 10);

              weatherRef.current.push(adicionarWeather(elementos, weatherRef.current.length));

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

  useEffect(() => {
    return () => {
      pararMusica(); // runs when you leave this page
    };
  }, []);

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
        <div className={`aviso-fonte ${avisoFonte === 'API IPMA' ? 'fonte-api' : 'fonte-json'}`}>
          {avisoFonte === 'a carregar'
            ? '⏳ A carregar dados...'
            : avisoFonte === 'API IPMA'
              ? '🌐 API IPMA'
              : '⚠️ JSON de reserva'}
        </div>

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
          <button className='btns'
            id='reiniciar'
            onClick={reiniciar}
          //onClick={() => window.location.reload()}
          >
            Reiniciar
          </button>
          <button className='btns'
            id='guardar'
            onClick={guardar}
          >
            Guardar
          </button>
        </div>
      </header>
    </div >
  );
}

export default App;
