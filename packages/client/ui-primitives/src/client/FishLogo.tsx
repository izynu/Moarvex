import type { IconProps } from './icons/props.ts'
import { MOARVEX_MARK_PATH, MOARVEX_MARK_STROKE, MOARVEX_MARK_VIEWBOX } from './MoarvexMark.tsx'

/**
 * Render the Moarvex mark.
 * @param props.size - height in px (default 24; the square viewBox keeps width equal).
 * @param props.className - extra class for layout placement.
 * @returns the mark svg (aria-hidden; pair with a wordmark or label for accessibility).
 */
export function FishLogo({ size = 24, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      className={className}
      viewBox={`0 0 ${MOARVEX_MARK_VIEWBOX.width} ${MOARVEX_MARK_VIEWBOX.height}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d={MOARVEX_MARK_PATH}
        stroke="currentColor"
        strokeWidth={MOARVEX_MARK_STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
