import { useLayoutEffect, useRef } from 'react'

const MOTION_PROPERTIES = [
  '--spread-out-edge',
  '--spread-in-edge',
  '--spread-progress',
  '--spread-edge',
  '--spread-rule',
  '--spread-rule-shift',
]

function cubicCoordinate(time, first, second) {
  const rest = 1 - time
  return 3 * rest * rest * time * first + 3 * rest * time * time * second + time ** 3
}

function getSpreadEase(spread) {
  const token = getComputedStyle(spread).getPropertyValue('--tonto-ease').trim()
  const controls = token.match(/^cubic-bezier\(([^)]+)\)$/)?.[1].split(',').map(Number)
  const [x1, y1, x2, y2] = controls?.length === 4 && controls.every(Number.isFinite)
    ? controls
    : [0.16, 1, 0.3, 1]

  return (progress) => {
    if (progress === 0 || progress === 1) return progress

    let low = 0
    let high = 1
    for (let step = 0; step < 18; step += 1) {
      const middle = (low + high) / 2
      if (cubicCoordinate(middle, x1, x2) < progress) low = middle
      else high = middle
    }
    return cubicCoordinate((low + high) / 2, y1, y2)
  }
}

function isVisible(element, bounds) {
  return bounds.width > 0 && bounds.height > 0 && getComputedStyle(element).visibility === 'visible'
}

export function useCampaignSpread() {
  const spreadRef = useRef(null)

  useLayoutEffect(() => {
    const spread = spreadRef.current
    if (!spread || !window.IntersectionObserver || !window.ResizeObserver) return undefined

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mobile = window.matchMedia('(max-width: 760px)')
    const header = document.querySelector('.tonto-header')

    function setup() {
      const ease = getSpreadEase(spread)
      let graphic, seam, lookbook, outgoing, incoming
      let range = null
      let nearby = false
      let listening = false
      let needsMeasure = false
      let frame = 0
      let previousProgress = -1

      function render() {
        if (!range || document.body.style.position === 'fixed') return

        const progress = Math.min(1, Math.max(0, (range.start - seam.getBoundingClientRect().top) / range.distance))
        if (progress === previousProgress) return
        previousProgress = progress

        const opening = progress <= 0.5
        const phase = ease(opening ? 2 * progress : 2 * progress - 1)
        const amount = opening ? phase : 1 - phase
        spread.style.setProperty('--spread-progress', ((opening ? phase : 1 + phase) / 2).toFixed(4))
        spread.style.setProperty('--spread-edge', amount.toFixed(4))
        spread.style.setProperty('--spread-rule', amount.toFixed(4))
        spread.style.setProperty('--spread-rule-shift', opening ? '0' : phase.toFixed(4))
      }

      function schedule() {
        if (frame) return
        frame = window.requestAnimationFrame(() => {
          frame = 0
          if (needsMeasure) {
            needsMeasure = false
            measure()
          }
          render()
        })
      }

      function scheduleMeasure() {
        needsMeasure = true
        schedule()
      }

      function updateListener() {
        const shouldListen = nearby && Boolean(range)
        if (shouldListen === listening) return
        listening = shouldListen
        if (listening) window.addEventListener('scroll', schedule, { passive: true })
        else window.removeEventListener('scroll', schedule)
      }

      function clearMotion() {
        range = null
        previousProgress = -1
        updateListener()
        spread.removeAttribute('data-campaign-motion')
        MOTION_PROPERTIES.forEach((property) => spread.style.removeProperty(property))
      }

      function measure() {
        if (!graphic || !seam || !lookbook || !outgoing || !incoming ||
            graphic.nextElementSibling !== seam || seam.nextElementSibling !== lookbook) {
          clearMotion()
          return
        }

        const graphicBounds = graphic.getBoundingClientRect()
        const seamBounds = seam.getBoundingClientRect()
        const lookbookBounds = lookbook.getBoundingClientRect()
        const outBounds = outgoing.getBoundingClientRect()
        const inBounds = incoming.getBoundingClientRect()
        if (!isVisible(graphic, graphicBounds) || !isVisible(lookbook, lookbookBounds) ||
            !isVisible(outgoing, outBounds) || !isVisible(incoming, inBounds) ||
            seamBounds.height > 2 || Math.abs(graphicBounds.bottom - seamBounds.top) > 2 ||
            Math.abs(lookbookBounds.top - seamBounds.top) > 2 ||
            (!mobile.matches && outBounds.left <= inBounds.right)) {
          clearMotion()
          return
        }

        const left = spread.getBoundingClientRect().left
        const headerHeight = header?.getBoundingClientRect().height ?? 0
        const available = Math.max(window.innerHeight - headerHeight, 1)
        const distance = mobile.matches
          ? Math.min(available * 0.65, Math.max(120, Math.min(160, available * 0.22)))
          : available * 0.35
        const start = headerHeight + (mobile.matches ? available * 0.525 + distance / 2 : available * 0.7)
        range = { start, distance }

        spread.style.setProperty('--spread-out-edge', `${outBounds.left - left}px`)
        spread.style.setProperty('--spread-in-edge', `${inBounds.right - left}px`)
        spread.setAttribute('data-campaign-motion', '')
        updateListener()
      }

      const proximity = new IntersectionObserver(([entry]) => {
        if (entry?.target !== seam) return
        nearby = entry.isIntersecting
        updateListener()
        schedule()
      }, { rootMargin: '64px 0px' })
      const sizes = new ResizeObserver(scheduleMeasure)

      function connectPanels() {
        graphic = spread.querySelector(':scope > .home-campaign--graphic')
        seam = spread.querySelector(':scope > [data-campaign-seam]')
        lookbook = spread.querySelector(':scope > .home-campaign--lookbook')
        outgoing = graphic?.querySelector('.home-campaign__text')
        incoming = lookbook?.querySelector('.home-campaign__text')

        nearby = false
        updateListener()
        proximity.disconnect()
        if (seam) proximity.observe(seam)
        sizes.disconnect()
        const measuredElements = [spread, header, graphic, lookbook, outgoing, incoming]
        measuredElements.filter(Boolean).forEach((element) => sizes.observe(element))

        changes.disconnect()
        changes.observe(spread, { childList: true, subtree: true })
        for (const element of [graphic, seam, lookbook, outgoing, incoming].filter(Boolean)) {
          changes.observe(element, { attributes: true, attributeFilter: ['class', 'hidden', 'style'] })
        }

        measure()
        render()
      }

      const changes = new MutationObserver((records) => {
        if (records.some(({ type, target }) => type === 'childList' && [spread, graphic, lookbook].includes(target))) {
          connectPanels()
        } else if (records.some(({ type }) => type === 'attributes')) {
          scheduleMeasure()
        }
      })

      connectPanels()
      window.addEventListener('resize', scheduleMeasure)
      document.fonts?.addEventListener('loadingdone', scheduleMeasure)

      return () => {
        proximity.disconnect()
        sizes.disconnect()
        changes.disconnect()
        window.removeEventListener('resize', scheduleMeasure)
        document.fonts?.removeEventListener('loadingdone', scheduleMeasure)
        window.cancelAnimationFrame(frame)
        clearMotion()
      }
    }

    let teardown
    function syncMotionPreference() {
      teardown?.()
      teardown = reduced.matches ? undefined : setup()
    }

    syncMotionPreference()
    reduced.addEventListener('change', syncMotionPreference)
    return () => {
      reduced.removeEventListener('change', syncMotionPreference)
      teardown?.()
    }
  }, [])

  return spreadRef
}
