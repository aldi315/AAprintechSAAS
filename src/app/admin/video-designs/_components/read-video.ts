/** Baca ukuran, durasi, dan satu gambar dari video di browser admin */

const once = (video: HTMLVideoElement, event: string) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Video terlalu lama dibuka. Coba lagi.')), 20_000)
    video.addEventListener(event, () => { clearTimeout(timer); resolve() }, { once: true })
    video.addEventListener('error', () => { clearTimeout(timer); reject(new Error(UNREADABLE)) }, { once: true })
  })

const UNREADABLE = 'Video tidak bisa diputar di browser. Simpan ulang sebagai MP4 (H.264), lalu unggah lagi.'

/** Gambar yang sedang tampil di pemutar, sebagai file JPG */
export async function grabFrame(video: HTMLVideoElement): Promise<File> {
  const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(video.videoWidth * scale)
  canvas.height = Math.round(video.videoHeight * scale)
  canvas.getContext('2d')!.drawImage(video, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.85))
  if (!blob) throw new Error('Gambar sampul gagal diambil dari video. Unggah gambar sendiri.')
  return new File([blob], 'sampul.jpg', { type: 'image/jpeg' })
}

export async function readVideo(url: string) {
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  const ready = once(video, 'loadeddata')
  video.src = url
  try {
    await ready
    // Video dengan codec yang tidak didukung tetap "terbuka", tetapi tanpa gambar
    if (!video.videoWidth || !Number.isFinite(video.duration)) throw new Error(UNREADABLE)
    // Awal video sering masih gelap, jadi sampul diambil sedikit setelahnya
    const seeked = once(video, 'seeked')
    video.currentTime = Math.min(3, video.duration / 3)
    await seeked
    return { width: video.videoWidth, height: video.videoHeight, duration: Math.max(1, Math.round(video.duration)), cover: await grabFrame(video) }
  } finally {
    video.removeAttribute('src')
    video.load()
  }
}

/** fetch() tidak memberi kemajuan unggahan, jadi dipakai XMLHttpRequest */
export function sendVideo(file: File, onProgress: (percent: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/admin/video')
    xhr.setRequestHeader('Content-Type', 'application/octet-stream')
    xhr.responseType = 'json'
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)) }
    xhr.onload = () => xhr.response?.success ? resolve(xhr.response.url) : reject(new Error(xhr.response?.error ?? 'Video gagal diunggah. Coba lagi.'))
    xhr.onerror = () => reject(new Error('Koneksi terputus saat mengunggah. Coba lagi.'))
    xhr.send(file)
  })
}
