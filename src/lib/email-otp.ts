/**
 * SERVER LIB — Kode OTP 6 digit lewat email.
 *
 * - Kode disimpan sebagai HMAC-SHA256 (bukan teks asli), berlaku 10 menit.
 * - Maksimal 5 kali salah per kode; kirim ulang paling cepat 60 detik, maksimal 5 kode per jam.
 * - Kode lama otomatis tidak berlaku saat kode baru dikirim.
 */
import { createHmac, randomInt, timingSafeEqual } from 'crypto'
import { prisma } from '@/lib/prisma'
import { sendMail } from '@/lib/mailer'
import { siteHost, siteUrl } from '@/lib/site-url'

export type OtpPurpose = 'register' | 'reset'

const TTL_MS = 10 * 60 * 1000
const RESEND_GAP_MS = 60 * 1000
const MAX_PER_HOUR = 5
const MAX_ATTEMPTS = 5

const db = () => prisma

const hashCode = (email: string, purpose: OtpPurpose, code: string) =>
  createHmac('sha256', process.env.NEXTAUTH_SECRET || 'otp')
    .update(`${purpose}:${email}:${code}`)
    .digest('hex')

export class OtpError extends Error {}

const SUBJECT: Record<OtpPurpose, string> = {
  register: 'Kode verifikasi pendaftaran AA Printech',
  reset: 'Kode untuk mengatur ulang password AA Printech',
}

const INTRO: Record<OtpPurpose, string> = {
  register: 'Gunakan kode berikut untuk menyelesaikan pendaftaran akun AA Printech Anda.',
  reset: 'Gunakan kode berikut untuk mengatur ulang password akun AA Printech Anda.',
}

const HEADING: Record<OtpPurpose, string> = {
  register: 'Verifikasi email Anda',
  reset: 'Atur ulang password',
}

export function renderEmail(purpose: OtpPurpose, code: string) {
  const text = `${HEADING[purpose]}\n\n${INTRO[purpose]}\n\nKode: ${code}\n\nKode berlaku 10 menit. Jangan berikan kode ini kepada siapa pun, termasuk yang mengaku dari AA Printech.\nAbaikan email ini jika Anda tidak memintanya.\n\n— AA Printech`
  const digits = code.split('').map((d) =>
    `<td style="width:44px;height:56px;background:#FFF7DB;border:1px solid #E9C766;border-radius:10px;font-family:Arial,Helvetica,sans-serif;font-size:28px;font-weight:bold;color:#2A1A08;text-align:center;vertical-align:middle">${d}</td>`,
  ).join('<td style="width:8px;font-size:0;line-height:0">&nbsp;</td>')
  // Semua padding di <td> (bukan di <table>/<div>) agar tampil sama di Gmail, Outlook & webmail cPanel
  const html = `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${SUBJECT[purpose]}</title></head>
<body style="margin:0;padding:0;background:#F6EFD9;-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">Kode Anda: ${code} — berlaku 10 menit.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F6EFD9">
<tr><td align="center" style="padding:32px 12px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:480px;background:#FFFFFF;border-radius:18px;overflow:hidden;box-shadow:0 8px 30px rgba(58,37,8,0.10)">
    <tr><td align="center" style="background:#2A1A08;background-image:linear-gradient(135deg,#3A2508,#1E1305);padding:26px 24px">
      <span style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:bold;letter-spacing:3px;color:#E2B21C">AA PRINTECH</span><br>
      <span style="font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:1px;color:#CBB78F">Undangan Digital</span>
    </td></tr>
    <tr><td style="padding:32px 32px 8px 32px;font-family:Arial,Helvetica,sans-serif;color:#3A2508">
      <h1 style="margin:0 0 12px 0;font-size:21px;line-height:1.3;color:#2A1A08">${HEADING[purpose]}</h1>
      <p style="margin:0;font-size:15px;line-height:1.6;color:#5C4A30">${INTRO[purpose]}</p>
    </td></tr>
    <tr><td align="center" style="padding:24px 16px">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>${digits}</tr></table>
      <p style="margin:12px 0 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#8A7552">Berlaku <b style="color:#3A2508">10 menit</b></p>
    </td></tr>
    <tr><td style="padding:0 32px 28px 32px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="background:#FBF5E6;border-left:3px solid #E2B21C;border-radius:8px;padding:14px 16px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.55;color:#5C4A30">
          Jangan berikan kode ini kepada siapa pun, termasuk yang mengaku dari AA Printech. Abaikan email ini jika Anda tidak memintanya.
        </td>
      </tr></table>
    </td></tr>
    <tr><td align="center" style="border-top:1px solid #F0E6CC;padding:18px 24px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#A08C68">
      Email otomatis dari AA Printech — mohon tidak membalas email ini.<br>
      <a href="${siteUrl()}" style="color:#A6720F;text-decoration:none">${siteHost()}</a>
    </td></tr>
  </table>
</td></tr>
</table>
</body></html>`
  return { text, html }
}

