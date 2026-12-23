import { describe, expect, it } from 'vitest'
import { clearAttempts, clientIp, refundAttempt, takeAttempt } from '@/lib/rate-limit'

describe('rate-limit', () => {
  it('menolak setelah batas habis dan membuka lagi setelah 15 menit', () => {
    const rules = [{ key: 't1', max: 2 }]
    expect(takeAttempt(rules, 0)).toBe(true)
    expect(takeAttempt(rules, 0)).toBe(true)
    expect(takeAttempt(rules, 0)).toBe(false)
    expect(takeAttempt(rules, 15 * 60 * 1000)).toBe(true)
  })

  it('percobaan yang ditolak tidak menambah hitungan batas lain', () => {
    expect(takeAttempt([{ key: 't2a', max: 1 }, { key: 't2b', max: 2 }])).toBe(true)
    expect(takeAttempt([{ key: 't2a', max: 1 }, { key: 't2b', max: 2 }])).toBe(false)
    expect(takeAttempt([{ key: 't2b', max: 2 }])).toBe(true)
  })

  it('refund dan clear mengembalikan jatah', () => {
    const rules = [{ key: 't3', max: 1 }]
    takeAttempt(rules)
    refundAttempt(rules)
    expect(takeAttempt(rules)).toBe(true)
    clearAttempts(['t3'])
    expect(takeAttempt(rules)).toBe(true)
  })

  it('memakai IP yang ditulis proxy, bukan yang dikirim pengunjung', () => {
    expect(clientIp('1.1.1.1, 9.9.9.9')).toBe('9.9.9.9')
    expect(clientIp(undefined)).toBe('unknown')
  })
})
