import { BrowserRouter, Routes, Route, Link } from 'react-router';
import App from './App.jsx';
import Ranking from './Ranking.jsx';
import JogoManual from './JogoManual.jsx';
import { pararMusica } from './musica';

function HowToPlay() {

    pararMusica();

    return (<>
        <div style={{ maxWidth: 600, margin: '0 auto', padding: 16, lineHeight: 1.6 }}>
            <h1>Como Jogar</h1>
            <p>Usar a mao para arrastar os elementos do meteorologicos para os respetivos locais corretos</p>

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
                <li><strong>Elemento 1:</strong> 10 points</li>
                <li><strong>Elemento 2:</strong> 25 points</li>
                <li><strong>Elemento 3:</strong> -5 points</li>
            </ul>

            <h2>Como Ganhar</h2>
            <p>colocar o maximo de elementos nas posiçoes corretas sem errar</p>
        </div>
    </>
    );
}

export default function Home() {
    return (
        <BrowserRouter>
            <nav>
                <Link to="/">Home</Link> |{" "}
                <Link to="/app">JogoCamera</Link> |{" "}
                <Link to="/JogoManual">JogoManual</Link> |{" "}
                <Link to="/ranking">Ranking</Link>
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
