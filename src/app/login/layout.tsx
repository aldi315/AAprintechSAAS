import { ContactAdmin } from '@/presentation/components/ContactAdmin'

export const metadata = {
  title: 'Masuk | AA Printech',
}

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <ContactAdmin />
    </>
  )
}
