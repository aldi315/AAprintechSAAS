'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { Logo } from './Logo'

const allLinks = [
  { href: '/#layanan', label: 'Layanan' },
  { href: '/#cara-kerja', label: 'Cara kerja' },
  { href: '/#fitur', label: 'Fitur' },
  { href: '/#template', label: 'Template' },
  { href: '/#harga', label: 'Harga' },
  { href: '/undangan-cetak', label: 'Undangan cetak' },
  { href: '/undangan-video', label: 'Undangan video' },
  { href: '/filter-selfie', label: 'Filter Selfie' },
]

export function HeaderMenu({ showVideo }: { showVideo: boolean }) {
  const links = allLinks.filter((l) => showVideo || l.href !== '/undangan-video')
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    handleScroll()
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        isScrolled || mobileMenuOpen
          ? 'bg-[#FFF7DB]/90 backdrop-blur-md border-b border-[#3A2508]/10'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-6 xl:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="whitespace-nowrap text-sm text-[#4A3A22] hover:text-[#3A2508] transition-colors">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-5 xl:flex">
          <Link href="/login" className="text-sm font-medium text-[#3A2508] hover:underline underline-offset-4">
            Masuk
          </Link>
          <Link
            href="/register"
            className="rounded-full bg-gradient-to-b from-[#F2CF2E] to-[#D49B16] px-5 py-2.5 text-sm font-semibold text-[#24170A] shadow-[inset_0_-2px_0_rgba(122,78,26,0.35)] hover:brightness-105 transition"
          >
            Buat undangan
          </Link>
        </div>

        <button
          className="rounded p-1 text-[#3A2508] xl:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="flex flex-col gap-1 border-t border-[#3A2508]/10 bg-[#FFF7DB] px-4 pb-6 pt-3 xl:hidden">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="py-2 text-[#3A2508]" onClick={() => setMobileMenuOpen(false)}>
              {l.label}
            </Link>
          ))}
          <div className="mt-3 flex gap-3">
            <Link href="/login" className="flex-1 rounded-full border border-[#3A2508]/25 py-3 text-center font-medium text-[#3A2508]">
              Masuk
            </Link>
            <Link href="/register" className="flex-1 rounded-full bg-gradient-to-b from-[#F2CF2E] to-[#D49B16] py-3 text-center font-semibold text-[#24170A]">
              Buat undangan
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
