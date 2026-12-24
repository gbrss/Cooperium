"""Las voces de Cooperium: un tono propio para el cuento, los ocho y Lata.

Cada voz parte de una mezcla de voces de Kokoro (modelo abierto, Apache 2.0)
hablando español latino, y encima lleva su carácter: tono, ritmo y algún efecto.
"""
import os
import re
import subprocess

import numpy as np
import pyworld
import soxr
from kokoro_onnx import Kokoro
from scipy.signal import butter, sosfilt

SR = 24000
MODELOS = os.environ.get('KOKORO_DIR', os.path.expanduser('~/modelos/kokoro'))

# mezcla: voces base y su peso. tono: >1 más aguda y pequeña, <1 más grave y grande.
# ritmo: velocidad final al hablar.
VOCES = {
    'cuento': {'mezcla': {'em_santa': .6, 'ef_dora': .4}, 'tono': .97, 'ritmo': .92},
    'miga':   {'mezcla': {'ef_dora': 1}, 'tono': 1.24, 'ritmo': 1.10},
    'trigo':  {'mezcla': {'em_alex': .65, 'ef_dora': .35}, 'tono': 1.07, 'ritmo': .90},
    'aji':    {'mezcla': {'am_puck': .4, 'em_alex': .6}, 'tono': 1.07, 'ritmo': 1.14},
    'boldo':  {'mezcla': {'em_santa': .65, 'am_onyx': .35}, 'tono': .84, 'ritmo': .87},
    'ola':    {'mezcla': {'af_heart': .45, 'ef_dora': .55}, 'tono': 1.06, 'ritmo': 1.14},
    'pomelo': {'mezcla': {'bm_george': .35, 'em_alex': .65}, 'tono': .94, 'ritmo': .86},
    'cielo':  {'mezcla': {'am_michael': .5, 'em_alex': .5}, 'tono': .92, 'ritmo': 1.02},
    'nube':   {'mezcla': {'af_nova': .5, 'pm_alex': .5}, 'tono': 1.13, 'ritmo': 1.14},
    'lata':   {'mezcla': {'em_alex': 1}, 'tono': 1.0, 'ritmo': 1.0},
}

# Un grito de una sola palabra se entiende mal: se dice un poco más largo de lo que dice el globo.
DICHO = {'¡Acá!': '¡Aquí, por acá!', '¡Voy!': '¡Ya voy!', '¡Gracias!': '¡Muchas gracias!', '¡Bien ahí!': '¡Muy bien ahí!',
         '¡Café!': '¡Café, café!', '¡Escudo!': '¡Al escudo!', 'Jajaja': '¡Ja! ¡Ja! ¡Ja!',
         '¡Bip! Voy': '¡Bip! Ya voy.', '¡Bip! Café': '¡Bip! Café, café.', '¡Bip! Escudo': '¡Bip! Al escudo.', '¡Bip! Contigo': '¡Bip! Voy contigo.'}

_modelo = None


def modelo():
    global _modelo
    if _modelo is None:
        _modelo = Kokoro(os.path.join(MODELOS, 'kokoro-v1.0.onnx'), os.path.join(MODELOS, 'voices-v1.0.bin'))
    return _modelo


def _filtro(a, tipo, hz, orden=2):
    return sosfilt(butter(orden, hz, btype=tipo, fs=SR, output='sos'), a).astype(np.float32)


def _recorta(a, umbral=.008, aire=.04):
    """Quita el silencio de las puntas."""
    fuertes = np.flatnonzero(np.abs(a) > umbral)
    if not len(fuertes):
        return a
    m = int(aire * SR)
    return a[max(0, fuertes[0] - m):fuertes[-1] + m]


def _nivela(a, rms=.11, tope=.93):
    """Deja todas las voces a un volumen parecido, sin saturar."""
    activo = a[np.abs(a) > .01]
    if len(activo):
        a = a * (rms / np.sqrt(np.mean(activo ** 2)))
    pico = np.max(np.abs(a))
    if pico > tope * .8:  # limitador suave solo en los picos
        r = tope * .8
        a = np.where(np.abs(a) > r, np.sign(a) * (r + (tope - r) * np.tanh((np.abs(a) - r) / (tope - r))), a)
    fundido = np.linspace(0, 1, int(.008 * SR))
    a[:len(fundido)] *= fundido
    a[-len(fundido):] *= fundido[::-1]
    return a.astype(np.float32)


