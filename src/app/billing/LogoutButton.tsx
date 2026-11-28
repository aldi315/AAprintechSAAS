'use client'
import { signOut } from 'next-auth/react'

export function LogoutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: '/login' })}
      className="rounded-full border border-[#3A2508]/20 px-4 py-2 text-sm font-medium text-[#3A2508] transition-colors hover:border-[#3A2508]"
    >
      Keluar
    </button>
  )
}
