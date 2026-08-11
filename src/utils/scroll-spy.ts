export interface ScrollSpySection<Key extends string = string> {
  key: Key
  top: number
  bottom: number
}

export interface ScrollSpyViewport {
  activationTop: number
  viewportBottom: number
  pageBottomReached: boolean
  pageBottomDistance?: number
  alignmentTolerance?: number
}

export function selectScrollSpySection<Key extends string>(
  sections: readonly ScrollSpySection<Key>[],
  viewport: ScrollSpyViewport,
): Key | null {
  if (sections.length === 0) return null
  if (viewport.pageBottomReached) return sections[sections.length - 1].key

  if (sections.length > 1 && viewport.pageBottomDistance !== undefined) {
    const finalSection = sections[sections.length - 1]
    const penultimateSection = sections[sections.length - 2]
    const finalHandoffDistance = Math.max(1, (finalSection.bottom - finalSection.top) / 2)
    if (viewport.pageBottomDistance <= finalHandoffDistance) return finalSection.key
    const penultimateHandoffDistance = finalHandoffDistance + Math.max(1, penultimateSection.bottom - penultimateSection.top)
    if (viewport.pageBottomDistance <= penultimateHandoffDistance) return penultimateSection.key
  }

  const readingTop = viewport.activationTop - (viewport.alignmentTolerance ?? 0)
  let active = sections[0].key
  let activeVisibility = -1
  for (const section of sections) {
    const height = Math.max(1, section.bottom - section.top)
    const visibleHeight = Math.max(0, Math.min(section.bottom, viewport.viewportBottom) - Math.max(section.top, readingTop))
    const visibility = visibleHeight / height
    if (visibility > activeVisibility) {
      active = section.key
      activeVisibility = visibility
    }
  }
  return active
}
