'use client'
/** Mengabarkan teks di bagian yang sedang diedit ke editor, dan menandai teks yang sedang diatur. */
import { useEffect } from 'react'
import { EDITOR_TEXTS, type EditorState, type EditorTexts, type TextInfo } from '@/lib/editor-preview'
import { COUNTED, textSelector } from '@/lib/text-styles'

const hasText = (el: Element): el is HTMLElement =>
  el instanceof HTMLElement && !el.matches('style,script,option') &&
  [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())

function pathOf(el: Element, section: Element): string {
  const steps: string[] = []
  for (let node: Element = el; node !== section; node = node.parentElement!) {
    steps.unshift(`${node.localName}:${[...node.parentElement!.children].filter((c) => c.matches(COUNTED)).indexOf(node) + 1}`)
  }
  return steps.join('/')
}

function toHex(color: string): string {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
  return '#' + [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3).map((n) => n.toString(16).padStart(2, '0')).join('')
}

function describe(el: HTMLElement): TextInfo {
  const css = getComputedStyle(el)
  const size = parseFloat(css.fontSize)
  const round = (n: number) => Math.round(n * 100) / 100
  return {
    text: (el.textContent ?? '').trim().slice(0, 80),
    color: toHex(css.color),
    size: round(size),
    bold: Number(css.fontWeight) >= 600,
    italic: css.fontStyle === 'italic',
    underline: css.textDecorationLine.includes('underline'),
    transform: css.textTransform,
    align: css.textAlign === 'start' ? 'left' : css.textAlign === 'end' ? 'right' : css.textAlign,
    spacing: round(parseFloat(css.letterSpacing) || 0),
    lineHeight: round((parseFloat(css.lineHeight) || size * 1.2) / size),
  }
}

export function TextReporter({ state }: { state: EditorState }) {
  const sectionId = state.focus?.id
  const selector = state.selected ? textSelector(state.selected.sectionId, state.selected.path) : null

  useEffect(() => {
    if (!sectionId) return
    let timer: ReturnType<typeof setTimeout>
    let last = ''
    const report = () => {
      const section = document.getElementById(`section-${sectionId}`)
      const texts = section
        ? [...section.querySelectorAll('*')].filter(hasText).map((el) => ({ path: pathOf(el, section), info: describe(el) }))
        : []
      const message: EditorTexts = { type: EDITOR_TEXTS, sectionId, texts }
      const json = JSON.stringify(message)
      if (json !== last) window.parent.postMessage(message, window.location.origin)
      last = json
    }
    // Tunggu perubahan dirender dan transisi warnanya selesai
    const schedule = () => { clearTimeout(timer); timer = setTimeout(report, 300) }
    schedule()
    // Bagian yang dimuat belakangan. Hitung mundur hanya mengganti isi teks, jadi tidak ikut terhitung
    const observer = new MutationObserver(schedule)
    observer.observe(document.body, { childList: true, subtree: true })
    return () => { clearTimeout(timer); observer.disconnect() }
  }, [state, sectionId])

  const focusAt = state.focus?.at
  useEffect(() => {
    if (!selector) return
    // Setelah LiveInvitation mulai menggulir ke awal bagian (80 ms), lanjutkan ke teksnya
    const timer = setTimeout(() => {
      const el = document.querySelector(selector)
      // Menu bawah dan sampul menempel di layar, jadi tidak perlu digulir
      for (let node = el; node; node = node.parentElement) if (getComputedStyle(node).position === 'fixed') return
      const rect = el?.getBoundingClientRect()
      if (rect?.height) window.scrollTo({ top: window.scrollY + rect.top - window.innerHeight / 3, behavior: 'smooth' })
    }, 120)
    return () => clearTimeout(timer)
  }, [selector, focusAt])

  return selector && (
    <style dangerouslySetInnerHTML={{ __html: `${selector}{outline:2px solid #6366f1!important;outline-offset:2px}` }} />
  )
}
