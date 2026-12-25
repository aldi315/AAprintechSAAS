"""Musik latar orisinal untuk video status (bebas royalti karena dibuat sendiri).

Jalankan dari folder konten-marketing (butuh numpy dan ffmpeg):
    python scripts/buat-musik.py                                  # video status, 29 dtk
    python scripts/buat-musik.py 90 public/tutorial/musik.mp3     # video tutorial
"""
import os
import subprocess
import sys
import wave

import numpy as np

SR = 44100
BPM = 96
BEAT = 60 / BPM
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 29.0
OUT = sys.argv[2] if len(sys.argv) > 2 else 'public/undangan/musik.mp3'

# C - G - Am - F, satu akor per 4 ketuk
CHORDS = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]
ARP = [0, 1, 2, 3, 2, 1, 2, 1]  # 3 = nada dasar satu oktaf di atas

mix = np.zeros(int(SR * (DUR + 2)))


def freq(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def add(start, signal, gain):
    i = int(start * SR)
    j = min(i + len(signal), len(mix))
    if j > i:
        mix[i:j] += gain * signal[: j - i]


def time(seconds):
    return np.arange(int(seconds * SR)) / SR


def pluck(midi):
    t = time(1.2)
    f = freq(midi)
    tone = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (3.5 + 2.5 * h)) / h**1.4 for h in range(1, 6))
    return tone * np.minimum(1, t / 0.004)


def pad(midi, length):
    t = time(length)
    f = freq(midi)
    tone = sum(np.sin(2 * np.pi * f * d * t) for d in (0.997, 1.0, 1.003)) / 3
    return tone * np.minimum(1, t / 0.6) * np.minimum(1, (length - t) / 0.6)


def bell(midi):
    t = time(1.6)
    f = freq(midi)
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * np.exp(-t * 2.6)


def kick():
    t = time(0.25)
    return np.sin(2 * np.pi * (48 * t + 4 * (1 - np.exp(-t * 30)))) * np.exp(-t * 16)


def shaker(rng):
    t = time(0.09)
    noise = np.diff(rng.standard_normal(len(t) + 1))  # desis frekuensi tinggi
    return noise * np.exp(-t * 45)


rng = np.random.default_rng(7)
bar = 4 * BEAT
for b in range(int(DUR / bar) + 1):
    chord = CHORDS[b % len(CHORDS)]
    start = b * bar
    for note in chord:
        add(start, pad(note, bar + 0.3), 0.07)
    add(start, pad(chord[0] - 12, bar), 0.13)  # bas
    notes = chord + [chord[0] + 12]
    for k in range(8):
        add(start + k * BEAT / 2, pluck(notes[ARP[k]] + 12), 0.16 if k % 2 == 0 else 0.11)
    if b % 2 == 1:
        add(start, bell(chord[2] + 24), 0.06)
    if b >= 1:  # ritme masuk setelah pembuka
        for k in range(4):
            if k % 2 == 0:
                add(start + k * BEAT, kick(), 0.30)
            add(start + (k + 0.5) * BEAT, shaker(rng), 0.035)

# gema tipis
delay = int(SR * BEAT * 0.75)
echo = mix.copy()
echo[delay:] += 0.22 * mix[:-delay]

out = echo[: int(SR * DUR)]
fade_in, fade_out = int(SR * 0.05), int(SR * 2.0)
out[:fade_in] *= np.linspace(0, 1, fade_in)
out[-fade_out:] *= np.linspace(1, 0, fade_out)
out *= 0.85 / np.max(np.abs(out))

os.makedirs(os.path.dirname(OUT), exist_ok=True)
wav_path = OUT + '.wav'
with wave.open(wav_path, 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((out * 32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav_path, '-b:a', '160k', OUT], check=True)
os.remove(wav_path)
print(OUT)
