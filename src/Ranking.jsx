import React, { useState } from 'react';

export default function Ranking() {

    const [jogadores, setJogadores] = useState([
        { id: 1, nome: 'Ana', pontos: 850 },
        { id: 2, nome: 'Carlos', pontos: 1200 },
        { id: 3, nome: 'Beatriz', pontos: 950 },
    ]);

    const [nome, setNome] = useState('');
    const [pontos, setPontos] = useState('');

    const adicionarJogador = (e) => {
        e.preventDefault(); // evita que a página recarregue

        if (!nome.trim() || pontos === '') return;

        const novoJogador = {
            id: (jogadores.length)+1,
            nome: nome.trim(),
            pontos: Number(pontos),
        };

        setJogadores([...jogadores, novoJogador]);
        setNome('');
        setPontos('');
    };


    // Cria uma cópia da lista e ordena de forma decrescente
    const rankingOrdenado = [...jogadores].sort((a, b) => b.pontos - a.pontos);

    return (

        <div>
            
            <h2>Classificação Geral</h2>
            <ul>
                {rankingOrdenado.map((jogador, index) => (
                    <li key={jogador.id}>
                        <strong>#{index + 1}</strong> - {jogador.nome}: {jogador.pontos} pts
                    </li>
                ))}
            </ul>

            <form onSubmit={adicionarJogador}>
                <input
                    type="text"
                    placeholder="Nome"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                />
                <input
                    type="number"
                    placeholder="Pontos"
                    value={pontos}
                    onChange={(e) => setPontos(e.target.value)}
                />
                <button type="submit">Adicionar jogador</button>
            </form>
        </div>
    );
}