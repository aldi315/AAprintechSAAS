/** Foto contoh di balik bingkai: pasangan pengantin, atau langit saja untuk acara satu orang (`solo`) */
export function SampleScene({ solo }: { solo?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={solo ? '/images/selfie-langit.webp' : '/images/selfie-contoh.webp'} alt="" className="absolute inset-0 h-full w-full object-cover" />
}
