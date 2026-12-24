"""Las voces de Cooperium: una voz natural distinta para el cuento, los ocho y Lata.

Salen de Supertonic 3 (modelo abierto, licencia OpenRAIL-M), que trae diez voces.
Casi no se retocan, para que suenen a persona: solo se agranda o achica un poco la voz.
La entonación tampoco se fuerza: de cada oración se graban varias tomas y se elige la
que mejor pregunta, exclama o cuenta.
"""
import os
import re
import subprocess

import numpy as np
import parselmouth
import sherpa_onnx as so
import soxr
from scipy.signal import butter, sosfilt

SR = 44100
HILOS = int(os.environ.get('HILOS', 2))
MODELO = os.environ.get('SUPERTONIC_DIR', os.path.expanduser('~/modelos/supertonic/sherpa-onnx-supertonic-3-tts-int8-2026-05-11'))

# voz: 0 a 4 de mujer, 5 a 9 de hombre. talla: >1 más pequeña y aguda, <1 más grande y grave.
VOCES = {
    'cuento': {'voz': 4, 'talla': 1.0, 'ritmo': .95},    # suave, de cuento antes de dormir
    'miga':   {'voz': 1, 'talla': 1.15, 'ritmo': 1.08},  # chiquita y lanzada
    'trigo':  {'voz': 0, 'talla': 1.08, 'ritmo': .95},   # niño tímido
    'aji':    {'voz': 5, 'talla': 1.10, 'ritmo': 1.10},  # inquieto
    'boldo':  {'voz': 6, 'talla': 1.06, 'ritmo': .93},    # papá grave y tranquilo
    'ola':    {'voz': 3, 'talla': 1.06, 'ritmo': 1.05},  # curiosa
    'pomelo': {'voz': 7, 'talla': 1.04, 'ritmo': .94},   # elegante
    'cielo':  {'voz': 9, 'talla': 1.09, 'ritmo': 1.0},   # grandote y miedoso
    'nube':   {'voz': 2, 'talla': 1.16, 'ritmo': 1.06},  # sabelotodo
    'lata':   {'voz': 8, 'talla': 1.12, 'ritmo': 1.0},   # robot simpático
}

# Un grito de una sola palabra se entiende mal: se dice un poco más largo de lo que dice el globo.
DICHO = {'¡Acá!': '¡Aquí, por acá!', '¡Voy!': '¡Ya voy!', '¡Gracias!': '¡Muchas gracias!', '¡Bien ahí!': '¡Muy bien ahí!',
         '¡Café!': '¡Café, café!', '¡Escudo!': '¡Al escudo!', 'Jajaja': '¡Ja, ja, ja, ja!',
         '¡Bip! Voy': '¡Bip! ¡Ya voy!', '¡Bip! Café': '¡Bip! ¡Café, café!', '¡Bip! Escudo': '¡Bip! ¡Al escudo!', '¡Bip! Contigo': '¡Bip! ¡Voy contigo!'}

_modelo = None


def modelo():
    global _modelo
    if _modelo is None:
        f = [os.path.join(MODELO, n) for n in ('duration_predictor.int8.onnx', 'text_encoder.int8.onnx', 'vector_estimator.int8.onnx',
                                               'vocoder.int8.onnx', 'tts.json', 'unicode_indexer.bin', 'voice.bin')]
        m = so.OfflineTtsModelConfig()
        m.supertonic = so.OfflineTtsSupertonicModelConfig(*f)
        m.num_threads = HILOS
        c = so.OfflineTtsConfig()
        c.model = m
        _modelo = so.OfflineTts(c)
    return _modelo


def latino(texto):
    """Escribe como se oye en Latinoamérica: c y z suenan s."""
    texto = re.sub(r'sc(?=[eiéí])', 's', texto)
    texto = re.sub(r'c(?=[eiéí])', 's', texto)
    texto = re.sub(r'C(?=[eiéí])', 'S', texto)
    return texto.replace('z', 's').replace('Z', 'S')


def _filtro(a, tipo, hz, orden=2):
    return sosfilt(butter(orden, hz, btype=tipo, fs=SR, output='sos'), a).astype(np.float32)


def _recorta(a, umbral=.003, aire=.09):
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
    r = tope * .8
    if np.max(np.abs(a)) > r:  # limitador suave solo en los picos
        a = np.where(np.abs(a) > r, np.sign(a) * (r + (tope - r) * np.tanh((np.abs(a) - r) / (tope - r))), a)
    a = a.astype(np.float32).copy()
    fundido = np.linspace(0, 1, int(.008 * SR), dtype=np.float32)
    a[:len(fundido)] *= fundido
    a[-len(fundido):] *= fundido[::-1]
    return a


_ORACION = re.compile(r'¿[^?]*\?|¡[^!]*!|(?:(?![¿¡]).)+?(?:\.{3}|[.!?]|(?=[¿¡])|$)')


def clase(oracion):
    return 'pregunta' if oracion.endswith('?') else 'exclama' if oracion.endswith('!') else 'dice'


def oraciones(texto):
    """Separa preguntas y exclamaciones; lo que se cuenta seguido queda junto."""
    salida = []
    for o in (m.strip() for m in _ORACION.findall(texto)):
        if not re.search(r'\w', o):
            continue
        if salida and clase(o) == 'dice' == clase(salida[-1]):
            salida[-1] += ' ' + o
        else:
            salida.append(o)
    return salida


