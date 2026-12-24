import { ContactAdmin } from '@/presentation/components/ContactAdmin'

export const metadata = {
  title: 'Lupa Password | AA Printech',
}

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <ContactAdmin />
    </>
  )
}
