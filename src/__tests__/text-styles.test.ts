import { describe, expect, it } from 'vitest'
import { textSelector, textStylesCss, withTextStyle } from '@/lib/text-styles'
import { parseTemplateSchema } from '@/presentation/invitation/schemas/template.schema'

const fonts = { lora: 'Lora, serif' }
const css = (textStyles: unknown, id = 'cover-1') => textStylesCss([{ id, props: { textStyles } }], fonts)

describe('gaya per teks', () => {
  it('mengubah letak teks menjadi selector', () => {
    expect(textSelector('cover-1', 'div:1/h2:3')).toBe('[id="section-cover-1"]>div:nth-child(1 of :not(:empty,svg))>h2:nth-child(3 of :not(:empty,svg))')
  })

  it('menulis semua gaya yang diisi', () => {
    const out = css({ 'p:1': { font: 'lora', color: '#ff0000', size: 20, bold: true, italic: false, align: 'left', spacing: 0, lineHeight: 1.5 } })
    for (const part of ['font-family:Lora, serif', 'color:#ff0000', 'font-size:20px', 'font-weight:700', 'font-style:normal', 'text-align:left', 'letter-spacing:0px', 'line-height:1.5']) {
      expect(out).toContain(`${part}!important`)
    }
  })

  it('tanpa gaya tidak menghasilkan CSS', () => {
    expect(css(undefined)).toBe('')
    expect(css({ 'p:1': {} })).toBe('')
    expect(css({ 'p:1': null })).toBe('')
  })

  it('menolak nilai yang bisa menyisipkan CSS atau HTML', () => {
    expect(css({ 'p:1': { color: 'red}</style><script>', font: 'constructor', size: '9px;}', align: 'x', transform: 'y' } })).toBe('')
    expect(css({ 'p:1}body{': { size: 20 } })).toBe('')
    expect(css({ 'p:1': { size: 20 } }, 'a"]{}')).toBe('')
    expect(css({ 'p:1': { size: 9999 } })).toBe('')
  })

  it('mengganti dan menghapus gaya satu teks tanpa menyentuh yang lain', () => {
    const list = [{ id: 'a', props: { title: 'x', textStyles: { 'p:1': { size: 20 } } } }, { id: 'b', props: {} }]
    const added = withTextStyle(list, 'a', ['p:2'], { bold: true })
    expect(added[0].props).toEqual({ title: 'x', textStyles: { 'p:1': { size: 20 }, 'p:2': { bold: true } } })
    expect(added[1]).toBe(list[1])
    expect(withTextStyle(added, 'a', ['p:2'], { bold: undefined })[0].props).toEqual(list[0].props)
    // Satu isian bisa tampil sebagai beberapa teks: hanya yang diubah yang disamakan
    const both = withTextStyle(added, 'a', ['p:1', 'p:2'], { color: '#112233' })
    expect(both[0].props.textStyles).toEqual({ 'p:1': { size: 20, color: '#112233' }, 'p:2': { bold: true, color: '#112233' } })
    expect(withTextStyle(both, 'a', ['p:1', 'p:2'], null)[0].props.textStyles).toEqual({})
  })

  it('tetap ada setelah skema undangan dibaca', () => {
    const textStyles = { 'p:1': { color: '#112233' } }
    const schema = parseTemplateSchema({ version: 1, theme: {}, sections: [{ id: 'cover-1', type: 'cover', enabled: true, props: { textStyles } }] })
    expect(textStylesCss(schema.sections, fonts)).toContain('#112233')
  })
})
