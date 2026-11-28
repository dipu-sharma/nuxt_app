import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'

/**
 * Composable for window-scroll-aware responsive grid virtualization.
 *
 * Keeps CSS responsive grid intact while maintaining spacer padding
 * to eliminate DOM node bloat for large catalogs.
 *
 * @param {import('vue').Ref<Array> | Array | Function} itemsSource
 * @param {Object} options
 * @param {number} [options.estimateRowHeight=460] Estimated height of 1 row including gap
 * @param {number} [options.bufferRows=2] Extra buffer rows above and below the viewport
 * @param {number} [options.minItemsForVirtual=12] Minimum items before virtualization activates
 */
export function useVirtualGrid(itemsSource, options = {}) {
  const {
    estimateRowHeight = 460,
    bufferRows = 2,
    minItemsForVirtual = 12,
  } = options

  const containerRef = ref(null)
  const gridRef = ref(null)
  const isMounted = ref(false)

  const rowHeight = ref(estimateRowHeight)
  const cols = ref(4)
  const startRow = ref(0)
  const endRow = ref(bufferRows * 2 + 2)

  const items = computed(() => {
    const val = typeof itemsSource === 'function' ? itemsSource() : (itemsSource?.value ?? itemsSource)
    return Array.isArray(val) ? val : []
  })

  const totalItems = computed(() => items.value.length)
  const totalRows = computed(() => Math.ceil(totalItems.value / (cols.value || 1)))

  const isVirtual = computed(() => {
    return isMounted.value && totalItems.value > minItemsForVirtual
  })

  // Detect column count from browser CSS grid computed style or window breakpoints
  const detectCols = () => {
    if (typeof window === 'undefined') return

    if (gridRef.value) {
      const template = window.getComputedStyle(gridRef.value).getPropertyValue('grid-template-columns')
      if (template && template !== 'none') {
        const detected = template.trim().split(/\s+/).length
        if (detected > 0) {
          cols.value = detected
          return
        }
      }
    }

    const width = window.innerWidth
    if (width >= 1536) cols.value = 6
    else if (width >= 1280) cols.value = 5
    else if (width >= 1024) cols.value = 4
    else if (width >= 768) cols.value = 3
    else if (width >= 640) cols.value = 2
    else cols.value = 1
  }

  // Dynamically measure actual rendered card row height if cards are mounted
  const measureRowHeight = () => {
    if (typeof window === 'undefined') return
    if (gridRef.value && gridRef.value.firstElementChild) {
      const cardEl = gridRef.value.firstElementChild
      const style = window.getComputedStyle(gridRef.value)
      const rowGap = parseFloat(style.rowGap || style.gap || '64') || 64
      const measured = cardEl.getBoundingClientRect().height + rowGap
      if (measured > 150 && Math.abs(measured - rowHeight.value) > 2) {
        rowHeight.value = Math.round(measured)
      }
    }
  }

  let rafId = null

  const updateVisibleRange = () => {
    if (!isVirtual.value || !containerRef.value || typeof window === 'undefined') {
      startRow.value = 0
      endRow.value = totalRows.value
      return
    }

    const rect = containerRef.value.getBoundingClientRect()
    const viewportHeight = window.innerHeight || 800

    // Distance the container has scrolled above the viewport top
    const containerScrolled = -rect.top

    // Current row at or above viewport top
    const currentRow = Math.floor(Math.max(0, containerScrolled) / (rowHeight.value || 1))
    const visibleRowCount = Math.ceil(viewportHeight / (rowHeight.value || 1))

    const start = Math.max(0, currentRow - bufferRows)
    const end = Math.min(totalRows.value, currentRow + visibleRowCount + bufferRows)

    startRow.value = start
    endRow.value = Math.max(start + 1, end)
  }

  const handleScroll = () => {
    if (rafId) return
    rafId = requestAnimationFrame(() => {
      rafId = null
      updateVisibleRange()
    })
  }

  const handleResize = () => {
    detectCols()
    measureRowHeight()
    updateVisibleRange()
  }

  // Visible products slice
  const visibleItems = computed(() => {
    if (!isVirtual.value) {
      return items.value
    }
    const startIndex = startRow.value * cols.value
    const endIndex = endRow.value * cols.value
    return items.value.slice(startIndex, endIndex)
  })

  // Top spacer height
  const topSpacerHeight = computed(() => {
    if (!isVirtual.value) return 0
    return Math.max(0, startRow.value * rowHeight.value)
  })

  // Bottom spacer height
  const bottomSpacerHeight = computed(() => {
    if (!isVirtual.value) return 0
    const remainingRows = Math.max(0, totalRows.value - endRow.value)
    return remainingRows * rowHeight.value
  })

  const virtualContainerStyle = computed(() => {
    if (!isVirtual.value) return {}
    return {
      paddingTop: `${topSpacerHeight.value}px`,
      paddingBottom: `${bottomSpacerHeight.value}px`,
      boxSizing: 'content-box',
    }
  })

  watch(
    () => items.value.length,
    () => {
      nextTick(() => {
        detectCols()
        measureRowHeight()
        updateVisibleRange()
      })
    }
  )

  onMounted(() => {
    isMounted.value = true
    nextTick(() => {
      detectCols()
      measureRowHeight()
      updateVisibleRange()
    })
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleResize, { passive: true })
  })

  onBeforeUnmount(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleResize)
    }
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  })

  return {
    containerRef,
    gridRef,
    isVirtual,
    cols,
    totalRows,
    startRow,
    endRow,
    rowHeight,
    visibleItems,
    topSpacerHeight,
    bottomSpacerHeight,
    virtualContainerStyle,
  }
}
