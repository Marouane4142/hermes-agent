import { useEffect, useRef } from 'react'

import { createOpticalProgram } from './optical-program'

export interface BackdropOptics {
  baseHex: string
  accentHex: string
  glowHex: string
  shape: number
  speed: number
  isLight: boolean
}

const RIM_DISPLACEMENT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="80" viewBox="0 0 160 80">
<defs>
<linearGradient id="l"><stop stop-color="#f58080"/><stop offset="1" stop-color="#f58080" stop-opacity="0"/></linearGradient>
<linearGradient id="r"><stop stop-color="#108080" stop-opacity="0"/><stop offset="1" stop-color="#108080"/></linearGradient>
<linearGradient id="t" x2="0" y2="1"><stop stop-color="#80f580"/><stop offset="1" stop-color="#80f580" stop-opacity="0"/></linearGradient>
<linearGradient id="b" x2="0" y2="1"><stop stop-color="#801080" stop-opacity="0"/><stop offset="1" stop-color="#801080"/></linearGradient>
</defs>
<path fill="#808080" d="M0 0h160v80H0z"/>
<path fill="url(#l)" d="M0 0h17v80H0z"/>
<path fill="url(#r)" d="M143 0h17v80h-17z"/>
<path fill="url(#t)" d="M0 0h160v19H0z"/>
<path fill="url(#b)" d="M0 61h160v19H0z"/>
</svg>`

const RIM_MAP_URI = 'data:image/svg+xml,' + encodeURIComponent(RIM_DISPLACEMENT_SVG)

function hexToRgb01(hex: string, fallback: [number, number, number]): [number, number, number] {
  const clean = hex.trim().replace(/^#/, '')
  if (clean.length === 3) {
    const r = Number.parseInt(clean[0] + clean[0], 16)
    const g = Number.parseInt(clean[1] + clean[1], 16)
    const b = Number.parseInt(clean[2] + clean[2], 16)
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r / 255, g / 255, b / 255]
  }
  if (clean.length >= 6) {
    const r = Number.parseInt(clean.slice(0, 2), 16)
    const g = Number.parseInt(clean.slice(2, 4), 16)
    const b = Number.parseInt(clean.slice(4, 6), 16)
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r / 255, g / 255, b / 255]
  }
  return fallback
}

/**
 * Living architectural Liquid Glass backdrop + SVG edge refraction filter (`#mdv-glass-rim`).
 * Runs low-power WebGL with smooth pointer parallax, pauses when hidden, and gracefully
 * degrades under `prefers-reduced-motion`, `prefers-reduced-transparency`, or missing WebGL.
 */
