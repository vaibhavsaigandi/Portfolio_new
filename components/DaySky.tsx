'use client'

import { useEffect, useRef } from 'react'

// The day theme's backdrop, an original "brand new day": a rising sun, drifting clouds,
// birds and a city skyline in morning light. It only runs while <html data-theme="day">.
export default function DaySky() {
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

      const texture = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
        const c = document.createElement('canvas')
        c.width = w
        c.height = h
        draw(c.getContext('2d')!)
        const t = new THREE.CanvasTexture(c)
        t.colorSpace = THREE.SRGBColorSpace
        return t
      }
      const sunMap = texture(256, 256, (g) => {
        const halo = g.createRadialGradient(128, 128, 36, 128, 128, 128)
        halo.addColorStop(0, 'rgba(255,196,90,0.7)')
        halo.addColorStop(1, 'rgba(255,196,90,0)')
        g.fillStyle = halo
        g.fillRect(0, 0, 256, 256)
        g.fillStyle = '#ffc44d'
        g.beginPath()
        g.arc(128, 128, 42, 0, Math.PI * 2)
        g.fill()
      })
      const cloudMap = texture(256, 128, (g) => {
        g.fillStyle = '#ffffff'
        g.beginPath()
        for (const [x, y, r] of [[62, 84, 30], [104, 62, 42], [152, 70, 36], [192, 86, 28]]) {
          g.moveTo(x + r, y)
          g.arc(x, y, r, 0, Math.PI * 2)
        }
        g.rect(62, 84, 130, 30)
        g.fill()
      })
      const birdMap = texture(64, 32, (g) => {
        g.strokeStyle = '#34495c'
        g.lineWidth = 4
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(4, 14)
        g.quadraticCurveTo(20, 2, 32, 20)
        g.quadraticCurveTo(44, 2, 60, 14)
        g.stroke()
      })

      const flat = (map: InstanceType<typeof THREE.CanvasTexture>, opacity = 1) =>
        new THREE.MeshBasicMaterial({ map, opacity, transparent: true, depthWrite: false })
      const sun = new THREE.Mesh(new THREE.PlaneGeometry(256, 256), flat(sunMap))
      const cloudShape = new THREE.PlaneGeometry(220, 110)
      const cloudMaterial = flat(cloudMap, 0.8)
      const clouds = Array.from({ length: 5 }, (_, i) => ({
        mesh: new THREE.Mesh(cloudShape, cloudMaterial),
        start: (i * 0.23 + 0.08) % 1,
        level: [0.84, 0.66, 0.92, 0.5, 0.76][i],
        size: [1, 0.7, 0.8, 0.55, 1.15][i],
        speed: 7 + i * 2,
      }))
      const birdShape = new THREE.PlaneGeometry(30, 15)
      const birdMaterial = flat(birdMap)
      const birds = Array.from({ length: 6 }, (_, i) => ({ mesh: new THREE.Mesh(birdShape, birdMaterial), i }))

      // Two rows of buildings, the nearer one with lit windows.
      const rows = [
        { color: '#c3d5e3', tall: 0.17, depth: 10, windows: false },
        { color: '#9fb8cc', tall: 0.11, depth: 24, windows: true },
      ].map((row) => ({ ...row, group: new THREE.Group(), material: new THREE.MeshBasicMaterial({ color: row.color }) }))
      const pane = new THREE.PlaneGeometry(5, 7)
      const glow = new THREE.MeshBasicMaterial({ color: '#fff0c4' })

      scene.add(sun, ...clouds.map((c) => c.mesh), ...birds.map((b) => b.mesh), ...rows.map((r) => r.group))

      let width = 0
      let height = 0
      let dirty = true
      let sunTop = 0
      let risen = 0 // 0 to 1, restarts each time the day theme is switched on

      const build = () => {
        width = root.clientWidth
        height = window.innerHeight
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
        renderer.setSize(width, height)
        camera.right = width
        camera.top = height
        camera.updateProjectionMatrix()

        let seed = 11
        const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
        for (const row of rows) {
          for (const child of row.group.children) {
            const mesh = child as InstanceType<typeof THREE.Mesh>
            if (mesh.geometry !== pane) mesh.geometry.dispose()
          }
          row.group.clear()
          for (let x = -50; x < width + 50; ) {
            const w = 34 + random() * 56
            const h = height * row.tall * (0.4 + random() * 0.6)
            const block = new THREE.Mesh(new THREE.PlaneGeometry(w, h + 60), row.material)
            block.position.set(x + w / 2, (h - 60) / 2, 0)
            row.group.add(block)
            if (row.windows) {
              for (let wx = x + 10; wx < x + w - 8; wx += 14) {
                for (let wy = h - 14; wy > 8; wy -= 18) {
                  if (random() < 0.7) continue
                  const light = new THREE.Mesh(pane, glow)
                  light.position.set(wx, wy, 0)
                  row.group.add(light)
                }
              }
            }
            x += w + random() * 14
          }
        }

        const margin = (width - 744) / 2
        sun.visible = margin > 150
        sun.position.set(margin / 2, sun.position.y, 0)
        sunTop = height - 180
        sun.scale.setScalar(Math.min(1.35, margin / 190))
        dirty = true
      }

      const pointer = { x: 0 }
      let drift = 0
      let time = 0
      let last = performance.now()
      let frame = 0
      const tick = (now: number) => {
        frame = requestAnimationFrame(tick)
        const dt = Math.min((now - last) / 1000, 0.05)
        last = now
        const still = calm.matches
        if (still && !dirty) return
        dirty = false
        if (!still) time += dt
        drift += ((still ? 0 : pointer.x) - drift) * (still ? 1 : 1 - Math.exp(-3 * dt))
        for (const row of rows) row.group.position.x = -drift * row.depth
        risen = still ? 1 : Math.min(1, risen + dt / 2.5)
        sun.position.y = sunTop - 110 * Math.pow(1 - risen, 3)
        for (const c of clouds) {
          const span = width + 260
          c.mesh.position.set(((c.start * span + time * c.speed) % span) - 130, height * c.level, 0)
          c.mesh.scale.setScalar(c.size * (width < 700 ? 0.7 : 1))
        }
        for (const { mesh, i } of birds) {
          const span = width + 400
          const x = ((width * 0.62 + time * 38 - i * 34) % span) - 100
          const y = height * 0.8 - Math.abs(i - 2) * 16 + Math.sin(time * 0.9 + i) * 8
          mesh.position.set(x, y, 0)
          mesh.scale.y = still ? 1 : 0.55 + 0.45 * Math.sin(time * 7 + i * 0.8)
        }
        renderer.render(scene, camera)
      }

      const onMove = (e: PointerEvent) => { pointer.x = e.clientX / window.innerWidth - 0.5 }
      const onScroll = () => { dirty = true }
      const sync = () => {
        cancelAnimationFrame(frame)
        if (root.dataset.theme !== 'day') return
        build()
        risen = 0
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
      const onResize = () => { if (root.dataset.theme === 'day') build() }
      const watcher = new MutationObserver(sync)
      watcher.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
      window.addEventListener('resize', onResize)
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('scroll', onScroll, { passive: true })
      calm.addEventListener('change', onScroll)
      sync()

      cleanup = () => {
        cancelAnimationFrame(frame)
        watcher.disconnect()
        window.removeEventListener('resize', onResize)
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('scroll', onScroll)
        calm.removeEventListener('change', onScroll)
        renderer.dispose()
      }
    })

    return () => { stopped = true; cleanup() }
  }, [])

  return <canvas ref={canvas} className="daysky" aria-hidden="true" />
}
