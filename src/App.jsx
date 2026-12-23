
import React, { useRef, useEffect, useState } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as handpose from '@tensorflow-models/handpose';
import * as blazeface from '@tensorflow-models/blazeface';
import Webcam from 'react-webcam';

import './App.css';
import { drawHand } from './utilities';

import {
  carregarWeather,
  criarWeather,
  desenharWeather
} from './weather';

function App() {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);

  // Referência dos elementos meteorológicos
  const weatherRef = useRef([]);

  // Carregar os elementos meteorológicos da API
  useEffect(() => {
    let cancelado = false;

    async function iniciarWeather() {
      const elementos = await carregarWeather();

      if (!cancelado) {
        weatherRef.current = criarWeather(elementos);
        console.log('Weather carregado:', elementos);
      }
    }

    iniciarWeather();

    return () => {
      cancelado = true;
    };
  }, []);

  // Carregar os modelos de inteligência artificial
  useEffect(() => {
    let intervalId;
    let isMounted = true;
    let isDetecting = false;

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

    return () => {
      isMounted = false;

      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, []);

  // Desenhar as casas coloridas
  const drawZones = (ctx) => {
    ctx.save();
    ctx.lineWidth = 4;

    // Lado esquerdo
    ctx.strokeStyle = 'red';
    ctx.strokeRect(23, 80, 100, 100);

    ctx.strokeStyle = 'pink';
    ctx.strokeRect(23, 190, 100, 100);

    ctx.strokeStyle = 'purple';
    ctx.strokeRect(23, 300, 100, 100);

    // Lado direito
    ctx.strokeStyle = 'blue';
    ctx.strokeRect(500, 80, 100, 100);

    ctx.strokeStyle = 'green';
    ctx.strokeRect(500, 190, 100, 100);

    ctx.strokeStyle = 'black';
    ctx.strokeRect(500, 300, 100, 100);

    // Retângulo extra em baixo
    ctx.strokeStyle = 'orange';
    ctx.strokeRect(170, 350, 300, 100);

    ctx.restore();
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
    drawZones(ctx);

    // Desenhar as caras
    drawFaces(faces, ctx);

    // Desenhar as mãos
    drawHand(hand, ctx);

    // Desenhar os elementos meteorológicos a cair
    desenharWeather(
      ctx,
      weatherRef.current,
      videoWidth,
      videoHeight
    );

    ctx.restore();
  };

  // timer
  const [segundos, setSegundos] = useState(0);
  const [ativo, setAtivo] = useState(false);

  useEffect(() => {
    if (!ativo) return;

    const intervalo = setInterval(() => {
      setSegundos((s) => s + 1);
    }, 1000);

    return () => clearInterval(intervalo);
  }, [ativo]);

  // Reiniciar o temporizador
  const reiniciar = () => {
    setAtivo(false);
    setSegundos(0);
  };

  return (
    <div className="App">
      <header className="App-header">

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
            {segundos} segundos
          </h2>

          <button onClick={() => setAtivo(!ativo)}>
            {ativo ? 'Pausar' : 'Iniciar'}
          </button>

          <button onClick={reiniciar}>
            Reiniciar
          </button>
        </div>

      </header>
    </div>
  );
}

export default App;
