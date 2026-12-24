import { describe, expect, it } from 'vitest'
import { accountNumberError, cleanAccountNumber } from '@/lib/bank-transfer.shared'

const check = (raw: string) => accountNumberError(cleanAccountNumber(raw))

describe('nomor rekening', () => {
  it('menerima nomor hasil salin dengan karakter tak terlihat, spasi khusus, dan tanda hubung lain', () => {
    expect(cleanAccountNumber('\u202A123\u00A0456\u20137890\u202C\n')).toBe('123 456-7890')
    for (const raw of ['1234567890', ' 123-456.7890 ', '\u200B1234567890', '123\u2011456\u202F7890']) expect(check(raw)).toBeNull()
  })

  it('menjelaskan kesalahannya', () => {
    expect(check('  ')).toContain('wajib diisi')
    expect(check('No 12345')).toContain('N o')
    expect(check('+62812345678')).toContain('+')
    expect(check('12-3')).toContain('5 sampai 30')
    expect(check('- - - -')).toContain('5 sampai 30')
  })
})
