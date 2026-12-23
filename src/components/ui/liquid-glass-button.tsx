import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

export const liquidButtonVariants = cva('liquid-glass-button', {
  variants: {
    variant: { primary: 'button primary', secondary: 'button secondary' },
  },
  defaultVariants: { variant: 'primary' },
})

type LiquidButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof liquidButtonVariants> & { asChild?: boolean }

export const LiquidButton = React.forwardRef<HTMLButtonElement, LiquidButtonProps>(
  function LiquidButton({ asChild = false, variant, className, ...props }, ref) {
    const Component = asChild ? Slot : 'button'
    return <Component ref={ref} className={liquidButtonVariants({ variant, className })} {...props} />
  },
)

export function LiquidGlassFilter() {
  return <svg className="liquid-glass-filter" aria-hidden="true" width="0" height="0">
    <defs>
      <filter id="portfolio-liquid-glass" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="1" seed="1" result="noise" />
        <feGaussianBlur in="noise" stdDeviation="2" result="softNoise" />
        <feDisplacementMap in="SourceGraphic" in2="softNoise" scale="9" xChannelSelector="R" yChannelSelector="B" />
      </filter>
    </defs>
  </svg>
}
