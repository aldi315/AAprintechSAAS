/** Konstanta upload media yang aman dipakai di komponen client */
export const AUDIO_EXTS = ['mp3', 'm4a', 'ogg', 'wav']
export const isAudioUrl = (url: string) => AUDIO_EXTS.includes(url.split('?')[0].split('.').pop()?.toLowerCase() ?? '')

export const isVideoUrl = (url: string) => /\.mp4$/i.test(url.split('?')[0])

export const AUDIO_ACCEPT = 'audio/mpeg,audio/mp4,audio/x-m4a,audio/ogg,audio/wav,.mp3,.m4a,.ogg,.wav'
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif'
export const MEDIA_ACCEPT = `${IMAGE_ACCEPT},${AUDIO_ACCEPT}`
