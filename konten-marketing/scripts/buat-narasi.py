"""Voice over video tutorial, dengan suara AI bahasa Indonesia dari layanan online Microsoft Edge.

Jalankan dari folder konten-marketing (butuh internet, ffmpeg, dan `pip install edge-tts`):
    python scripts/buat-narasi.py          # suara laki-laki multibahasa (Andrew)
    python scripts/buat-narasi.py gadis    # suara perempuan Indonesia
    python scripts/buat-narasi.py ardi     # suara laki-laki Indonesia

Teks di bawah dikirim ke server Microsoft. Hasilnya public/tutorial/narasi/<bagian>.mp3 dan
src/tutorial/narasi.ts (lama tiap rekaman, dipakai video untuk menyesuaikan durasi).
"""
import asyncio
import os
import subprocess
import sys

import edge_tts

VOICES = {
    'andrew': 'en-US-AndrewMultilingualNeural',
    'gadis': 'id-ID-GadisNeural',
    'ardi': 'id-ID-ArdiNeural',
}

# Ejaan sengaja mengikuti bunyi ucapannya ("A A Printek", "kris", "templet")
LINES = {
    'intro': 'Mau bikin undangan digital sendiri? Begini caranya.',
    'Daftar': 'Buka undangan titik A A Printek titik com, lalu buat akun gratis.',
    'Data': 'Pilih jenis acara, lalu isi nama mempelai.',
    'Template': 'Pilih templet yang kamu suka. Ada lebih dari seratus lima puluh pilihan.',
    'Fitur': 'Tambahkan Q R check-in atau filter selfie. Totalnya langsung terhitung.',
    'Desain': 'Sekarang desain sendiri. Ubah tulisannya, atur bagian yang ditampilkan, dan lihat hasilnya langsung.',
    'Bayar': 'Sudah pas? Bayar pakai kris, kirim bukti bayarnya, lalu tunggu admin memeriksa.',
    'Terbit': 'Setelah lunas, terbitkan. Undanganmu siap dibagikan.',
    'tamu': 'Setiap tamu menerima undangan dengan namanya sendiri.',
    'penutup': 'Mulai tiga puluh ribu rupiah. Buat undanganmu sekarang di A A Printek.',
}

OUT = 'public/tutorial/narasi'
# Buang hening di awal dan akhir, lalu samakan kerasnya
TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB'
FILTER = f'{TRIM},areverse,{TRIM},areverse,loudnorm=I=-16:TP=-1.5,aresample=44100'


async def main():
    voice = VOICES[sys.argv[1] if len(sys.argv) > 1 else 'andrew']
    os.makedirs(OUT, exist_ok=True)
    seconds = {}
    for name, text in LINES.items():
        raw, path = f'{OUT}/{name}.raw.mp3', f'{OUT}/{name}.mp3'
        await edge_tts.Communicate(text, voice).save(raw)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', FILTER, '-b:a', '128k', path], check=True)
        os.remove(raw)
        probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                               check=True, capture_output=True, text=True)
        seconds[name] = round(float(probe.stdout), 2)
        print(f'{name:9} {seconds[name]:5.2f} dtk')

    with open('src/tutorial/narasi.ts', 'w', encoding='utf-8', newline='\n') as f:
        f.write('// Dibuat oleh scripts/buat-narasi.py; jangan diubah manual.\n')
        f.write('export const NARRATION = {\n')
        f.writelines(f'  {name}: {value},\n' for name, value in seconds.items())
        f.write('} as const\n')


asyncio.run(main())
