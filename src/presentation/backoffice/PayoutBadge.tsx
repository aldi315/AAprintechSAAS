const STATUS = {
  PENDING: ['Diproses', 'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300'],
  PAID: ['Sudah ditransfer', 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'],
  REJECTED: ['Ditolak', 'bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300'],
} as const

export function PayoutBadge({ status }: { status: keyof typeof STATUS }) {
  const [label, tone] = STATUS[status]
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${tone}`}>{label}</span>
}
