'use client'

import { useEffect, useRef } from 'react'
import { sections } from './sections'

// One canvas over the page. Index starts in the intro (#stage) and, on wide
// screens, glides into the left margin and stays with you as you scroll.
export default function Scene() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let stopped = false
    let cleanup = () => {}

    // Loaded after the page, so Three.js never delays the text.
    Promise.all([import('three'), import('./index3d')]).then(([THREE, model]) => {
      if (stopped || !canvas.current) return
      let renderer: InstanceType<typeof THREE.WebGLRenderer>
      try {
        renderer = new THREE.WebGLRenderer({ canvas: canvas.current, alpha: true, antialias: true })
      } catch {
        return // no WebGL: the flat drawing stays
      }

      const root = document.documentElement
      let themeWatcher: MutationObserver | undefined
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
      const dark = window.matchMedia('(prefers-color-scheme: dark)')

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(30, 1, 10, 20000)
      const light = new THREE.DirectionalLight(0xffffff, 2.2)
      light.position.set(-0.6, 0.8, 1)
      scene.add(light, new THREE.AmbientLight(0xffffff, 1.1))

      const materials = model.makeMaterials()
      const paint = () => {
        const css = getComputedStyle(root)
        const ink = css.getPropertyValue('--ink').trim()
        materials.paper.color.set(css.getPropertyValue('--paper').trim())
        materials.ink.color.set(ink)
        materials.outline.color.set(ink)
        materials.glass.color.set(ink)
        const night = root.dataset.theme === 'night'
        index.hat.visible = night
                dirty = true
      }

      const rig = new THREE.Group()
      const index = model.makeIndex(materials)
      const cards = Array.from({ length: 12 }, () => model.makeCard(materials))
      rig.add(index.body, ...cards)
      scene.add(rig)

      let width = 0
      let height = 0
      let dirty = true
      const resize = () => {
        width = root.clientWidth
        height = window.innerHeight
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
        renderer.setSize(width, height)
        camera.aspect = width / height
        // At z = 0, one world unit is one CSS pixel.
        camera.position.z = height / 2 / Math.tan((15 * Math.PI) / 180)
        camera.updateProjectionMatrix()
        dirty = true
      }

      const pointer = { x: width / 2, y: height / 3 }
      const centre = { x: 0, y: 0, r: 0 }
      let spin = 0
      let hop = 0
      const onMove = (e: PointerEvent) => { pointer.x = e.clientX; pointer.y = e.clientY }
      const onClick = (e: MouseEvent) => {
        if (calm.matches || (e.target as Element).closest('a, button, input, select, textarea, summary, dialog')) return
        if (Math.hypot(e.clientX - centre.x, e.clientY - centre.y) < centre.r) { spin += Math.PI * 2; hop = 1 }
      }
      const onScroll = () => { dirty = true }

      let dock = 0
      let turned = 0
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
        // Frame-rate independent easing: the same feel at 60 Hz and 120 Hz.
        const ease = (rate: number) => (still ? 1 : 1 - Math.exp(-rate * dt))

        const stage = document.getElementById('stage')?.getBoundingClientRect()
        if (!stage) return
        let section = 'about'
        for (const [id] of sections) {
          if ((document.getElementById(id)?.getBoundingClientRect().top ?? 1e9) < height * 0.4) section = id
        }
        if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) section = 'contact'

        const margin = (width - 744) / 2
        const canDock = width >= 1150
        // Narrow screens: once the intro is scrolled away there is nothing to draw.
        if (!canDock && stage.bottom < -100) {
          if (rig.visible) {
            rig.visible = false
            renderer.render(scene, camera)
          }
          return
        }
        rig.visible = true
        const wantDock = canDock && stage.top + stage.height / 2 < height * 0.2 ? 1 : 0
        dock += (wantDock - dock) * ease(4.5)
        if (!canDock) dock = 0
        const t = dock * dock * (3 - 2 * dock)

        const lerp = THREE.MathUtils.lerp
        const home = { x: stage.left + stage.width / 2, y: stage.top + stage.height / 2, s: Math.min(stage.width / 290, stage.height / 270) }
        const side = { x: margin / 2, y: height - 190, s: Math.min(0.66, margin / 340) }
        const x = lerp(home.x, side.x, t)
        const y = lerp(home.y, side.y, t)
        const s = lerp(home.s, side.s, t)
        rig.position.set(x - width / 2, height / 2 - y, 0)
        rig.scale.setScalar(s)
        centre.x = x
        centre.y = y
        centre.r = 110 * s

        const lookX = still ? 0 : THREE.MathUtils.clamp((pointer.x - x) / (width / 2), -1, 1)
        const lookY = still ? 0 : THREE.MathUtils.clamp((pointer.y - y) / (height / 2), -1, 1)
        turned += (spin - turned) * ease(5)
        hop += (0 - hop) * ease(4)
        const body = index.body
        body.rotation.y += (lookX * 0.5 + turned - body.rotation.y) * ease(7)
        body.rotation.x += (lookY * 0.22 - body.rotation.x) * ease(7)
        body.rotation.z = still ? 0 : Math.sin(time * 1.1) * 0.025
        body.position.y = still ? 0 : Math.sin(time * 1.8) * 5 + Math.sin(hop * Math.PI) * 45
        for (const pupil of index.pupils) {
          const base = pupil.userData.home
          pupil.position.x += (base.x + lookX * 5 - pupil.position.x) * ease(14)
          pupil.position.y += (base.y - lookY * 7 - pupil.position.y) * ease(14)
        }
        const waving = !still && (section === 'contact' || hop > 0.05)
        const arm = waving ? -1.9 + Math.sin(time * 9) * 0.35 : 0
        index.wave.rotation.z += (arm - index.wave.rotation.z) * ease(8)

        cards.forEach((card, i) => {
          const pose = model.formation(section, i, cards.length, time)
          const k = ease(4)
          card.position.x += (pose.x - card.position.x) * k
          card.position.y += (pose.y - card.position.y) * k
          card.position.z += (pose.z - card.position.z) * k
          card.rotation.z += (pose.tilt - card.rotation.z) * k
          card.scale.setScalar(card.scale.x + (pose.size - card.scale.x) * k)
        })

        renderer.render(scene, camera)
      }

      resize()
      paint()
      themeWatcher = new MutationObserver(paint)
      themeWatcher.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
      window.addEventListener('resize', resize)
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('click', onClick)
      dark.addEventListener('change', paint)
      calm.addEventListener('change', onScroll)
      root.classList.add('has-3d')
      frame = requestAnimationFrame(tick)

      cleanup = () => {
        cancelAnimationFrame(frame)
        themeWatcher?.disconnect()
        window.removeEventListener('resize', resize)
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('click', onClick)
        dark.removeEventListener('change', paint)
        calm.removeEventListener('change', onScroll)
        root.classList.remove('has-3d')
        scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose() })
        for (const m of Object.values(materials)) m.dispose()
        renderer.dispose()
      }
    })

    return () => { stopped = true; cleanup() }
  }, [])

  return <canvas ref={canvas} className="scene" aria-hidden="true" />
}
