/**
 * SERVER LIB — Kirim email lewat SMTP (mis. noreply@aaprintech.com di mail.aaprintech.com).
 *
 * Env: SMTP_HOST, SMTP_PORT (465 = SSL), SMTP_USER, SMTP_PASS, MAIL_FROM (opsional).
 */
import nodemailer, { type Transporter } from 'nodemailer'

let transporter: Transporter | null = null

export const mailerConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)

function getTransporter(): Transporter {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 465)
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    })
  }
  return transporter
}

export async function sendMail(opts: { to: string; subject: string; text: string; html: string }) {
  if (!mailerConfigured()) throw new Error('SMTP belum dikonfigurasi (SMTP_HOST/SMTP_USER/SMTP_PASS).')
  const from = process.env.MAIL_FROM || `AA Printech <${process.env.SMTP_USER}>`
  await getTransporter().sendMail({ from, ...opts })
}
