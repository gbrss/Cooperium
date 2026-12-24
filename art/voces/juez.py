"""Juez opcional: Whisper escucha cada toma y dice cuánto se entiende (0 a 1).

El motor no dice dos veces igual una frase; con el juez se graban varias y queda la más clara.
"""
import difflib
import os
import re
import unicodedata

import numpy as np

DIR = os.environ.get('WHISPER_DIR', os.path.expanduser('~/modelos/whisper/sherpa-onnx-whisper-small'))


def _letras(t):
    t = unicodedata.normalize('NFD', t.lower())
    return re.sub(r'[^a-z]', '', ''.join(c for c in t if unicodedata.category(c) != 'Mn'))


def juez(sr):
    """Devuelve puntuar(audio, texto), o None si no está instalado Whisper."""
    try:
        import sherpa_onnx
    except ImportError:
        return None
    if not os.path.isdir(DIR):
        return None
    r = sherpa_onnx.OfflineRecognizer.from_whisper(
        encoder=f'{DIR}/small-encoder.int8.onnx', decoder=f'{DIR}/small-decoder.int8.onnx',
        tokens=f'{DIR}/small-tokens.txt', language='es', num_threads=int(os.environ.get('HILOS', 2)))

    def puntuar(audio, texto):
        s = r.create_stream()
        aire = np.zeros(int(.4 * sr), np.float32)  # sin silencio al final, Whisper se come la última palabra
        s.accept_waveform(sr, np.concatenate([aire, audio, aire]))
        r.decode_stream(s)
        return difflib.SequenceMatcher(None, _letras(texto), _letras(s.result.text), autojunk=False).ratio()
    return puntuar
