
const musica = new Audio('/sounds/musica1.mp3');

musica.loop = true; // Repete a música continuamente
musica.volume = 0.3; // Volume a 30%

export function iniciarMusica() {
  musica.play().catch((erro) => {
    console.log('Não foi possível iniciar a música:', erro);
  });
}

export function pararMusica() {
  musica.pause();
}

export function alterarVolume(volume) {
  musica.volume = volume;
}
