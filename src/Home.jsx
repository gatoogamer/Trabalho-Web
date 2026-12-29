

import { BrowserRouter, Routes, Route, Link } from 'react-router';
import { useState } from 'react';
import App from './App.jsx';
import Ranking from './Ranking.jsx';
import JogoManual from './JogoManual.jsx';
import { alterarVolume } from './musica';
import './Home.css';

function HowToPlay() {
    return (
        <main className="home-container">
            <section className="home-hero">
                <span className="home-icon">🌦️</span>
                <h1>WeatherDrag</h1>

            </section>

            <section className="home-card">
                <h2>Como Jogar</h2>
                <p>
                    Utiliza a tua mão para agarrar os elementos meteorológicos
                    e arrastá-los para as respetivas caixas.
                </p>

                <div className="home-tip">
                    <span></span>
                    <p>
                        No modo de câmara, aconselhado manter distancia confortavel para usar a mão.
                    </p>
                </div>
            </section>

            <section className="home-card">
                <h2>Objetivo</h2>
                <p>
                    Colocar o maior número possível de elementos meteorológicos
                    nas posições corretas antes de o tempo terminar.
                </p>
            </section>

            <section className="home-card">
                <h2>Regras do jogo</h2>
                <ol className="home-list">
                    <li>Utilizar a mão para agarrar os elementos.</li>
                    <li>Arrastar os elementos para a caixa correspondente.</li>
                    <li>Tentar não deixar os elementos cair.</li>
                    <li>Conseguir a maior pontuação possível!</li>
                </ol>
            </section>

            <section className="home-card">
                <h2>Pontuação</h2>
                <div className="home-score">
                    <span>Elemento na caixa correta</span>
                    <strong>+10 pontos</strong>
                </div>
            </section>

            <section className="home-card home-final">
                <h2>Como Ganhar</h2>
                <p>
                    Acumula o máximo de pontos possível até o tempo acabar
                    e tenta alcançar o topo do ranking!
                </p>
            </section>
        </main>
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
            <header className="navbar">
                <Link to="/" className="navbar-logo">
                    🌤️ WeatherDrag
                </Link>

                <nav className="navbar-links">
                    <Link to="/">Home</Link>
                    <Link to="/app">Jogo Câmara</Link>
                    <Link to="/JogoManual">Jogo Manual</Link>
                    <Link to="/ranking">Ranking</Link>
                </nav>

                <button
                    className="botao-musica"
                    onClick={alternarMusica}
                >
                    {musicaLigada
                        ? '🔊 '
                        : '🔇 '}
                </button>
            </header>

            <Routes>
                <Route path="/" element={<HowToPlay />} />
                <Route path="/app" element={<App />} />
                <Route path="/JogoManual" element={<JogoManual />} />
                <Route path="/ranking" element={<Ranking />} />
            </Routes>
        </BrowserRouter>
    );
}
