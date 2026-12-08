/**
 * The Moarvex mark: the letter M drawn as one unbroken pen path on a 32-unit
 * grid. The stroke rises from the left foot, falls and rises through both
 * peaks without lifting, and closes on the right foot.
 */

/** Native viewBox of {@link MOARVEX_MARK_PATH}: square, so a mark scales uniformly. */
export const MOARVEX_MARK_VIEWBOX = { width: 32, height: 32 }

/** Stroke width in viewBox units; scales with the rendered size. */
export const MOARVEX_MARK_STROKE = 2.6

/** The mark's pen path, as SVG path data. */
export const MOARVEX_MARK_PATH = 'M7 24V10l9 9 9-9v14'
