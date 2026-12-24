import { getAllVideoDesigns } from '@/application/queries/video-design.queries'
import { VideoDesignsView } from './_components/VideoDesignsView'

export default async function AdminVideoDesignsPage() {
  return <VideoDesignsView designs={await getAllVideoDesigns()} />
}
