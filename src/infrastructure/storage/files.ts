import { mkdir, readdir, stat, unlink, writeFile } from 'fs/promises'
import path from 'path'
import {
  DeleteObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'

/**
 * Penyimpanan file upload (gambar template, media library).
 *
 * - S3_ENDPOINT diisi  → disimpan ke bucket S3-compatible (Garage di VPS).
 * - S3_ENDPOINT kosong → disimpan ke folder lokal (default public/uploads),
 *   cocok untuk development.
 */

export interface StoredFile {
  name: string
  url: string
  size: number
  modified: Date
}

const S3_ENDPOINT = process.env.S3_ENDPOINT
const S3_BUCKET = process.env.S3_BUCKET ?? 'aaprintech'
// URL publik bucket, mis. https://files.nextgeneration.id/aaprintech
const S3_PUBLIC_URL = (process.env.S3_PUBLIC_URL ?? '').replace(/\/+$/, '')

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), 'public', 'uploads')
const UPLOAD_PUBLIC_URL = (process.env.UPLOAD_PUBLIC_URL || '/uploads').replace(/\/+$/, '')

const s3 = S3_ENDPOINT
  ? new S3Client({
      endpoint: S3_ENDPOINT,
      region: process.env.S3_REGION ?? 'garage',
      forcePathStyle: true,
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID!,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
      },
    })
  : null

// basename() mencegah path traversal (../) dari nama file input user.
const safeName = (filename: string) => path.basename(filename)

/** Nilai kolom Media.provider untuk file yang disimpan lewat modul ini */
export const STORAGE_PROVIDER = s3 ? 's3' : 'local'

/** Nama file dari URL publik yang dihasilkan saveFile (untuk deleteFile) */
export const filenameFromUrl = (url: string) => safeName(decodeURIComponent(url.split('?')[0]))

const publicUrl = (filename: string) =>
  s3 ? `${S3_PUBLIC_URL}/${filename}` : `${UPLOAD_PUBLIC_URL}/${filename}`

export async function saveFile(filename: string, body: Buffer, contentType?: string) {
  const name = safeName(filename)
  if (s3) {
    await s3.send(new PutObjectCommand({ Bucket: S3_BUCKET, Key: name, Body: body, ContentType: contentType }))
  } else {
    await mkdir(UPLOAD_DIR, { recursive: true })
    await writeFile(path.join(UPLOAD_DIR, name), body)
  }
  return publicUrl(name)
}

export async function listFiles(): Promise<StoredFile[]> {
  if (s3) {
    const files: StoredFile[] = []
    let token: string | undefined
    do {
      const res = await s3.send(new ListObjectsV2Command({ Bucket: S3_BUCKET, ContinuationToken: token }))
      for (const obj of res.Contents ?? []) {
        // Hanya file di root bucket; subfolder (mis. _test/) dilewati.
        if (!obj.Key || obj.Key.includes('/')) continue
        files.push({ name: obj.Key, url: publicUrl(obj.Key), size: obj.Size ?? 0, modified: obj.LastModified ?? new Date(0) })
      }
      token = res.NextContinuationToken
    } while (token)
    return files
  }

  await mkdir(UPLOAD_DIR, { recursive: true })
  const names = await readdir(UPLOAD_DIR)
  return Promise.all(
    names.map(async (name) => {
      const s = await stat(path.join(UPLOAD_DIR, name))
      return { name, url: publicUrl(name), size: s.size, modified: s.mtime }
    })
  )
}

export async function deleteFile(filename: string) {
  const name = safeName(filename)
  if (s3) {
    await s3.send(new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: name }))
  } else {
    await unlink(path.join(UPLOAD_DIR, name))
  }
}
