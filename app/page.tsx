"use client"

import Boids from "@/lib/boids/boids"
import Vector from "@/lib/vector/vector"
import { useEffect, useRef } from "react"

const Page = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current

    if (!canvas) return

    const ctx = canvas.getContext('2d')

    if (!ctx) return

    let frameId = 0
    const boids: Boids[] = []
    let pointer: Vector | null = null
    let backgroundGradient: CanvasGradient | null = null
    let pointerPulse = 0

    const updateCanvasSize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight

      backgroundGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
      backgroundGradient.addColorStop(0, "rgba(7, 15, 31, 0.2)")
      backgroundGradient.addColorStop(0.45, "rgba(12, 28, 52, 0.16)")
      backgroundGradient.addColorStop(1, "rgba(31, 57, 91, 0.12)")
    }

    const init = () => {
      updateCanvasSize()
      for (let i = 0; i < 100; i++)
        boids.push(new Boids(canvas))
    }

    const handlePointerMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer = new Vector(
        event.clientX - rect.left,
        event.clientY - rect.top,
      )
    }

    const handlePointerLeave = () => {
      pointer = null
    }

    const paintBackground = () => {
      ctx.clearRect(0,0,canvas.width,canvas.height)

      if (backgroundGradient) {
        ctx.fillStyle = backgroundGradient
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }

      if (pointer) {
        pointerPulse += 0.08
        const radius = 110 + Math.sin(pointerPulse) * 10
        const pointerGlow = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          radius,
        )
        pointerGlow.addColorStop(0, "rgba(143, 223, 255, 0.08)")
        pointerGlow.addColorStop(0.5, "rgba(92, 180, 255, 0.05)")
        pointerGlow.addColorStop(1, "rgba(92, 180, 255, 0)")
        ctx.fillStyle = pointerGlow
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }
    }

    const animate = (time: number) => {
      paintBackground()

      frameId = requestAnimationFrame(animate)

      for (const boid of boids) {
        boid.flock(boids, pointer, time)
        boid.simmulate()
      }
    }

    init()
    canvas.style.background =
      "radial-gradient(circle at top, #163153 0%, #091221 55%, #040812 100%)"
    window.addEventListener("resize", updateCanvasSize)
    canvas.addEventListener("mousemove", handlePointerMove)
    canvas.addEventListener("mouseleave", handlePointerLeave)
    frameId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener("resize", updateCanvasSize)
      canvas.removeEventListener("mousemove", handlePointerMove)
      canvas.removeEventListener("mouseleave", handlePointerLeave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        display: "block",
        height: "100vh",
        width: "100vw",
        cursor: "none",
      }}
    ></canvas>
  )
}

export default Page
