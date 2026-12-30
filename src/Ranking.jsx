import React, { useState } from 'react';
import './Ranking.css';

export default function Ranking() {
    let score = localStorage.getItem("Score");
    let modo = localStorage.getItem("Modo") || "Não identificado";

    const [jogadores, setJogadores] = useState([]);
    const [nome, setNome] = useState('');
    const [flag, setFlag] = useState(false)

    if (!(score >= 0)) { score = 0 }

    const guardados = JSON.parse(localStorage.getItem('jogadores'))

    if (guardados !== null && guardados.length > 0) {
        // There is data
        if (flag === false) {
            setJogadores(guardados);
            console.log('Found:', jogadores);
            setFlag(true)
        }
    } else {
        console.log('Nothing found');
    }

    const adicionarJogador = (e) => {
        e.preventDefault();

        if (!nome.trim() || score === '' || Number(score) < 0) {
            return;
        }

        const novoJogador = {
            id: jogadores.length + 1,
            nome: nome.trim(),
            pontos: Number(score),
            modo: modo,
            data: Date.now(),
        };

        const novosJogadores = [...jogadores, novoJogador]

        setJogadores(novosJogadores);
        console.log(novosJogadores);
        localStorage.setItem('jogadores', JSON.stringify(novosJogadores));

        setNome('');
        localStorage.setItem("Score", 0)
    };

    const rankingOrdenado = [...jogadores].sort(
        (a, b) => b.pontos - a.pontos
    );

    const exportarPDF = () => {
        const dados = JSON.parse(localStorage.getItem('jogadores')) || [];
        const janela = window.open('', '_blank');
        if (!janela) return; // pop-up blocked

        const doc = janela.document;
        doc.title = 'ranking';

        const titulo = doc.createElement('h2');
        titulo.textContent = 'Ranking de Jogadores';

        const tabela = doc.createElement('table');
        tabela.border = '1';
        tabela.cellPadding = '6';
        tabela.style.borderCollapse = 'collapse';
        tabela.style.width = '100%';

        const linhas = [
            ['#', 'Nome', 'Pontos', 'Modo', 'Data'],
            ...dados
                .sort((a, b) => b.pontos - a.pontos)
                .map((j, i) => [
                    i + 1,
                    j.nome,
                    j.pontos,
                    j.modo,
                    typeof j.data === 'number'
                        ? new Date(j.data).toLocaleDateString('pt-PT')
                        : j.data,
                ]),
        ];

        linhas.forEach((linha) => {
            const tr = tabela.insertRow();
            linha.forEach((valor) => {
                tr.insertCell().textContent = valor;
            });
        });

        doc.body.append(titulo, tabela);
        janela.print();
    };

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
                        <p>Modo: {jogador.modo || "Antigo"}</p>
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
                        <strong>Modo: {jogador.modo || "Antigo"}</strong>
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
                <h3>
                    {score}
                </h3>

                <h3>
                    Modo: {modo}
                </h3>

                {/*<input
                    type="number"
                    placeholder="Pontuação"
                    value={pontos}
                    onChange={(e) => setPontos(e.target.value)}
                    min="0"
                    required
                />*/}

                <button type="submit">
                    Adicionar jogador
                </button>

            </form>

            <button className='export' 
            onClick={exportarPDF}>
                Exportar resultados
            </button>

        </div>
    );
}
