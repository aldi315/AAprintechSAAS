import { describe, expect, it } from 'vitest'
import { buildBook, comparePrint, parsePages, PrintDesignSchema } from '@/lib/print-design'

const page = (url: string, width: number, height: number) => ({ url: `https://contoh.test/${url}.jpg`, width, height })
const shape = (b: ReturnType<typeof buildBook>) =>
  b.views.map((v) => [v.first, v.second].map((s) => (s ? `${s.url.split('/').pop()!.replace('.jpg', '')}:${s.part}` : '-')).join(' '))

describe('susunan flipbook undangan cetak', () => {
  it('depan, dalam terbentang, belakang: sampul tertutup di kedua ujung', () => {
    const book = buildBook([page('depan', 865, 1211), page('dalam', 1799, 1240), page('belakang', 865, 1211)], 'side')
    expect(shape(book)).toEqual(['- depan:full', 'dalam:first dalam:second', 'belakang:full -'])
    expect(book.ratio).toBeCloseTo(0.725, 2)
  })
  it('dibuka ke atas: bagian dalam yang meninggi dipotong atas dan bawah', () => {
    const book = buildBook([page('depan', 567, 398), page('dalam', 562, 791), page('belakang', 567, 397)], 'top')
    expect(shape(book)).toEqual(['- depan:full', 'dalam:first dalam:second', 'belakang:full -'])
    expect(book.ratio).toBeCloseTo(1.42, 2)
  })
  it('gambar sebentuk tidak dipotong: tiap gambar satu lembar utuh', () => {
    expect(shape(buildBook([page('luar', 1709, 1234), page('dalam', 1783, 1263)], 'side'))).toEqual(['- luar:full', 'dalam:full -'])
    expect(shape(buildBook([page('a', 2560, 2560), page('b', 2560, 2560), page('c', 2560, 2560)], 'side'))).toEqual(['- a:full', 'b:full c:full'])
  })
  it('sampul melebar dengan isi dua kali lebih lebar', () => {
    expect(shape(buildBook([page('depan', 1400, 1000), page('dalam', 2800, 1000)], 'side'))).toEqual(['- depan:full', 'dalam:first dalam:second'])
  })
  it('satu gambar dan tanpa gambar tidak membuat halaman rusak', () => {
    expect(shape(buildBook([page('a', 700, 1000)], 'side'))).toEqual(['- a:full'])
    expect(buildBook([], 'side').views).toEqual([])
    expect(parsePages('rusak')).toEqual([])
    expect(parsePages([{ url: 'javascript:alert(1)', width: 1, height: 1 }])).toEqual([])
  })
})

describe('data desain cetak', () => {
  const valid = { name: 'Surat Undang AA 01', series: 'Seri AA', description: '', coverImage: '/uploads/a.jpg', pages: [page('a', 700, 1000)], fold: 'side', active: true }
  it('menolak alamat gambar berbahaya, halaman kosong, dan arah buka asing', () => {
    expect(PrintDesignSchema.safeParse(valid).success).toBe(true)
    expect(PrintDesignSchema.safeParse({ ...valid, coverImage: 'javascript:alert(1)' }).success).toBe(false)
    expect(PrintDesignSchema.safeParse({ ...valid, pages: [] }).success).toBe(false)
    expect(PrintDesignSchema.safeParse({ ...valid, fold: 'bawah' }).success).toBe(false)
  })
  it('urutan katalog: seri dulu, lalu angka secara wajar', () => {
    const list = [{ series: 'Seri Baru', name: 'X' }, { series: 'Seri SAA - Sabuk', name: 'SAA 01' }, { series: 'Seri AA', name: 'AA 10' }, { series: 'Seri AA', name: 'AA 2' }]
    expect(list.sort(comparePrint).map((d) => d.name)).toEqual(['AA 2', 'AA 10', 'SAA 01', 'X'])
  })
})
