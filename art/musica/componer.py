"""Compone y graba la música de Cooperium: todo sintetizado aquí, sin muestras ajenas.
Uso: python3 art/musica/componer.py   (requiere numpy, scipy y ffmpeg)"""
import os, subprocess, tempfile
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 44100
rng = np.random.default_rng(11)
NOTA = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}
NOTA.update({'Db': 1, 'Eb': 3, 'Gb': 6, 'Ab': 8, 'Bb': 10})
def m(n): return NOTA[n[:-1]] + 12 * (int(n[-1]) + 1)
def hz(x): return 440 * 2 ** ((x - 69) / 12)
def T(d): return np.arange(int(SR * d)) / SR
def filtro(x, tipo, f, orden=2): return sosfilt(butter(orden, f, tipo, fs=SR, output='sos'), x)
def ataque(n, a=.004, r=.02):
    e = np.ones(n); k = max(1, int(SR * a)); q = max(1, int(SR * r)); e[:k] = np.linspace(0, 1, k); e[-q:] *= np.linspace(1, 0, q); return e

# ---------- instrumentos ----------
def marimba(f, d, v=1):
    t = T(max(.5, d * 1.3) + .25); x = np.sin(2*np.pi*f*t)*np.exp(-t*4.6) + .32*np.sin(2*np.pi*f*3.98*t)*np.exp(-t*13) + .1*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*30)
    x[:400] += rng.normal(0, .16, 400) * np.linspace(1, 0, 400); return x * ataque(len(t), .002, .05) * v
def vibra(f, d, v=1):
    t = T(d + .9); return (np.sin(2*np.pi*f*t)*np.exp(-t*1.9) + .26*np.sin(2*np.pi*f*4*t)*np.exp(-t*6)) * (1 + .22*np.sin(2*np.pi*5.1*t)) * ataque(len(t), .003, .2) * v
def bajo(f, d, v=1):
    t = T(d + .1); x = sum(a*np.sin(2*np.pi*f*k*t + k*.3)*np.exp(-t*(1.7 + k*1.5)) for k, a in ((1, 1), (2, .5), (3, .24), (4, .1), (5, .05)))
    x[:700] += filtro(rng.normal(0, .5, 700), 'low', 900) * np.linspace(1, 0, 700); return np.tanh(x*1.3) * ataque(len(t), .006, .07) * v
def rhodes(f, d, v=1):
    t = T(d + .35); i = 1.5*np.exp(-t*3.4)*(.55 + .45*v); x = np.sin(2*np.pi*f*t + i*np.sin(2*np.pi*f*t)) + .11*np.sin(2*np.pi*f*14*t)*np.exp(-t*17)
    return x * np.exp(-t*1.5) * ataque(len(t), .004, .16) * v
def acordeon(f, d, v=1):
    t = T(d + .05); x = 0
    for c in (-7, 0, 6):
        g = f * 2 ** (c / 1200); x = x + sum(np.sin(2*np.pi*g*k*t + k*c)*a for k, a in ((1, .8), (2, .62), (3, .42), (4, .3), (5, .2), (6, .13), (8, .07)))
    return filtro(x, 'low', 3400) * ataque(len(t), .018, .05) * (1 + .05*np.sin(2*np.pi*6*t)) * v * .3
def flauta(f, d, v=1):
    t = T(d + .1); vib = 1 + .0055*np.sin(2*np.pi*5.4*t)*np.clip((t - .16)*6, 0, 1); fase = 2*np.pi*f*np.cumsum(vib)/SR
    x = np.sin(fase) + .34*np.sin(2*fase) + .2*np.sin(3*fase) + .06*np.sin(5*fase) + filtro(rng.normal(0, .06, len(t)), 'band', [1200, 5200])
    return x * ataque(len(t), .028, .08) * (.84 + .16*np.exp(-t*4)) * v
def coro(f, d, v=1):
    t = T(d + .5); x = sum(np.sin(2*np.pi*f*2**(c/1200)*t + c) + .3*np.sin(4*np.pi*f*2**(c/1200)*t) for c in (-9, -3, 4, 10)); return x * ataque(len(t), .28, .45) * v * .25
