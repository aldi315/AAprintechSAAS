/** Batas unggah foto 5MB, sedangkan foto dari HP sering lebih besar: kecilkan dulu di browser. */
const MAX_SIDE = 2000
const KEEP_BELOW = 1.5 * 1024 * 1024

export async function shrinkPhoto(file: File): Promise<File> {
  // GIF bisa bergerak, jadi tidak digambar ulang
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.size <= KEEP_BELOW) return file
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    // JPEG tidak mengenal latar transparan
    const type = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp'
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.85))
    return blob && blob.size < file.size ? new File([blob], file.name, { type: blob.type }) : file
  } catch {
    return file
  }
}
