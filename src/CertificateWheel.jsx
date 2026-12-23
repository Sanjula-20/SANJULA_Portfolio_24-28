import { WorksWheel } from '@/components/ui/works-wheel'
import { certificates } from './archive-data'
import './certifications-wheel.css'

const sheets = certificates.map(({ title, image, thumb, original }) => ({
  title,
  image: thumb || image,
  href: image,
  source: original,
}))

export default function CertificateWheel() {
  return <WorksWheel items={sheets} label="Certifications" action="Open certificate" />
}