def bombo(v=1): t = T(.34); return np.sin(2*np.pi*(46*t + 86*(1 - np.exp(-t*32))/32)) * np.exp(-t*11) * v * 1.2
def conga(v=1, f=196, seca=0): t = T(.3); x = np.sin(2*np.pi*(f*t + 26*(1 - np.exp(-t*50))/50)) * np.exp(-t*(30 if seca else 12)); x[:500] += rng.normal(0, .35, 500)*np.linspace(1, 0, 500); return x*v
def guiro(largo=0, v=1):
    d = .19 if largo else .07; t = T(d); r = 62 + 50*t/d; x = filtro(rng.normal(0, 1, len(t)), 'band', [3000, 7600]) * (np.sin(2*np.pi*np.cumsum(r)/SR) > -.1); return x*ataque(len(t), .006, .03)*v*.8
def maraca(v=1): t = T(.055); return filtro(rng.normal(0, 1, len(t)), 'high', 6200) * np.exp(-t*62) * ataque(len(t), .006, .01) * v
def clave(v=1): t = T(.09); return (np.sin(2*np.pi*2480*t) + .4*np.sin(2*np.pi*3710*t)) * np.exp(-t*58) * v
def cencerro(v=1): t = T(.2); x = np.sign(np.sin(2*np.pi*560*t)) + np.sign(np.sin(2*np.pi*838*t)); return filtro(x, 'band', [520, 3600]) * np.exp(-t*19) * v * .5
def timbal(v=1, f=330): t = T(.2); return (np.sin(2*np.pi*f*t)*np.exp(-t*20) + filtro(rng.normal(0, .8, len(t)), 'high', 1800)*np.exp(-t*30)) * v
def platillo(v=1, d=.05): t = T(d*3); return filtro(rng.normal(0, 1, len(t)), 'high', 7800) * np.exp(-t/d) * v

class Pista:
    """Mezcla circular: lo que suena pasado el final vuelve al comienzo, así el ciclo no se nota."""
    def __init__(s, bpm, compases): s.b = 60/bpm; s.n = int(round(SR*s.b*4*compases)); s.x = np.zeros((s.n, 2)); s.eco = np.zeros((s.n, 2))
    def pon(s, onda, pulso, pan=0, eco=.12, hum=.004):
        i = int(SR*(pulso*s.b + rng.normal(0, hum) if hum else SR*0 + pulso*s.b)) if hum else int(SR*pulso*s.b)
        k = (np.arange(len(onda)) + i) % s.n; l, r = np.cos((pan + 1)*np.pi/4), np.sin((pan + 1)*np.pi/4)
        np.add.at(s.x[:, 0], k, onda*l); np.add.at(s.x[:, 1], k, onda*r)
        if eco: np.add.at(s.eco[:, 0], k, onda*l*eco); np.add.at(s.eco[:, 1], k, onda*r*eco)
    def cierra(s, nivel=-17.5, sala=1.15):
        t = T(sala); y = s.x.copy()
        for c in (0, 1):
            ir = filtro(rng.normal(0, 1, len(t))*np.exp(-t*5.6), 'low', 5200); ir /= np.sqrt((ir**2).sum()); h = fftconvolve(s.eco[:, c], ir); k = np.arange(len(h)) % s.n; z = np.zeros(s.n); np.add.at(z, k, h); y[:, c] += z
        tri = np.concatenate([y, y, y]); y = np.stack([filtro(tri[:, c], 'high', 38) for c in (0, 1)], 1)[s.n:2*s.n]
        y /= np.sqrt((y**2).mean()) + 1e-9; y *= 10**(nivel/20)
        for _ in range(3): y = np.tanh(y*1.02)/1.02
        p = np.abs(y).max(); return y*min(1, .9/p)
def graba(y, nombre, kbps):
    """Medio segundo repetido a cada lado: el navegador puede empalmar el ciclo aunque el MP3 agregue silencio."""
    e = SR//2; y = np.concatenate([y[-e:], y, y[:e]]); d = os.path.join(os.path.dirname(__file__), '../../public/audio'); os.makedirs(d, exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        wavfile.write(f.name, SR, (y*32767).astype(np.int16)); s = os.path.join(d, nombre + '.mp3'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f.name, '-b:a', f'{kbps}k', '-ac', '2', s], check=True)
    rms = 20*np.log10(np.sqrt((y**2).mean())); print(f'{nombre}: {len(y)/SR - 1:.3f} s de ciclo, RMS {rms:.1f} dB, pico {np.abs(y).max():.2f}, {os.path.getsize(s)//1024} KB')