def _habla(texto, quien):
    """Dice el texto con la voz base ya subida o bajada de tono."""
    v = VOCES[quien]
    m = modelo()
    estilo = sum(m.get_voice_style(n) * p for n, p in v['mezcla'].items()).astype(np.float32)
    # Se genera más lento o rápido para que, al cambiar el tono, quede al ritmo pedido.
    a, _ = m.create(texto, voice=estilo, speed=float(np.clip(v['ritmo'] / v['tono'], .5, 2)), lang='es-419')
    if v['tono'] != 1:
        a = soxr.resample(a, SR * v['tono'], SR, quality='VHQ')
    return _recorta(a.astype(np.float32))


def _tiembla(a, hz=6.2, hondo=.014):
    """Vibrato: la voz nerviosa de quien le tiene miedo al cielo."""
    t = np.arange(len(a))
    donde = t + hondo * SR / (2 * np.pi * hz) * np.sin(2 * np.pi * hz * t / SR)
    return np.interp(donde, t, a).astype(np.float32)


def _bip(hz, seg=.07):
    t = np.arange(int(seg * SR)) / SR
    env = np.minimum(1, np.minimum(t, seg - t) / .008)
    return (np.sign(np.sin(2 * np.pi * hz * t)) * .5 + np.sin(2 * np.pi * hz * 2 * t) * .5) * env * .11


def _robot(a):
    """Lata: tono plano por escalones, un poco de metal y sus bips."""
    x = a.astype(np.float64)
    f0, t = pyworld.harvest(x, SR, f0_floor=60, f0_ceil=500)
    sp = pyworld.cheaptrick(x, f0, t, SR)
    ap = pyworld.d4c(x, f0, t, SR)
    nota = np.where(f0 > 0, np.where((np.arange(len(f0)) // 36) % 2, 196.0, 174.6), 0.0)
    y = pyworld.synthesize(nota, sp, ap, SR)
    n = np.arange(len(y))
    y = y * (.82 + .18 * np.sin(2 * np.pi * 55 * n / SR))
    eco = int(.007 * SR)
    y[eco:] += .35 * y[:-eco].copy()
    y = _nivela(_filtro(y, 'highpass', 220))
    pausa = np.zeros(int(.06 * SR))
    return np.concatenate([_bip(880), _bip(1320), pausa, y]).astype(np.float32)


def _boca_llena(a):
    """Boldo hablando con la boca llena: solo se oye el murmullo."""
    a = _filtro(a, 'lowpass', 430, 4)
    n = np.arange(len(a))
    return (a * (1 + .25 * np.sin(2 * np.pi * 11 * n / SR))).astype(np.float32)


def voz(texto, quien):
    """Devuelve el audio (mono, 24 kHz) de una frase dicha por un personaje."""
    texto = DICHO.get(texto, texto)
    if quien == 'lata':  # el «bip» no se pronuncia: suenan sus pitidos
        texto = re.sub(r'^¡?Bip!?\.?\s*', '', texto)
    if quien == 'boldo' and texto.startswith('Mmf'):
        resto = texto.split('...', 1)[1].strip() if '...' in texto else ''
        if not resto:  # «Mmf. Mmf mmf.»: murmura tres golpes sin abrir la boca
            return _nivela(_boca_llena(_habla('Una en mi tazón.', quien)), rms=.09)
        murmullo = _nivela(_boca_llena(_habla('Muy bien.', quien)), rms=.08)
        claro = _nivela(_habla(resto, quien))
        return np.concatenate([murmullo, np.zeros(int(.25 * SR), np.float32), claro])

    a = _habla(texto, quien)
    if quien == 'trigo':
        return _nivela(_filtro(a, 'lowpass', 7000), rms=.092)
    if quien == 'aji':
        a = np.tanh(a * 2.4) / 2.4
        return _nivela(a + .35 * _filtro(a, 'highpass', 2500), rms=.12)
    if quien == 'boldo':
        return _nivela(a + .45 * _filtro(a, 'lowpass', 260))
    if quien == 'cielo':
        return _nivela(_tiembla(a))
    if quien == 'nube':
        return _nivela(_filtro(a, 'highpass', 170) + .25 * _filtro(a, 'highpass', 3200))
    if quien == 'lata':
        return _robot(_nivela(a))
    return _nivela(a)


def guarda(audio, ruta):
    """Escribe un MP3 pequeño (mono) con ffmpeg."""
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-c:a', 'libmp3lame', '-b:a', '48k', ruta], input=audio.astype(np.float32).tobytes(), check=True)