def _toma(oracion, quien, semilla):
    v = VOCES[quien]
    g = so.GenerationConfig()
    g.sid = v['voz']
    g.speed = .93 * v['ritmo'] / v['talla']  # pausado, para niños; al cambiar la talla vuelve al ritmo pedido
    g.num_steps = 14
    g.extra = {'lang': 'es', 'seed': str(semilla)}
    s = modelo().generate(latino(oracion), g)
    a = np.array(s.samples, dtype=np.float32)
    if v['talla'] != 1:
        a = soxr.resample(a, s.sample_rate * v['talla'], SR, quality='VHQ')
    return _recorta(a.astype(np.float32))


def melodia(a):
    """Altura media (Hz), cuánto sube o baja al final y cuánto se mueve (semitonos)."""
    f = parselmouth.Sound(a.astype(np.float64), sampling_frequency=SR).to_pitch_ac(
        time_step=.01, pitch_floor=65, pitch_ceiling=600).selected_array['frequency']
    f = f[f > 0]
    if len(f) < 8:
        return 0, 0, 0
    st = 12 * np.log2(f / np.median(f))
    return np.median(f), np.median(st[-max(4, len(f) // 8):]), np.percentile(st, 92) - np.percentile(st, 8)


def _gracia(tipo, alto, final, rango):
    """De 0 a 1: qué tan bien pregunta, exclama o cuenta esta toma."""
    if tipo == 'pregunta':
        return float(np.interp(final, [-4, 0, 4, 8, 13], [0, .3, 1, 1, .5]))
    if tipo == 'exclama':
        return .6 * float(np.interp(rango, [3, 8, 14, 20], [0, .7, 1, .5])) + .4 * float(np.interp(alto, [-2, 3], [0, 1]))
    return .6 * float(np.interp(final, [-9, -5, -1, 3], [.6, 1, 1, 0])) + .4 * float(np.interp(rango, [2, 6, 11, 17], [0, 1, 1, .3]))


def _mejor(oracion, quien, puntuar=None, tomas=None):
    tipo = clase(oracion)
    tomas = tomas or (5 if tipo == 'dice' else 10)
    lista = [_toma(oracion, quien, 11 + 7 * i) for i in range(tomas)]
    mel = [melodia(a) for a in lista]
    medio = np.median([m[0] for m in mel]) or 1
    largo = np.median([len(a) for a in lista])
    gracia = []
    for a, (hz, final, rango) in zip(lista, mel):
        # se descuenta a las tomas atropelladas o arrastradas
        gracia.append(_gracia(tipo, 12 * np.log2(max(hz, 1) / medio), final, rango)
                      - max(0, abs(len(a) / largo - 1) - .12) * 2)
    orden = np.argsort(gracia)[::-1]
    if not puntuar:
        return lista[orden[0]]
    mejor, nota = orden[0], -9
    for i in orden:  # de la más expresiva a la menos: la primera que se entiende bien, gana
        claridad = puntuar(lista[i], oracion)
        if claridad >= .97:
            return lista[i]
        if 4 * claridad + gracia[i] > nota:
            mejor, nota = i, 4 * claridad + gracia[i]
    return lista[mejor]


def _habla(texto, quien, puntuar=None):
    partes = []
    for o in oraciones(texto):
        a = _nivela(_mejor(o, quien, puntuar), rms=.12 if clase(o) == 'exclama' else .105)
        if partes:
            partes.append(np.zeros(int(.12 * SR), np.float32))
        partes.append(a)
    return np.concatenate(partes)


def _bip(hz, seg=.08):
    t = np.arange(int(seg * SR)) / SR
    env = np.minimum(1, np.minimum(t, seg - t) / .015)
    return (np.sin(2 * np.pi * hz * t) + .25 * np.sin(4 * np.pi * hz * t)) * env * .13


def _lata(a):
    """Lata habla natural, desde dentro de una lata: un eco cortito y sus dos bips."""
    y = _filtro(a, 'highpass', 200)
    for seg, peso in ((.0045, .38), (.0091, .22)):
        n = int(seg * SR)
        y[n:] += peso * a[:-n]
    return np.concatenate([_bip(880), _bip(1318), np.zeros(int(.08 * SR)), _nivela(y)]).astype(np.float32)


def _boca_llena(a):
    """Boldo hablando con la boca llena: solo se oye el murmullo."""
    return _filtro(a, 'lowpass', 480, 4)


def voz(texto, quien, puntuar=None):
    """Devuelve el audio (mono, 44,1 kHz) de una frase dicha por un personaje."""
    texto = DICHO.get(texto, texto)
    if quien == 'lata':  # el «bip» no se pronuncia: suenan sus pitidos
        return _lata(_habla(re.sub(r'^¡?Bip!?\.?\s*', '', texto), quien, puntuar))
    if quien == 'boldo' and texto.startswith('Mmf'):
        resto = texto.split('...', 1)[1].strip() if '...' in texto else ''
        if not resto:  # «Mmf. Mmf mmf.»: murmura sin abrir la boca
            return _nivela(_boca_llena(_habla('Una en mi tazón.', quien)), rms=.09)
        murmullo = _nivela(_boca_llena(_habla('Muy bien.', quien)), rms=.08)
        resto = resto[0].upper() + resto[1:]
        return np.concatenate([murmullo, np.zeros(int(.2 * SR), np.float32), _nivela(_habla(resto, quien, puntuar))])
    return _nivela(_habla(texto, quien, puntuar))


def guarda(audio, ruta):
    """Escribe un MP3 pequeño (mono) con ffmpeg."""
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-c:a', 'libmp3lame', '-b:a', '64k', ruta], input=audio.astype(np.float32).tobytes(), check=True)
