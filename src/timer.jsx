import { useState, useEffect } from 'react';

export default function Timer() {
    const [segundos, setSegundos] = useState(0);
    const [ativo, setAtivo] = useState(false);

    useEffect(() => {
        if (!ativo) return;

        const intervalo = setInterval(() => {
            setSegundos((s) => s + 1);
        }, 1000);

        // para o intervalo ao pausar ou sair da página
        return () => clearInterval(intervalo);
    }, [ativo]);

    const reiniciar = () => {
        setAtivo(false);
        setSegundos(0);
    };

    const minutos = String(Math.floor(segundos / 60)).padStart(2, '0');
    const resto = String(segundos % 60).padStart(2, '0');

    return (
        <div>
            <h2>{minutos}:{resto}</h2>
            <button onClick={() => setAtivo(!ativo)}>
                {ativo ? 'Pausar' : 'Iniciar'}
            </button>
            <button onClick={reiniciar}>Reiniciar</button>
        </div>
    );
}