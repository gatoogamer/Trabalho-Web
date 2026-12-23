import React, { useState } from 'react';
import './Ranking.css';

export default function Ranking() {

    const [jogadores, setJogadores] = useState([
        { id: 1, nome: 'Ana', pontos: 850, data: '09/05/2023' },
        { id: 2, nome: 'Antonio Costa', pontos: 1200, data: '10/05/2023' },
        { id: 3, nome: 'Beatriz', pontos: 950, data: '11/05/2023' },
    ]);

    const [nome, setNome] = useState('');
    const [pontos, setPontos] = useState('');

    const adicionarJogador = (e) => {
        e.preventDefault();

        if (!nome.trim() || pontos === '' || Number(pontos) < 0) {
            return;
        }

        const novoJogador = {
            id: jogadores.length + 1,
            nome: nome.trim(),
            pontos: Number(pontos),
            data: Date.now(), // Adiciona a data atual 
        };

        setJogadores([...jogadores, novoJogador]);
        setNome('');
        setPontos('');
    };

    const rankingOrdenado = [...jogadores].sort(
        (a, b) => b.pontos - a.pontos
    );

    return (
        <div className="ranking-container">

            <h1>Ranking Geral</h1>

            <p className="ranking-subtitulo">
                Classificação dos melhores jogadores
            </p>

            <div className="top-jogadores">
                {rankingOrdenado.slice(0, 3).map((jogador, index) => (
                    <div className="top-card" key={jogador.id}>
                        <h2>{['🥇', '🥈', '🥉'][index]}</h2>
                        <strong>{jogador.nome}</strong>
                        <p>{jogador.pontos} pontos</p>
                    </div>
                ))}
            </div>

            <h2>Classificação</h2>

            <div className="lista-ranking">
                {rankingOrdenado.map((jogador, index) => (
                    <div className="ranking-item" key={jogador.id}>
                        <span>
                            <strong>#{index + 1}</strong>
                            {' - '}
                            {jogador.nome}
                        </span>

                        <strong>{jogador.pontos} pts</strong>
                        <strong>{new Date(jogador.data).toLocaleDateString()}</strong>
                    </div>
                ))}
            </div>

            <h2 className="titulo-adicionar">
                Adicionar jogador
            </h2>

            <form onSubmit={adicionarJogador} className="form-ranking">

                <input
                    type="text"
                    placeholder="Nome do jogador"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    required
                />

                <input
                    type="number"
                    placeholder="Pontuação"
                    value={pontos}
                    onChange={(e) => setPontos(e.target.value)}
                    min="0"
                    required
                />

                <button type="submit">
                    Adicionar jogador
                </button>

            </form>

        </div>
    );
}