/** Buat & kirim kode baru. Melempar OtpError dengan pesan yang aman ditampilkan. */
export async function issueOtp(emailRaw: string, purpose: OtpPurpose): Promise<void> {
  const email = emailRaw.trim().toLowerCase()
  const now = Date.now()

  const recent = await db().emailOtp.findMany({
    where: { email, purpose, createdAt: { gt: new Date(now - 60 * 60 * 1000) } },
    orderBy: { createdAt: 'desc' },
    select: { createdAt: true },
  })
  if (recent[0] && now - new Date(recent[0].createdAt).getTime() < RESEND_GAP_MS) {
    const wait = Math.ceil((RESEND_GAP_MS - (now - new Date(recent[0].createdAt).getTime())) / 1000)
    throw new OtpError(`Tunggu ${wait} detik sebelum meminta kode baru.`)
  }
  if (recent.length >= MAX_PER_HOUR) throw new OtpError('Terlalu banyak permintaan kode. Coba lagi dalam 1 jam.')

  const code = String(randomInt(0, 1_000_000)).padStart(6, '0')

  // Kode lama untuk email & tujuan yang sama tidak berlaku lagi
  await db().emailOtp.updateMany({ where: { email, purpose, consumedAt: null }, data: { consumedAt: new Date() } })
  const row = await db().emailOtp.create({
    data: { email, purpose, codeHash: hashCode(email, purpose, code), expiresAt: new Date(now + TTL_MS) },
  })

  try {
    await sendMail({ to: email, subject: SUBJECT[purpose], ...renderEmail(purpose, code) })
  } catch (err) {
    console.error('[email-otp] gagal mengirim email:', err)
    await db().emailOtp.delete({ where: { id: row.id } }).catch(() => {})
    throw new OtpError('Email kode verifikasi gagal dikirim. Periksa alamat email atau coba lagi nanti.')
  }
}

/** Cocokkan kode. Sekali berhasil, kode langsung tidak berlaku lagi. */
export async function verifyOtp(emailRaw: string, purpose: OtpPurpose, codeRaw: string): Promise<void> {
  const email = emailRaw.trim().toLowerCase()
  const code = codeRaw.replace(/\D/g, '')
  const otp = await db().emailOtp.findFirst({
    where: { email, purpose, consumedAt: null },
    orderBy: { createdAt: 'desc' },
  })
  if (!otp || new Date(otp.expiresAt).getTime() < Date.now()) {
    throw new OtpError('Kode sudah kedaluwarsa. Minta kode baru.')
  }
  if (otp.attempts >= MAX_ATTEMPTS) throw new OtpError('Terlalu banyak percobaan salah. Minta kode baru.')

  const expected = Buffer.from(otp.codeHash, 'hex')
  const actual = Buffer.from(hashCode(email, purpose, code), 'hex')
  if (code.length !== 6 || !timingSafeEqual(expected, actual)) {
    await db().emailOtp.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } })
    const left = MAX_ATTEMPTS - otp.attempts - 1
    throw new OtpError(left > 0 ? `Kode salah. Sisa ${left} percobaan.` : 'Kode salah. Minta kode baru.')
  }

  // updateMany + syarat consumedAt null: kode tidak bisa dipakai dua kali walau dikirim bersamaan
  const used = await db().emailOtp.updateMany({ where: { id: otp.id, consumedAt: null }, data: { consumedAt: new Date() } })
  if (used.count !== 1) throw new OtpError('Kode sudah dipakai. Minta kode baru.')
}