export function MarouaneDevBackdrop({ optics }: { optics: BackdropOptics }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const opticsRef = useRef(optics)
  const triggerRedrawRef = useRef<() => void>(() => undefined)

  useEffect(() => {
    opticsRef.current = optics
    triggerRedrawRef.current()
  }, [optics])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || typeof window === 'undefined') return

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const transparencyQuery = window.matchMedia?.('(prefers-reduced-transparency: reduce)')

    let gl: WebGLRenderingContext | null = null
    try {
      gl = canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
        powerPreference: 'low-power'
      })
    } catch {
      gl = null
    }

    const program = gl ? createOpticalProgram(gl) : null
    const buffer = gl && program ? gl.createBuffer() : null
    if (!gl || !program || !buffer) {
      canvas.dataset.engine = 'css'
      return
    }

    canvas.dataset.engine = 'webgl'
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)

    const positionLoc = gl.getAttribLocation(program, 'position')
    gl.enableVertexAttribArray(positionLoc)
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0)

    const uniforms = {
      resolution: gl.getUniformLocation(program, 'resolution'),
      pointer: gl.getUniformLocation(program, 'pointer'),
      base: gl.getUniformLocation(program, 'base'),
      accent: gl.getUniformLocation(program, 'accent'),
      glow: gl.getUniformLocation(program, 'glow'),
      time: gl.getUniformLocation(program, 'time'),
      lightMode: gl.getUniformLocation(program, 'lightMode'),
      signatureMode: gl.getUniformLocation(program, 'signatureMode')
    }

    let rafId = 0
    let contextLost = false
    let elapsed = 0
    let lastTimestamp = 0
    let pointerX = 0.35
    let pointerY = 0.14
    let targetX = 0.35
    let targetY = 0.14

    function stopLoop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
      lastTimestamp = 0
    }

    function drawFrame(now: number) {
      rafId = 0
      if (!gl || !canvas || contextLost || document.hidden || transparencyQuery?.matches) {
        return
      }

      const width = window.innerWidth || 1280
      const height = window.innerHeight || 800
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      const pxW = Math.max(1, Math.min(2560, Math.round(width * ratio)))
      const pxH = Math.max(1, Math.min(1600, Math.round(height * ratio)))

      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW
        canvas.height = pxH
        gl.viewport(0, 0, pxW, pxH)
      }

      const cur = opticsRef.current
      const reducedMotion = Boolean(motionQuery?.matches)

      if (!reducedMotion && lastTimestamp) {
        elapsed += Math.min(48, now - lastTimestamp) * 0.001
      }
      lastTimestamp = reducedMotion ? 0 : now

      // Gentle damped pointer interpolation
      pointerX += (targetX - pointerX) * 0.045
      pointerY += (targetY - pointerY) * 0.045

      const baseRgb = hexToRgb01(cur.baseHex, cur.isLight ? [0.95, 0.94, 0.96] : [0.06, 0.05, 0.09])
      const accentRgb = hexToRgb01(cur.accentHex, [0.73, 0.54, 0.99])
      const glowRgb = hexToRgb01(cur.glowHex, [0.97, 0.49, 0.71])

      gl.uniform2f(uniforms.resolution, pxW, pxH)
      gl.uniform2f(uniforms.pointer, pointerX, pointerY)
      gl.uniform3fv(uniforms.base, baseRgb)
      gl.uniform3fv(uniforms.accent, accentRgb)
      gl.uniform3fv(uniforms.glow, glowRgb)
      gl.uniform1f(uniforms.time, elapsed * cur.speed)
      gl.uniform1f(uniforms.lightMode, cur.isLight ? 1 : 0)
      gl.uniform1f(uniforms.signatureMode, cur.shape)

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame)
      }
    }

    function schedule() {
      if (contextLost || document.hidden || transparencyQuery?.matches) {
        stopLoop()
        return
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(drawFrame)
      }
    }

    triggerRedrawRef.current = schedule

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || motionQuery?.matches) return
      const w = window.innerWidth || 1280
      const h = window.innerHeight || 800
      targetX = (event.clientX - w * 0.5) / h
      targetY = 0.5 - event.clientY / h
    }

    const onVisibility = () => {
      if (document.hidden) stopLoop()
      else schedule()
    }

    const onResize = () => schedule()
    const onContextLost = (e: Event) => {
      e.preventDefault()
      contextLost = true
      stopLoop()
    }
    const onContextRestored = () => {
      contextLost = false
      schedule()
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    canvas.addEventListener('webglcontextlost', onContextLost)
    canvas.addEventListener('webglcontextrestored', onContextRestored)
    motionQuery?.addEventListener?.('change', schedule)
    transparencyQuery?.addEventListener?.('change', schedule)

    schedule()

    return () => {
      stopLoop()
      triggerRedrawRef.current = () => undefined
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('webglcontextrestored', onContextRestored)
      motionQuery?.removeEventListener?.('change', schedule)
      transparencyQuery?.removeEventListener?.('change', schedule)
      try {
        gl?.deleteBuffer(buffer)
        gl?.deleteProgram(program)
      } catch {
        // Ignore teardown errors when context is already lost.
      }
    }
  }, [])

  return (
    <>
      <svg aria-hidden="true" focusable="false" width="0" height="0" className="mdv-glass-filter">
        <defs>
          <filter
            id="mdv-glass-rim"
            x="0"
            y="0"
            width="1"
            height="1"
            primitiveUnits="objectBoundingBox"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={RIM_MAP_URI}
              x="0"
              y="0"
              width="1"
              height="1"
              preserveAspectRatio="none"
              result="rim"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="rim"
              scale=".034"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
      <div aria-hidden="true" className="mdv-backdrop-stage">
        <canvas ref={canvasRef} className="mdv-backdrop-canvas" />
        <div className="mdv-backdrop-grid" />
        <div className="mdv-backdrop-vignette" />
      </div>
    </>
  )
}