AC = {'Cmaj9': 'C3 E3 G3 B3 D4', 'Am7': 'A2 G3 C4 E4', 'Dm9': 'D3 F3 A3 C4 E4', 'G13': 'G2 F3 B3 E4', 'Em7': 'E3 G3 B3 D4', 'A7b9': 'A2 G3 C#4 E4 Bb4', 'G7': 'G2 F3 B3 D4', 'C7': 'C3 E3 Bb3 D4', 'Fmaj7': 'F3 A3 C4 E4', 'Fm6': 'F3 Ab3 C4 D4', 'A7': 'A2 G3 C#4 E4', 'Dm7': 'D3 F3 A3 C4', 'C6': 'C3 E3 A3 D4',
      'Dm': 'D3 F3 A3', 'Gm': 'G3 Bb3 D4', 'Bb': 'Bb2 D3 F3', 'F': 'F3 A3 C4', 'C': 'C3 E3 G3'}
def notas(c): return [m(x) for x in AC[c].split()]
def linea(txt):
    """'E5 .5, G5 1, - .5' por compás, separados por |"""
    o = []
    for i, c in enumerate(txt.strip().split('|')):
        p = 0.0
        for q in c.split(','):
            q = q.strip()
            if not q: continue
            n, d = q.split(); d = float(d)
            if n != '-': o.append((i*4 + p, d, m(n)))
            p += d
        assert abs(p - 4) < 1e-6, (i, c, p)
    return o

# ---------- 1. Menú: bossa de la cafetera ----------
def menu():
    P = Pista(98, 16); C = ['Cmaj9', 'Am7', 'Dm9', 'G13', 'Em7', 'A7b9', 'Dm9', 'G7', 'Cmaj9', 'C7', 'Fmaj7', 'Fm6', 'Em7', 'A7', ('Dm7', 'G7'), ('C6', 'G7')]
    for i, c in enumerate(C):
        dos = c if isinstance(c, tuple) else (c, c); b = i*4
        for q, (p, d, k) in enumerate(((0, 1.4, 0), (1.5, .5, 0), (2, 1.4, 1), (3.5, .5, 1))):
            n = notas(dos[k]); r = n[0] - (12 if n[0] > 47 else 0); f = r if q in (0, 1) and dos[0] == dos[1] or dos[0] != dos[1] else r + 7
            P.pon(bajo(hz(f if f > 27 else f + 12), d*P.b, .62 if q % 2 else .82), b + p, 0, .03)
        for p in ((0, 1.5, 3) if i % 2 == 0 else (1, 2.5, 3.5)):
            for j, n in enumerate(notas(dos[0 if p < 2 else 1])[1:]): P.pon(rhodes(hz(n + (12 if n < 55 else 0)), .55, .17), b + p + j*.012, -.35, .2)
        for p in range(8): P.pon(maraca(.17 if p % 2 else .1), b + p*.5, .5, .05)
        for p in ((0, 1.5, 3) if i % 2 == 0 else (1, 2.5)): P.pon(clave(.11), b + p, .3, .25)
        for p, v in ((0, .5), (1.5, .26), (2, .42), (3.5, .26)): P.pon(bombo(v), b + p, 0, 0)
        P.pon(coro(hz(notas(dos[0])[-1]), 3.4*P.b, .11), b, .2, .3)
    mel = linea("""E5 .5, G5 .5, B5 1.5, A5 .5, G5 1 | E5 1.5, C5 .5, E5 1, D5 .5, C5 .5 | D5 .5, F5 .5, A5 1.5, G5 .5, F5 1 | E5 2, D5 .5, B4 .5, D5 1 |
        G5 .5, B5 .5, D6 1.5, B5 .5, G5 1 | C#5 1, E5 .5, G5 .5, Bb5 1, A5 1 | A5 1.5, F5 .5, E5 1, D5 1 | F5 .5, E5 .5, D5 .5, B4 .5, G4 2 |
        E5 .5, G5 .5, B5 1.5, A5 .5, G5 1 | E5 1, G5 .5, Bb5 1, A5 .5, G5 1 | A5 1.5, C6 .5, E6 1, C6 1 | D6 1, C6 .5, Ab5 1.5, F5 1 |
        G5 1, E5 .5, D5 .5, B4 1, D5 1 | C#5 1, E5 1, G5 1, A5 1 | F5 .5, A5 .5, C6 1, B5 .5, A5 .5, G5 .5, F5 .5 | E5 1.5, C5 .5, D5 .5, E5 .5, G5 1""")
    for p, d, n in mel:
        P.pon(marimba(hz(n), d*P.b, .36), p, .12, .22)
        if p >= 32: P.pon(flauta(hz(n), d*P.b*.92, .1), p, -.15, .3)
        elif p % 4 < 2: P.pon(vibra(hz(n + 12), d*P.b, .05), p, -.3, .35)
    graba(P.cierra(-18.5), 'menu', 80)

