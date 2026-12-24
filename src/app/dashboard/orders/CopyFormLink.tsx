'use client'
import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAlert } from '@/presentation/components/ui/AlertProvider'

export function CopyFormLink({ path }: { path: string }) {
  const { showAlert } = useAlert()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    const url = `${window.location.origin}${path}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      showAlert('Belum tersalin', `Browser menolak menyalin. Salin manual: ${url}`, 'error')
    }
  }
  return <Button onClick={copy}>{copied ? <Check /> : <Copy />} {copied ? 'Tersalin' : 'Salin tautan form'}</Button>
}
