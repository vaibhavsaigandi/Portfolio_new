'use client'

import { useEffect, useRef } from 'react'

// The night theme's backdrop: moon, three rows of buildings and rain, drawn behind
// the page. It only runs while <html data-theme="night">.
export default function NightSky() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let stopped = false
    let cleanup = () => {}

    import('three').then((THREE) => {
      if (stopped || !canvas.current) return
      let renderer: InstanceType<typeof THREE.WebGLRenderer>
      try {
        renderer = new THREE.WebGLRenderer({ canvas: canvas.current, alpha: true, antialias: true })
      } catch {
        return
      }

      const root = document.documentElement
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
      const scene = new THREE.Scene()
      // Pixel coordinates with (0, 0) at the bottom left.
      const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10)

      const glowCanvas = document.createElement('canvas')
      glowCanvas.width = glowCanvas.height = 256
      const g = glowCanvas.getContext('2d')!
      const halo = g.createRadialGradient(128, 128, 38, 128, 128, 128)
      halo.addColorStop(0, 'rgba(255,255,255,0.22)')
      halo.addColorStop(1, 'rgba(255,255,255,0)')
      g.fillStyle = halo
      g.fillRect(0, 0, 256, 256)
      g.fillStyle = '#ffffff'
      g.beginPath()
      g.arc(128, 128, 40, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#e4e4e4'
      for (const [x, y, r] of [[112, 116, 9], [143, 138, 12], [134, 108, 5], [115, 147, 4]]) {
        g.beginPath()
        g.arc(x, y, r, 0, Math.PI * 2)
        g.fill()
      }
      const moonMap = new THREE.CanvasTexture(glowCanvas)
      moonMap.colorSpace = THREE.SRGBColorSpace
      const moon = new THREE.Mesh(new THREE.PlaneGeometry(256, 256), new THREE.MeshBasicMaterial({ map: moonMap, transparent: true }))

      const square = new THREE.PlaneGeometry(1, 1)
      square.translate(0.5, 0.5, 0)

      // Far rows are lighter, as if seen through haze.
      const rows = [
        { color: '#202020', tall: 0.34, depth: 8 },
        { color: '#151515', tall: 0.25, depth: 16 },
        { color: '#0b0b0b', tall: 0.15, depth: 28 },
      ].map((row) => ({ ...row, group: new THREE.Group() }))
      const wall = rows.map((r) => new THREE.MeshBasicMaterial({ color: r.color }))
      const glass = new THREE.MeshBasicMaterial({ color: '#cfcfcf', transparent: true, opacity: 0.4 })

      const rainGeometry = new THREE.BufferGeometry()
      const rainUniforms = { time: { value: 0 }, size: { value: new THREE.Vector2(1, 1) } }
      const rain = new THREE.LineSegments(
        rainGeometry,
        new THREE.ShaderMaterial({
          uniforms: rainUniforms,
          transparent: true,
          depthWrite: false,
          vertexShader: `
            uniform float time;
            uniform vec2 size;
            attribute vec3 drop; // x, starting height, speed (all 0..1)
            varying float fade;
            void main() {
              float y = fract(drop.y - time * (0.55 + drop.z * 0.6));
              float len = (12.0 + drop.z * 16.0) * position.y;
              vec2 p = vec2(drop.x * size.x * 1.2 - (1.0 - y) * size.x * 0.12, y * size.y + len);
              p.x += len * 0.12;
              fade = 0.07 + drop.z * 0.15;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0);
            }`,
          fragmentShader: `
            varying float fade;
            void main() { gl_FragColor = vec4(0.85, 0.85, 0.85, fade); }`,
        }),
      )
      rain.frustumCulled = false
      scene.add(moon, ...rows.map((r) => r.group), rain)

      let width = 0
      let height = 0
      let dirty = true

      const build = () => {
        width = root.clientWidth
        height = window.innerHeight
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
        renderer.setSize(width, height)
        camera.right = width
        camera.top = height
        camera.updateProjectionMatrix()

        // The same numbers every time, so the skyline keeps its shape on resize.
        let seed = 7
        const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647

        rows.forEach((row, i) => {
          row.group.clear()
          const box = (x: number, y: number, w: number, h: number, material: InstanceType<typeof THREE.Material>) => {
            const mesh = new THREE.Mesh(square, material)
            mesh.position.set(x, y, 0)
            mesh.scale.set(w, h, 1)
            row.group.add(mesh)
          }
          for (let x = -60; x < width + 60; ) {
            const w = 36 + random() * 60
            const h = height * row.tall * (0.45 + random() * 0.55)
            box(x, -60, w, h + 60, wall[i])
            if (random() > 0.6) box(x + w * 0.3, h, w * 0.4, 12 + random() * 20, wall[i])
            if (random() > 0.75) box(x + w * 0.5, h, 2, 36, wall[i])
            for (let wy = 14; wy < h - 12; wy += 17) {
              for (let wx = 8; wx < w - 10; wx += 13) {
                if (random() > 0.9) box(x + wx, wy, 4, 7, glass)
              }
            }
            x += w + random() * 6
          }
        })

        const drops = width < 700 ? 220 : 520
        const corners = new Float32Array(drops * 6)
        const data = new Float32Array(drops * 6)
        for (let i = 0; i < drops; i++) {
          const drop = [Math.random(), Math.random(), Math.random()]
          corners.set([0, 0, 0, 0, 1, 0], i * 6)
          data.set([...drop, ...drop], i * 6)
        }
        rainGeometry.setAttribute('position', new THREE.BufferAttribute(corners, 3))
        rainGeometry.setAttribute('drop', new THREE.BufferAttribute(data, 3))
        rainUniforms.size.value.set(width, height)

        const margin = (width - 744) / 2
        const wide = margin > 150
        moon.position.set(margin / 2, height - 180, 0)
        moon.scale.setScalar(Math.min(1.35, margin / 190))
        moon.visible = wide // no room for it on narrow screens
        dirty = true
      }

      const pointer = { x: 0 }
      let drift = 0
      let sink = 0
      let last = performance.now()
      let frame = 0
      const tick = (now: number) => {
        frame = requestAnimationFrame(tick)
        const dt = Math.min((now - last) / 1000, 0.05)
        last = now
        const still = calm.matches
        if (still && !dirty) return
        dirty = false
        const ease = still ? 1 : 1 - Math.exp(-3 * dt)
        const progress = window.scrollY / Math.max(1, document.body.scrollHeight - height)
        drift += ((still ? 0 : pointer.x) - drift) * ease
        sink += ((still ? 0 : progress) - sink) * ease
        for (const row of rows) row.group.position.set(-drift * row.depth, -sink * row.depth * 1.6, 0)
        rain.visible = !still
        if (!still) rainUniforms.time.value += dt
        renderer.render(scene, camera)
      }

      const onMove = (e: PointerEvent) => { pointer.x = e.clientX / window.innerWidth - 0.5 }
      const onScroll = () => { dirty = true }
      const sync = () => {
        cancelAnimationFrame(frame)
        if (root.dataset.theme !== 'night') return
        build()
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
      const watcher = new MutationObserver(sync)
      watcher.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
      window.addEventListener('resize', sync)
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('scroll', onScroll, { passive: true })
      calm.addEventListener('change', onScroll)
      sync()

      cleanup = () => {
        cancelAnimationFrame(frame)
        watcher.disconnect()
        window.removeEventListener('resize', sync)
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('scroll', onScroll)
        calm.removeEventListener('change', onScroll)
        renderer.dispose()
      }
    })

    return () => { stopped = true; cleanup() }
  }, [])

  return <canvas ref={canvas} className="sky" aria-hidden="true" />
}
