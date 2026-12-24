import { hasVideoDesigns } from '@/application/queries/video-design.queries'
import { HeaderMenu } from './HeaderMenu'

export async function Header() {
  return <HeaderMenu showVideo={await hasVideoDesigns()} />
}
