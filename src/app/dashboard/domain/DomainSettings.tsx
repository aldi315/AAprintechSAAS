'use client'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Copy, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { checkDomainDnsAction, removeCustomDomainAction, saveCustomDomainAction } from './_actions/domain.actions'

interface Props {
  slug: string
  customDomain: string | null
  rootDomain: string
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(value).then(() => {
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        })
      }}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
      aria-label={copied ? 'Tersalin' : `Salin ${value}`}
    >
      {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
    </button>
  )
}

export function DomainSettings({ slug, customDomain, rootDomain }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [domain, setDomain] = useState('')
  const [error, setError] = useState('')
  const [dnsResult, setDnsResult] = useState<{ connected: boolean; detail: string } | null>(null)
  const subdomain = `${slug}.${rootDomain}`

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    startTransition(async () => {
      const result = await saveCustomDomainAction(domain)
      if (!result.success) {
        setError(result.error ?? 'Domain gagal disimpan.')
        return
      }
      setDomain('')
      setDnsResult(null)
      router.refresh()
    })
  }

  const remove = () => {
    startTransition(async () => {
      await removeCustomDomainAction()
      setDnsResult(null)
      router.refresh()
    })
  }

  const check = () => {
    startTransition(async () => {
      setDnsResult(await checkDomainDnsAction())
    })
  }

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <h2 className="font-semibold text-foreground">Subdomain bawaan</h2>
        <p className="mt-1 text-sm text-muted-foreground">Langsung aktif sejak akun dibuat.</p>
        <div className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-muted px-4 py-2.5">
          <span className="truncate font-mono text-sm text-foreground">{subdomain}</span>
          <CopyButton value={subdomain} />
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <h2 className="font-semibold text-foreground">Domain sendiri</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Pakai domain milik Anda, misalnya undangan.namabisnis.com.
        </p>

        {customDomain ? (
          <div className="mt-5 space-y-5">
            <div className="flex items-center justify-between gap-3 rounded-lg bg-muted px-4 py-2.5">
              <span className="truncate font-mono text-sm text-foreground">{customDomain}</span>
              <Button variant="ghost" size="sm" onClick={remove} disabled={isPending} className="text-destructive hover:text-destructive">
                Hapus
              </Button>
            </div>

            <div>
              <p className="text-sm font-medium text-foreground">Tambahkan record ini di pengelola DNS domain Anda</p>
              <div className="mt-3 overflow-hidden rounded-lg border border-border text-sm">
                <div className="grid grid-cols-[5rem_1fr] border-b border-border bg-muted/60 px-4 py-2 text-xs font-medium text-muted-foreground sm:grid-cols-[5rem_1fr_1fr]">
                  <span>Tipe</span>
                  <span className="hidden sm:block">Nama</span>
                  <span>Tujuan</span>
                </div>
                <div className="grid grid-cols-[5rem_1fr] items-center px-4 py-2 sm:grid-cols-[5rem_1fr_1fr]">
                  <span className="font-mono">CNAME</span>
                  <span className="hidden truncate font-mono sm:block">{customDomain}</span>
                  <span className="flex min-w-0 items-center justify-between gap-2 font-mono">
                    <span className="truncate">{rootDomain}</span>
                    <CopyButton value={rootDomain} />
                  </span>
                </div>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Perubahan DNS biasanya aktif dalam beberapa menit, tetapi bisa memerlukan waktu hingga 24 jam.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline" onClick={check} disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Cek koneksi DNS
              </Button>
              {dnsResult && (
                <p role="status" className={`text-sm ${dnsResult.connected ? 'text-emerald-600' : 'text-amber-700 dark:text-amber-400'}`}>
                  {dnsResult.connected ? 'Terhubung. ' : 'Belum terhubung. '}
                  {dnsResult.detail}
                </p>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={save} className="mt-5 space-y-3">
            <Label htmlFor="customDomain">Nama domain</Label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                id="customDomain"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="undangan.namabisnis.com"
                aria-invalid={!!error}
                className="sm:flex-1"
              />
              <Button type="submit" disabled={isPending || !domain.trim()}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Simpan domain
              </Button>
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </form>
        )}
      </section>
    </div>
  )
}
