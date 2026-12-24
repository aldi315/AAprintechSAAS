import { ContactAdmin } from '@/presentation/components/ContactAdmin'

export const metadata = {
  title: 'Daftar | AA Printech',
}

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <ContactAdmin />
    </>
  )
}
