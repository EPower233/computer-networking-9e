// Standalone reading light for the offline reader. Load after reader.js.
;(() => {
  'use strict'
  if (document.getElementById('reader-beam')) return

  const modes = { off: '关闭', aside: '侧边', under: '底色' }
  // Both entry files in a directory share preferences. Books published under
  // one Pages origin and offline copies in different folders stay independent.
  const book = Object.values(window.SHELF?.docs || {})[0]?.book || 'reader'
  const key = 'epower:beam:1:' + book + ':' + new URL('.', location.href).pathname
  let mode = 'off'
  try {
    const saved = localStorage.getItem(key)
    if (Object.hasOwn(modes, saved)) mode = saved
  } catch { /* Local files can have storage disabled. */ }

  const light = document.createElement('div')
  light.id = 'reader-beam'
  light.setAttribute('aria-hidden', 'true')
  light.dataset.readerSpotlight = mode
  light.hidden = true
  document.body.append(light)

  const rect = node => node.getBoundingClientRect()
  const visible = box => box.width > 0 && box.height > 0

  // Merge fragments on a common baseline, then split the leading between
  // neighbours. Limit padding so empty lines and large gaps stay unlit.
  function lineAt(boxes, y, leading) {
    const rows = []
    for (const box of boxes.filter(visible).sort((a, b) => a.top - b.top)) {
      const last = rows.at(-1)
      if (last && last.bottom - box.top > Math.min(box.height, last.bottom - last.top) * .42) {
        last.bottom = Math.max(last.bottom, box.bottom)
      } else rows.push({ top: box.top, bottom: box.bottom })
    }
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]
      const pad = Math.max(2, (leading - (row.bottom - row.top)) / 2)
      const top = Math.max(row.top - pad, i ? (row.top + rows[i - 1].bottom) / 2 : -Infinity)
      const bottom = Math.min(row.bottom + pad, rows[i + 1] ? (row.bottom + rows[i + 1].top) / 2 : Infinity)
      if (y >= top - 1 && y < bottom + 1) return { top, bottom }
    }
  }

  // Range measures the browser's actual wraps, including mixed-script runs,
  // inline code and preformatted lines with differently sized line numbers.
  function proseLine(cell, y) {
    const style = getComputedStyle(cell)
    const leading = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.6
    const range = document.createRange()
    const boxes = []
    function visit(node) {
      if (node.nodeType === Node.TEXT_NODE && /\S/.test(node.data)) {
        range.selectNodeContents(node)
        boxes.push(...range.getClientRects())
      } else if (node instanceof Element) {
        if (node.matches('button, [aria-hidden="true"], .tex-display, table, .header-anchor')) return
        if (node.matches('[data-tex], .math, .katex, img, svg, sup, sub')) {
          boxes.push(...node.getClientRects())
        } else node.childNodes.forEach(visit)
      }
    }
    cell.childNodes.forEach(visit)
    return lineAt(boxes, y, leading)
  }

  // KaTeX represents aligned equations as independent vertical columns. Its
  // row wrappers have zero height. Measure the visible cells after each strut.
  function equationLine(display, y) {
    const lines = display.querySelectorAll('.math-line, .math-flow + .katex-tag, .math-flow + .tag')
    if (lines.length) {
      const boxes = Array.from(lines, rect).filter(visible)
      if (boxes.length) return lineAt(boxes, y, 30)
    }
    const grid = display.querySelector('.katex-html .mtable')
    if (!grid) return rect(display)
    const cells = grid.querySelectorAll(':scope > * > .vlist-t > .vlist-r > .vlist > * > .pstrut + *')
    const boxes = Array.from(cells, rect).filter(visible)
    return boxes.length ? lineAt(boxes, y, 30) : rect(display)
  }

  function locate(x, y, bridge = true) {
    const hit = document.elementFromPoint(x, y)
    const cell = hit?.closest('#flow .cell, #article .titleblock h1')
    if (!hit || hit.closest('button, dialog, .block-tools, .marginal') ||
        document.querySelector('dialog[open], body.show-ol, .VPSidebar.open')) return
    if (!cell) {
      if (!bridge || !hit.closest('#flow')) return
      const a = locate(x, y - 18, false), b = locate(x, y + 18, false)
      if (!a || !b || a.pane !== b.pane || b.top - a.bottom > 22 ||
          Math.abs(a.left - b.left) > 28 || Math.abs(a.right - b.right) > 28) return
      return y < (a.bottom + b.top) / 2 ? a : b
    }
    const column = rect(cell)
    const row = hit.closest('tr')?.getBoundingClientRect()
    const display = hit.closest('.tex-display') || hit.closest('.katex-display')
    const image = hit.closest('.k-figure img, .k-figure svg, img.long-formula')
    let area = column
    let band
    if (row && row.height > 0 && row.height < 150) {
      band = row
      area = rect(hit.closest('.table-view') || cell)
    } else if (display) {
      area = rect(display)
      band = equationLine(display, y)
    } else if (image) {
      band = area = rect(image)
    } else {
      const block = hit.closest('td, th, caption, li, p, figcaption') || cell
      area = rect(block)
      band = proseLine(block, y)
    }
    if (!band) return
    const left = Math.max(0, column.left, area.left)
    const right = Math.min(innerWidth, column.right, area.right)
    let top = Math.max(0, column.top, area.top, band.top)
    let bottom = Math.min(innerHeight, column.bottom, area.bottom, band.bottom)
    if (x < left || x > right || y < top - 1 || y > bottom + 1 || right <= left || bottom <= top) return
    if (bottom - top > Math.min(180, innerHeight * .5)) {
      const size = Math.min(96, innerHeight / 4)
      top = Math.max(top, Math.min(bottom - size, y - size / 2))
      bottom = top + size
    }
    return { left, right, top, bottom, pane: cell.lang }
  }

  let point, previous, frame = 0, wheelUntil = 0
  function clear() {
    cancelAnimationFrame(frame)
    frame = 0
    point = previous = undefined
    wheelUntil = 0
    light.hidden = true
    light.removeAttribute('data-glide')
  }
  function paint() {
    frame = 0
    const box = locate(point.x, point.y)
    if (!box) {
      previous = undefined
      light.hidden = true
      light.removeAttribute('data-glide')
      return
    }
    const glide = previous && previous.pane === box.pane &&
      previous.bottom - previous.top < 96 && box.bottom - box.top < 96 &&
      ['top', 'bottom', 'left', 'right'].every(edge => Math.abs(previous[edge] - box[edge]) < 96)
    if (glide) light.dataset.glide = 'true'
    else light.removeAttribute('data-glide')
    const left = mode === 'aside' ? Math.max(2, box.left - 9) : box.left
    Object.assign(light.style, {
      left: left + 'px', top: box.top + 'px', width: (box.right - left) + 'px',
      height: (box.bottom - box.top) + 'px'
    })
    previous = box
    light.hidden = false
  }
  function schedule() {
    if (point && !frame) frame = requestAnimationFrame(paint)
  }
  function realign() {
    // Snap on layout changes and non-wheel jumps only.
    previous = undefined
    light.removeAttribute('data-glide')
    schedule()
  }
  document.addEventListener('pointermove', event => {
    if (mode === 'off') return
    if (event.pointerType === 'touch' || event.buttons) return clear()
    point = { x: event.clientX, y: event.clientY }
    schedule()
  }, { passive: true })
  document.addEventListener('wheel', event => {
    if (mode === 'off' || event.ctrlKey || !event.deltaY) return
    point = { x: event.clientX, y: event.clientY }
    wheelUntil = performance.now() + 260
    schedule()
  }, { capture: true, passive: true })
  document.addEventListener('scroll', () => {
    if (performance.now() < wheelUntil) schedule()
    else realign()
  }, { capture: true, passive: true })
  for (const event of ['pointerleave', 'pointercancel', 'pointerdown', 'keydown', 'visibilitychange']) {
    document.addEventListener(event, clear, { passive: true })
  }
  for (const event of ['blur', 'hashchange', 'pagehide']) window.addEventListener(event, clear)
  window.addEventListener('resize', realign)
  document.fonts?.addEventListener('loadingdone', realign)
  new ResizeObserver(realign).observe(document.body)

  // showPrefs replaces the entire dialog contents after each size, font,
  // language or theme change. Reuse its segmented controls and reset action.
  const modal = document.getElementById('modal')
  function syncPrefs() {
    const panel = modal?.querySelector('.dialog-b')
    if (!panel || !modal.matches('.settings[open]')) return
    let group = panel.querySelector('[data-beam-options]')
    if (!group) {
      group = document.createElement('div')
      group.className = 'pref'
      group.dataset.beamOptions = ''
      group.innerHTML = '<span>聚光灯</span><div class="seg" role="group" aria-label="聚光灯"></div>'
      for (const [value, label] of Object.entries(modes)) {
        const button = document.createElement('button')
        button.type = 'button'
        button.className = 'pick'
        button.dataset.beam = value
        button.textContent = label
        group.lastElementChild.append(button)
      }
      panel.insertBefore(group, panel.querySelector(':scope > .tools-row'))
    }
    for (const button of group.querySelectorAll('[data-beam]')) {
      const selected = button.dataset.beam === mode
      button.classList.toggle('chosen', selected)
      button.setAttribute('aria-pressed', String(selected))
    }
  }
  modal?.addEventListener('click', event => {
    const button = event.target.closest('[data-beam], [data-act="reset"]')
    if (!button) return
    clear()
    mode = button.dataset.beam || 'off'
    light.dataset.readerSpotlight = mode
    try { localStorage.setItem(key, mode) } catch { /* Session only. */ }
    syncPrefs()
  })
  const dialogs = new MutationObserver(() => {
    if (document.querySelector('dialog[open]')) clear()
    syncPrefs()
  })
  for (const dialog of document.querySelectorAll('dialog')) {
    dialogs.observe(dialog, { attributes: true, attributeFilter: ['open'], childList: dialog === modal })
  }
  syncPrefs()
})()
