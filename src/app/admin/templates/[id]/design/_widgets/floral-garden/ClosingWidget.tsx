import React from 'react'

export const defaultClosingProps = {
  title: 'Terima Kasih',
  message: 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu kepada kami.',
  hashtag: '',
  themeColor: '#B76E79',
  bgColor: '#FFF8F5',
  textColor: '#4A3B3B',
}

/** Pratinjau kanvas untuk section penutup Floral Garden ('closing') */
export function ClosingWidget({ props }: { props: typeof defaultClosingProps }) {
  return (
    <div style={{ background: props.bgColor, color: props.textColor, padding: '48px 24px', textAlign: 'center' }}>
      <h3 style={{ fontFamily: '"Great Vibes", cursive', fontSize: 40, color: props.themeColor, margin: 0 }}>{props.title}</h3>
      <p style={{ marginTop: 16, fontSize: 14, lineHeight: 1.7 }}>{props.message}</p>
      <p style={{ marginTop: 24, fontFamily: 'Georgia, serif', fontSize: 22, color: props.themeColor }}>Mempelai Wanita &amp; Mempelai Pria</p>
      {props.hashtag && <p style={{ marginTop: 8, fontSize: 13, opacity: 0.8 }}>{props.hashtag}</p>}
    </div>
  )
}