# ---------- 2. Nave: cumbia espacial, en dos capas ----------
def nave():
    BPM, N = 112, 24; P = Pista(BPM, N); C = ['Dm', 'Dm', 'A7', 'A7', 'A7', 'A7', 'Dm', 'Dm', 'Gm', 'Dm', 'A7', 'Dm', 'Gm', 'Dm', 'A7', 'Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'F', 'A7', 'A7']
    for i, c in enumerate(C):
        b, n = i*4, notas(c); r = n[0] - 12 if n[0] > 45 else n[0]; quinta = r + 7
        for p, f, d, v in ((0, r, 1.5, .95), (2, quinta, .8, .72), (3, r + 12 if i % 2 else quinta, .8, .72)): P.pon(bajo(hz(f), d*P.b, v), b + p, 0, .02)
        for p in range(4):
            for q in n: P.pon(acordeon(hz(q + (12 if q < 55 else 0)), .17, .2), b + p + .5, -.42, .1)
            P.pon(guiro(1, .3), b + p, .45, .06); P.pon(guiro(0, .22), b + p + .5, .45, .06); P.pon(guiro(0, .2), b + p + .75, .45, .06)
        for p, v in ((0, .85), (2, .75)): P.pon(bombo(v), b + p, 0, 0)
        for p, v, f, s in ((1, .3, 262, 1), (2.5, .22, 262, 1), (3, .42, 196, 0), (3.5, .42, 196, 0)): P.pon(conga(v, f, s), b + p, -.3, .12)
        for p in (0, 1, 2, 3): P.pon(cencerro(.13 if p % 2 == 0 else .08), b + p, .25, .1)
    mel = linea("""D5 .5, F5 .5, A5 .5, F5 .5, D5 .5, F5 .5, A5 1 | G5 .5, F5 .5, E5 .5, F5 .5, D5 2 | C#5 .5, E5 .5, G5 .5, E5 .5, C#5 .5, E5 .5, G5 1 | F5 .5, E5 .5, D5 .5, E5 .5, C#5 2 |
        A5 .5, G5 .5, E5 .5, G5 .5, A5 .5, Bb5 .5, A5 1 | G5 .5, F5 .5, E5 .5, D5 .5, C#5 1, E5 1 | D5 .5, F5 .5, A5 .5, D6 1, C6 .5, A5 1 | F5 .5, E5 .5, D5 2, - 1 |
        Bb5 1, A5 .5, G5 .5, Bb5 1, D6 1 | A5 1, F5 .5, D5 .5, A5 2 | G5 1, F5 .5, E5 .5, G5 1, Bb5 1 | A5 .5, G5 .5, F5 .5, E5 .5, D5 2 |
        D6 1, C6 .5, Bb5 .5, D6 1, F6 1 | E6 .5, D6 .5, C6 .5, A5 .5, F5 2 | E5 .5, G5 .5, Bb5 .5, C#6 .5, E6 1, C#6 1 | D6 2, - 2 |
        D6 1.5, C6 .5, Bb5 1, F5 1 | A5 1.5, G5 .5, F5 1, C5 1 | E5 1, G5 1, C6 1, E6 1 | D6 1, A5 1, F5 2 |
        D5 .5, F5 .5, Bb5 1, D6 1, F6 1 | C6 1, A5 1, F5 2 | E5 .5, G5 .5, A5 .5, C#6 .5, E6 2 | G6 .5, F6 .5, E6 .5, D6 .5, C#6 .5, Bb5 .5, A5 .5, G5 .5""")
    for p, d, n in mel:
        b = int(p // 32)
        if b != 1: P.pon(marimba(hz(n), d*P.b, .42), p, .15, .16)
        if b >= 1: P.pon(flauta(hz(n), d*P.b*.9, .17), p, -.12, .24)
        if b == 0 and d >= 1: P.pon(vibra(hz(n + 12), d*P.b, .07), p, .4, .3)
        if b == 2: P.pon(marimba(hz(n - 12), d*P.b, .22), p, -.25, .16)
    graba(P.cierra(-18), 'nave', 80)
    Q = Pista(BPM, N)  # capa de apuro: entra cuando la nave está en problemas
    for i, c in enumerate(C):
        b, n = i*4, notas(c); r = n[0] - 12 if n[0] > 45 else n[0]
        for p in range(16): Q.pon(platillo(.22 if p % 4 == 2 else .11), b + p*.25, .35, .04); Q.pon(bajo(hz(r + 12), .13, .34 if p % 4 == 0 else .22), b + p*.25, -.1, .03)
        for p in ((1.5, 3.25, 3.5, 3.75) if i % 2 else (1.5, 3.5)): Q.pon(timbal(.34, 330 if p < 3.6 else 270), b + p, -.4, .16)
        for p in (0, 1, 2, 3): Q.pon(bombo(.55), b + p, 0, 0)
        for q in n[-2:]:
            t = T(4*Q.b); Q.pon(filtro(sum(np.sin(2*np.pi*hz(q + 12)*k*t)/k for k in range(1, 7)), 'low', 2600)*(.5 + .5*np.sign(np.sin(2*np.pi*(BPM/60*4)*t)))*ataque(len(t), .01, .03)*.075, b, .1, .2)
    graba(Q.cierra(-21), 'apuro', 56)

def cocina():
    """Trote de cocina: bajo que camina, acordeón a contratiempo y percusión de ollas, tabla y cucharas."""
    BPM, N = 126, 24; P = Pista(BPM, N)
    A = {'G': 'G3 B3 D4', 'E7': 'E3 G#3 D4', 'Am': 'A3 C4 E4', 'D7': 'F#3 C4 D4', 'C': 'G3 C4 E4', 'Cm': 'G3 C4 Eb4', 'Em': 'G3 B3 E4', 'B7': 'F#3 A3 D#4', 'A7': 'G3 C#4 E4'}
    B = {'G': 'G2 B2 D3 E3', 'E7': 'E2 G#2 B2 D3', 'Am': 'A2 C3 E3 F#3', 'D7': 'D3 C3 A2 F#2', 'C': 'C3 E3 G3 E3', 'Cm': 'C3 Eb3 G3 Eb3', 'Em': 'E2 G2 B2 E3', 'B7': 'B2 A2 F#2 D#2', 'A7': 'A2 C#3 E3 G3'}
    C = ['G', 'E7', 'Am', 'D7', 'G', 'E7', 'Am', 'D7', 'C', 'Cm', 'G', 'E7', 'Am', 'D7', 'G', 'D7', 'Em', 'B7', 'Em', 'A7', 'C', 'G', 'A7', 'D7']
    for i, c in enumerate(C):
        b = i*4
        for p, q in enumerate(B[c].split()): P.pon(bajo(hz(m(q)), .82*P.b, .92 if p % 2 == 0 else .74), b + p, 0, .02)
        for p in range(4):
            for q in A[c].split(): P.pon(acordeon(hz(m(q) + 12), .13, .17), b + p + .5, -.4, .1)
            P.pon(maraca(.3 if p % 2 else .2), b + p, .4, .05); P.pon(maraca(.24), b + p + .66, .4, .05)
        for p, v in ((0, .82), (2, .7)): P.pon(bombo(v), b + p, 0, 0)
        for p, v in ((1, .3), (3, .32)): P.pon(timbal(v, 250), b + p, .1, .12)          # la tabla de picar
        for p, v in (((0.66, .16), (1.66, .16), (2.66, .16), (3, .2), (3.33, .16), (3.66, .2)) if i % 4 == 3 else ((1.66, .14), (3.66, .16))): P.pon(clave(v), b + p, -.28, .16)  # las cucharas
        P.pon(cencerro(.12), b, .3, .12); P.pon(cencerro(.07), b + 2.66, .3, .12)       # la tapa de la olla
    mel = linea("""D5 .66, E5 .34, G5 1, B5 .66, A5 .34, G5 1 | G#5 .66, F5 .34, E5 1, D5 2 | C5 .66, D5 .34, E5 1, A5 .66, G5 .34, E5 1 | F#5 .66, G5 .34, F#5 .66, E5 .34, D5 1, - 1 |
        D5 .66, E5 .34, G5 1, B5 .66, D6 .34, B5 1 | G#5 1, B5 1, E6 1, D6 1 | C6 .66, B5 .34, A5 .66, G5 .34, E5 1, C5 1 | D5 .66, F#5 .34, A5 1, D5 1, - 1 |
        E6 1, C6 .66, G5 .34, E5 1, G5 1 | Eb6 1, C6 .66, G5 .34, Eb5 1, G5 1 | D6 .66, B5 .34, G5 1, B5 .66, D6 .34, G6 1 | E6 .66, D6 .34, B5 1, G#5 2 |
        A5 .66, B5 .34, C6 1, E6 .66, D6 .34, C6 1 | B5 .66, A5 .34, F#5 1, D5 1, F#5 1 | G5 .66, B5 .34, D6 .66, B5 .34, G5 1, - 1 | A5 .34, B5 .32, C6 .34, D6 1, - 2 |
        E5 1, G5 .66, B5 .34, E6 1, B5 1 | D#6 .66, C6 .34, B5 1, A5 .66, F#5 .34, D#5 1 | E5 1, G5 .66, B5 .34, E6 1, G6 1 | E6 .66, C#6 .34, A5 1, G5 2 |
        E5 .66, G5 .34, C6 1, E6 .66, D6 .34, C6 1 | D6 .66, B5 .34, G5 1, D5 2 | C#5 .66, E5 .34, G5 1, A5 .66, C#6 .34, E6 1 | D6 .34, C6 .32, B5 .34, A5 .66, G5 .34, F#5 1, D5 1""")
    for p, d, n in mel:
        b = int(p // 32)
        if b != 1: P.pon(marimba(hz(n), max(d, .5)*P.b, .4), p, .16, .15)
        if b == 1: P.pon(acordeon(hz(n), d*P.b*.92, .3), p, -.1, .2)
        if b == 2: P.pon(flauta(hz(n), d*P.b*.9, .15), p, -.2, .24)
        if b == 0 and d >= 1: P.pon(vibra(hz(n + 12), d*P.b, .06), p, .42, .3)
        if b == 1: P.pon(marimba(hz(n - 12), d*P.b, .18), p, .3, .16)
    graba(P.cierra(-18), 'cocina', 80)
    Q = Pista(BPM, N)  # la prisa: entra cuando se juntan los pedidos
    for i, c in enumerate(C):
        b = i*4; n = [m(q) for q in A[c].split()]; r = m(B[c].split()[0])
        for p in range(4):
            for u, v in ((0, .13), (.33, .1), (.66, .2)): Q.pon(platillo(v), b + p + u, .35, .04)
            Q.pon(bombo(.5), b + p, 0, 0); Q.pon(bajo(hz(r + 12), .12, .3), b + p + .66, -.1, .03)
            for u in (0, .33, .66): Q.pon(timbal(.2 if u else .3, 420 if p % 2 else 360), b + p + u, -.4, .14)
        for p in (0, 1.66, 3):
            for q in n[-2:]: Q.pon(acordeon(hz(q + 24), .16, .13), b + p, .2, .2)
    graba(Q.cierra(-21), 'prisa', 56)

if __name__ == '__main__':
    import sys
    for f in ([globals()[a] for a in sys.argv[1:]] or [menu, nave, cocina]): f()
