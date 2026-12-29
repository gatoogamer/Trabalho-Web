
import { BrowserRouter, Routes, Route, Link } from 'react-router';
import { useState } from 'react';
import App from './App.jsx';
import Ranking from './Ranking.jsx';
import JogoManual from './JogoManual.jsx';
import { iniciarMusica, pararMusica, alterarVolume } from './musica';

function HowToPlay() {
    return (<>
        <div style={{ maxWidth: 600, margin: '0 auto', padding: 16, lineHeight: 1.6 }}>
            <h1>Como Jogar</h1>
            <p>Usar a mao para arrastar os elementos do meteorologicos para os respetivos locais corretos</p>
            <b>Aconcelhamos a distanciar-se +/- 3 passos da camara</b>

            <h2>Objetivo</h2>
            <p>colocar os elementos meteorologicos na sua posição correta</p>

            <h2>Como Jogar</h2>
            <ol>
                <li>Usar a mao para arrastar</li>
                <li>colocar os elementos na sua posição correta</li>
                <li>nao deixar os elementos cairem</li>
            </ol>

            <h2>Pontuação</h2>
            <ul>
                <li>elemento na caixa correta: <strong>+10 pontos</strong></li>
            </ul>

            <h2>Como Ganhar</h2>
            <p>colocar o maximo de elementos nas posiçoes corretas até acabr o tempo</p>
        </div>
    </>
    );
}

export default function Home() {

    const [musicaLigada, setMusicaLigada] = useState(true);

const alternarMusica = () => {
    if (musicaLigada) {
        alterarVolume(0);
    } else {
        alterarVolume(0.3);
    }

    setMusicaLigada(!musicaLigada);
};
    return (
        <BrowserRouter>
            <nav>
                <Link to="/">Home</Link> |{" "}
                <Link to="/app">JogoCamera</Link> |{" "}
                <Link to="/JogoManual">JogoManual</Link> |{" "}
                <Link to="/ranking">Ranking</Link>

                <button
                    onClick={alternarMusica}
                    style={{
                        marginLeft: 20,
                        padding: '8px 14px',
                        borderRadius: 10,
                        border: 'none',
                        cursor: 'pointer',
                        backgroundColor: '#263b55',
                        color: 'white'
                    }}
                >
                    {musicaLigada ? '🔊 Desligar música' : '🔇 Ligar música'}
                </button>
            </nav>

            <Routes>
                <Route path="/" element={<HowToPlay />} />
                <Route path="/app" element={<App />} />
                <Route path="/JogoManual" element={<JogoManual />} />
                <Route path="/ranking" element={<Ranking />} />
            </Routes>
        </BrowserRouter>
    );
}
