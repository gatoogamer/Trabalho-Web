import { BrowserRouter, Routes, Route, Link } from 'react-router';
import { useState, createContext } from 'react';
import App from './App.jsx';
import Ranking from './Ranking.jsx';

//export const PontosContext = createContext();


export default function Home() {
//    const [pontos, setPontos] = useState("1500");

    return (
        <BrowserRouter>
            <nav>
                <Link to="/">Home</Link> |{" "}
                <Link to="/app">App</Link> |{" "}
                <Link to="/ranking">Ranking</Link>
            </nav>

            <Routes>
                <Route path="/" element={<HowToPlay />} />
                <Route path="/app" element={<App />} />
                <Route path="/ranking" element={<Ranking />} />
            </Routes>
        </BrowserRouter>

    );
}

function HowToPlay() {
    return (
        <>
            <div style={{ maxWidth: 600, margin: '0 auto', padding: 16, lineHeight: 1.6 }}>
                <h1>Como Jogar</h1>
                <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio praesent libero.</p>

                <h2>Objetivo</h2>
                <p>Sed cursus ante dapibus diam. Sed nisi. Nulla quis sem at nibh elementum imperdiet.</p>

                <h2>Como Jogar</h2>
                <ol>
                    <li>Lorem ipsum dolor sit amet.</li>
                    <li>Consectetur adipiscing elit sed do eiusmod.</li>
                    <li>Ut enim ad minim veniam, quis nostrud.</li>
                </ol>

                <h2>Pontuação</h2>
                <ul>
                    <li><strong>Lorem:</strong> 10 points</li>
                    <li><strong>Ipsum:</strong> 25 points</li>
                    <li><strong>Dolor:</strong> -5 points</li>
                </ul>

                <h2>Como Ganhar</h2>
                <p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore.</p>
            </div>
        </>
    );
}
