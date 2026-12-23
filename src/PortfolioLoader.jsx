import { ImageGenerationLoader } from './ui/image-generation-loader'

export const LOADER_DURATION = 3000

const waveEase = [0.65, 0, 0.35, 1]
const waveColors = ['#e9b776', '#983e30']

export default function PortfolioLoader() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  return <div className="pointer-events-none fixed inset-0 z-40 grid place-items-center overflow-hidden portfolio-loader" role="status">
    <span className="sr-only">Loading page</span>
    {reduced ? <span aria-hidden="true" className="font-mono text-sm">Loading</span>
      : <ImageGenerationLoader effect="wave" easing={waveEase} text="Loading"
        cellSize={4} gap={2} bandHeight={60} duration={LOADER_DURATION}
        waveAmplitude={13} colors={waveColors} overlayOpacity={0.2} />}
  </div>
}
