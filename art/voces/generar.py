"""Graba todas las frases del juego en public/audio/voz/.

    pip install -r art/voces/requisitos.txt   # y tener ffmpeg
    # kokoro-v1.0.onnx y voices-v1.0.bin, en ~/modelos/kokoro o en KOKORO_DIR:
    # https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
    npm run voces            # graba todo
    npm run voces -- --nuevas  # solo las frases que falten
"""
import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from voces import guarda, voz  # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
SALIDA = RAIZ / 'public' / 'audio' / 'voz'


def main():
    nuevas = '--nuevas' in sys.argv
    frases = json.loads(subprocess.run(['node', str(RAIZ / 'art' / 'voces' / 'frases.mjs')], capture_output=True, check=True, text=True).stdout)
    SALIDA.mkdir(parents=True, exist_ok=True)
    for i, (quien, texto, nombre) in enumerate(frases, 1):
        ruta = SALIDA / f'{nombre}.mp3'
        if not (nuevas and ruta.exists()):
            guarda(voz(texto, quien), str(ruta))
        print(f'{i:3}/{len(frases)} {quien:7} {texto}', flush=True)
    vigentes = {n for _, _, n in frases}
    for viejo in SALIDA.glob('*.mp3'):
        if viejo.stem not in vigentes:
            viejo.unlink()
    (SALIDA / 'lista.json').write_text(json.dumps(sorted(vigentes), separators=(',', ':')) + '\n')


if __name__ == '__main__':
    main()
