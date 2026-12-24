"""Graba todas las frases del juego en public/audio/voz/v2/ (tarda cerca de una hora).

Los navegadores guardan los audios varios días: si se regraban frases que ya existían,
hay que subir el número de la carpeta aquí, en src/juego/voz-id.js y en public/sw.js.

    pip install -r art/voces/requisitos.txt   # y tener ffmpeg
    # el modelo Supertonic 3, descomprimido en ~/modelos/supertonic/ (o en SUPERTONIC_DIR):
    # https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2
    # opcional: Whisper small (WHISPER_DIR) para quedarse con la toma que mejor se entiende
    # https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-small.tar.bz2
    npm run voces            # graba todo
    npm run voces -- --nuevas  # solo las frases que falten
"""
import json
import os
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from juez import juez  # noqa: E402
from voces import SR, guarda, voz  # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
SALIDA = RAIZ / 'public' / 'audio' / 'voz' / 'v2'


def main():
    nuevas = '--nuevas' in sys.argv
    # PARTE=0/2 y PARTE=1/2, en dos terminales, reparten el trabajo
    parte, partes = map(int, os.environ.get('PARTE', '0/1').split('/'))
    frases = json.loads(subprocess.run(['node', str(RAIZ / 'art' / 'voces' / 'frases.mjs')], capture_output=True, check=True, text=True).stdout)
    SALIDA.mkdir(parents=True, exist_ok=True)
    puntuar = juez(SR)
    for i, (quien, texto, nombre) in enumerate(frases, 1):
        ruta = SALIDA / f'{nombre}.mp3'
        if i % partes != parte:
            continue
        if not (nuevas and ruta.exists()):
            guarda(voz(texto, quien, puntuar), str(ruta))
        print(f'{i:3}/{len(frases)} {quien:7} {texto}', flush=True)
    vigentes = {n for _, _, n in frases}
    for viejo in SALIDA.glob('*.mp3'):
        if viejo.stem not in vigentes:
            viejo.unlink()
    (SALIDA / 'lista.json').write_text(json.dumps(sorted(vigentes), separators=(',', ':')) + '\n')


if __name__ == '__main__':
    main()
