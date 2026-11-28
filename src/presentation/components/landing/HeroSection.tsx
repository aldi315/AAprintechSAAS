'use client'
import { useState } from 'react'
import Link from 'next/link'
import { InvitationPreview } from './InvitationPreview'
import { SparklePattern, Glow } from './Patterns'

const inputClass =
  'w-full rounded-xl border border-[#3A2508]/20 bg-white px-4 py-3 text-[15px] text-[#22180A] placeholder:text-[#9A8A6E] outline-none focus:border-[#3A2508] focus:ring-2 focus:ring-[#3A2508]/15'

export function HeroSection() {
  const [groom, setGroom] = useState('')
  const [bride, setBride] = useState('')
  const [guest, setGuest] = useState('')

  return (
    <section className="relative overflow-hidden bg-[radial-gradient(ellipse_70%_60%_at_0%_100%,#FFD9B5_0%,transparent_60%),linear-gradient(170deg,#FFFBEF_0%,#FFF3CF_55%,#FFE7A8_100%)] pb-20 pt-28 lg:pb-28 lg:pt-36">
      <SparklePattern id="sparkle-hero" color="#D4A017" opacity={0.5} className="[mask-image:radial-gradient(ellipse_60%_70%_at_85%_40%,black,transparent)]" />
      <Glow color="rgba(255,206,84,0.55)" className="-right-32 -top-40 h-[620px] w-[620px]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-4 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
        <div>
          <h1 className="max-w-[18ch] text-balance text-[2.5rem] font-extrabold leading-[1.05] tracking-[-0.03em] text-[#3A2508] sm:text-6xl bg-gradient-to-br from-[#2E1D08] via-[#6B4310] to-[#B8860B] bg-clip-text [-webkit-text-fill-color:transparent] lg:text-[4.25rem]">
            Kabar bahagia, sampai ke setiap nama.
          </h1>
          <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-[#5A4A33]">
            Buat undangan pernikahan digital, kirim tautan dengan nama setiap tamu, lalu pantau RSVP dan check-in QR dari satu dashboard.
          </p>

          <div className="mt-10 max-w-xl rounded-2xl border border-[#3A2508]/10 bg-white/60 p-5 sm:p-6">
            <p className="text-sm font-medium text-[#3A2508]">Coba dengan nama kalian</p>
            <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              <label className="sr-only" htmlFor="hero-groom">Nama mempelai pria</label>
              <input id="hero-groom" className={inputClass} placeholder="Raka" maxLength={18} value={groom} onChange={(e) => setGroom(e.target.value)} />
              <span className="text-2xl font-bold text-[#E2B21C]" aria-hidden="true">&amp;</span>
              <label className="sr-only" htmlFor="hero-bride">Nama mempelai wanita</label>
              <input id="hero-bride" className={inputClass} placeholder="Ayu" maxLength={18} value={bride} onChange={(e) => setBride(e.target.value)} />
            </div>
            <label className="mt-3 block" htmlFor="hero-guest">
              <span className="sr-only">Nama tamu</span>
              <input id="hero-guest" className={inputClass} placeholder="Nama tamu, misalnya Budi Santoso" maxLength={32} value={guest} onChange={(e) => setGuest(e.target.value)} />
            </label>
            <p className="mt-3 text-xs leading-relaxed text-[#6B5A40]">
              Setiap tamu mendapat tautan sendiri, jadi nama mereka langsung tampil di sampul undangan.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <Link
              href="/register"
              className="rounded-full bg-gradient-to-b from-[#F2CF2E] to-[#D49B16] px-7 py-3.5 text-center font-semibold text-[#24170A] shadow-[inset_0_-2px_0_rgba(122,78,26,0.35)] hover:brightness-105 transition"
            >
              Buat undangan gratis
            </Link>
            <Link href="#template" className="text-center font-medium text-[#3A2508] underline decoration-[#E2B21C] decoration-2 underline-offset-[6px] hover:decoration-[#3A2508]">
              Lihat template
            </Link>
          </div>
        </div>

        <div className="pb-4" aria-label="Pratinjau undangan">
          <InvitationPreview groom={groom} bride={bride} guest={guest} />
        </div>
      </div>
    </section>
  )
}
