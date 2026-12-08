import type { IconProps } from './icons/props.ts'
import { MOARVEX_MARK_PATH, MOARVEX_MARK_STROKE, MOARVEX_MARK_VIEWBOX } from './MoarvexMark.tsx'

/** Display options for the brand wordmark. */
export interface BrandWordmarkProps extends IconProps {
  /** Whether to include the leading mark; defaults to true. */
  includeMark?: boolean | undefined
}

/** Rendered width of the lettering alone, in the 24-unit band. */
export const WORDMARK_NAME_WIDTH = 84

/** Horizontal space the leading mark and its gap occupy. */
export const WORDMARK_MARK_WIDTH = 26

/**
 * Render the full brand wordmark: the mark, then the name set in the
 * interface's own text face. Text rather than outlined lettering keeps the
 * name legible at sidebar size and lets it follow the interface font tokens.
 * @param props.size - height in px (default 24; width follows the artwork).
 * @param props.className - extra class for layout placement.
 * @param props.includeMark - whether to include the leading mark.
 * @returns the wordmark svg (aria-hidden decorative brand art).
 */
export function BrandWordmark({ size = 24, className, includeMark = true }: BrandWordmarkProps) {
  const width = includeMark ? WORDMARK_NAME_WIDTH + WORDMARK_MARK_WIDTH : WORDMARK_NAME_WIDTH
  const originX = includeMark ? WORDMARK_MARK_WIDTH : 0
  return (
    <svg
      width={(size * width) / 24}
      height={size}
      className={className}
      viewBox={`0 0 ${width} 24`}
      fill="none"
      aria-hidden="true"
    >
      {includeMark && (
        <path
          d={MOARVEX_MARK_PATH}
          stroke="currentColor"
          strokeWidth={MOARVEX_MARK_STROKE}
          strokeLinecap="round"
          strokeLinejoin="round"
          transform={`translate(1 1) scale(${22 / MOARVEX_MARK_VIEWBOX.width})`}
        />
      )}
      <text
        x={originX}
        y="17.5"
        fill="currentColor"
        fontFamily="inherit"
        fontSize="17"
        fontWeight="600"
        letterSpacing="0.01em"
      >
        Moarvex
      </text>
    </svg>
  )
}
