import Vector from "@/lib/vector/vector"

export default class Boids {
    position: Vector
    velocity: Vector
    accelration: Vector
    heading: number
    headingVelocity: number
    scale: number
    driftSeed: number
    flapPhase: number
    panicLevel: number

    canvas: HTMLCanvasElement
    ctx: CanvasRenderingContext2D

    radius: number = 12

    maxForce: number = 0.12
    maxSpeed: number = 2.1
    minSpeed: number = 1.05

    constructor(canvas: HTMLCanvasElement) {
        this.position = new Vector(
            Math.random() * canvas.width,
            Math.random() * canvas.height,
        )

        this.velocity = new Vector()
        this.velocity.initilizeRandom(5, 5)

        this.accelration = new Vector()
        this.heading = Math.atan2(this.velocity.y, this.velocity.x)
        this.headingVelocity = 0
        this.scale = 0.75 + Math.random() * 0.5
        this.driftSeed = Math.random() * Math.PI * 2
        this.flapPhase = Math.random() * Math.PI * 2
        this.panicLevel = 0

        this.canvas = canvas
        const ctx = canvas.getContext('2d')

        if (!ctx) throw new Error("Canvas Context Not supported")

        this.ctx = ctx
    }

    lerpAngle(current: number, target: number, amount: number) {
        let delta = target - current

        while (delta > Math.PI) {
            delta -= Math.PI * 2
        }

        while (delta < -Math.PI) {
            delta += Math.PI * 2
        }

        return current + delta * amount
    }

    angleDelta(current: number, target: number) {
        let delta = target - current

        while (delta > Math.PI) {
            delta -= Math.PI * 2
        }

        while (delta < -Math.PI) {
            delta += Math.PI * 2
        }

        return delta
    }

    smoothHeading(target: number) {
        const delta = this.angleDelta(this.heading, target)
        const speedRatio = Math.min(1, this.velocity.mag() / this.maxSpeed)
        const responsiveness = 0.06 + speedRatio * 0.08
        const damping = 0.72

        this.headingVelocity += delta * responsiveness
        this.headingVelocity *= damping
        this.heading += this.headingVelocity

        return this.heading
    }

    edge() {
        if (this.position.x < 0) {
            this.position.x = this.canvas.width
        }
        else if (this.position.x > this.canvas.width) {
            this.position.x = 0
        }

        if (this.position.y < 0) {
            this.position.y = this.canvas.height
        }
        else if (this.position.y > this.canvas.height) {
            this.position.y = 0
        }
    }

    draw() {
        const targetHeading = Math.atan2(this.velocity.y, this.velocity.x)
        this.heading = this.smoothHeading(targetHeading)
        const speedRatio = Math.min(1, this.velocity.mag() / this.maxSpeed)
        const birdWidth = this.radius * this.scale * 2.1
        const birdHeight = this.radius * this.scale * 1.35
        const flap = Math.sin(this.flapPhase)
        const wingLift = flap * birdHeight * 0.38

        this.ctx.save()
        this.ctx.translate(this.position.x, this.position.y)
        this.ctx.rotate(this.heading)
        this.ctx.globalAlpha = 0.58 + speedRatio * 0.35
        this.ctx.fillStyle = "rgba(80, 140, 200, 0.1)"
        this.ctx.beginPath()
        this.ctx.ellipse(
            -birdWidth * 0.08,
            birdHeight * 0.32,
            birdWidth * 0.3,
            birdHeight * 0.2,
            0,
            0,
            Math.PI * 2,
        )
        this.ctx.fill()

        this.ctx.strokeStyle = "#eef6ff"
        this.ctx.lineWidth = Math.max(1.4, this.scale * 1.8)
        this.ctx.lineCap = "round"

        this.ctx.beginPath()
        this.ctx.moveTo(0, 0)
        this.ctx.quadraticCurveTo(
            -birdWidth * 0.22,
            -birdHeight * 0.18 - wingLift,
            -birdWidth * 0.56,
            -birdHeight * 0.04,
        )
        this.ctx.stroke()

        this.ctx.beginPath()
        this.ctx.moveTo(0, 0)
        this.ctx.quadraticCurveTo(
            -birdWidth * 0.22,
            birdHeight * 0.18 + wingLift,
            -birdWidth * 0.56,
            birdHeight * 0.04,
        )
        this.ctx.stroke()

        this.ctx.globalAlpha = 0.4 + speedRatio * 0.2
        this.ctx.strokeStyle = "#b9d8f6"
        this.ctx.lineWidth = Math.max(0.8, this.scale)
        this.ctx.beginPath()
        this.ctx.moveTo(birdWidth * 0.08, 0)
        this.ctx.lineTo(-birdWidth * 0.12, 0)
        this.ctx.stroke()

        this.ctx.restore()
    }

    applyForce(force: Vector) {
        this.accelration = this.accelration.add(force)
    }

    align(boids: Boids[]) {
        const perceptionRadius = 50
        let steering = new Vector()
        let total = 0

        for (const others of boids) {
            const d = others.position.distance(this.position)

            if (others != this && d < perceptionRadius) {
                steering=steering.add(others.velocity)
                total++
            }
        }

        if (total > 0) {
            steering=steering.div(total)
            steering=steering.setMagnitude(this.maxSpeed)
            steering=steering.sub(this.velocity)
            steering=steering.limit(this.maxForce)
        }

        return steering
    }

    cohesion(boids: Boids[]) {
        const perceptionRadius = 50
        let steering = new Vector()
        let total = 0

        for (const others of boids) {
            const d = others.position.distance(this.position)

            if (others != this && d < perceptionRadius) {
                steering=steering.add(others.position)
                total++
            }
        }

        if (total > 0) {
            steering=steering.div(total)
            steering=steering.sub(this.position)
            steering=steering.setMagnitude(this.maxSpeed)
            steering=steering.sub(this.velocity)
            steering=steering.limit(this.maxForce)
        }

        return steering
    }

    separation(boids: Boids[]) {
        const perceptionRadius = 24
        let steering = new Vector()
        let total = 0

        for (const others of boids) {
            const d = others.position.distance(this.position)

            if (others != this && d < perceptionRadius && d > 0) {
                const diff = this.position.sub(others.position).div(d)
                steering = steering.add(diff)
                total++
            }
        }

        if (total > 0) {
            steering = steering.div(total)
            steering = steering.setMagnitude(this.maxSpeed)
            steering = steering.sub(this.velocity)
            steering = steering.limit(this.maxForce)
        }

        return steering
    }

    windDrift(time: number) {
        const waveX = Math.sin(time * 0.00035 + this.position.y * 0.012 + this.driftSeed)
        const waveY = Math.cos(time * 0.00028 + this.position.x * 0.01 + this.driftSeed * 1.7)

        return new Vector(waveX, waveY).setMagnitude(this.maxForce * 0.28)
    }

    repelFromPoint(point: Vector | null) {
        if (!point) {
            return new Vector()
        }

        const influenceRadius = 120
        const d = this.position.distance(point)

        if (d === 0 || d > influenceRadius) {
            return new Vector()
        }

        const t = 1 - d / influenceRadius
        const strength = t * t * (3 - 2 * t)

        return this.position
            .sub(point)
            .setMagnitude(this.maxSpeed)
            .sub(this.velocity)
            .limit(this.maxForce * 3.2 * strength)
    }

    pointerInfluence(point: Vector | null) {
        if (!point) {
            return 0
        }

        const influenceRadius = 170
        const d = this.position.distance(point)

        if (d >= influenceRadius) {
            return 0
        }

        const t = 1 - d / influenceRadius
        return t * t * (3 - 2 * t)
    }

    flock(boids: Boids[], pointer: Vector | null = null, time: number = 0) {
        this.accelration.set(0, 0)
        const panic = this.pointerInfluence(pointer)
        this.panicLevel += (panic - this.panicLevel) * 0.14

        const alignment = this.align(boids).mult(1.05)
        const cohesion = this.cohesion(boids).mult(0.34)
        const separation = this.separation(boids).mult(1.2 + this.panicLevel * 0.45)
        const pointerRepulsion = this.repelFromPoint(pointer).mult(2 + this.panicLevel * 1.2)
        const drift = this.windDrift(time)

        this.applyForce(alignment)
        this.applyForce(cohesion)
        this.applyForce(separation)
        this.applyForce(pointerRepulsion)
        this.applyForce(drift)
    }

    simmulate() {
        this.edge()
        const currentMaxSpeed = this.maxSpeed + this.panicLevel * 1.1
        const currentMinSpeed = this.minSpeed + this.panicLevel * 0.5

        this.velocity = this.velocity.add(this.accelration).limit(currentMaxSpeed)

        if (this.velocity.mag() < currentMinSpeed) {
            this.velocity = this.velocity.setMagnitude(currentMinSpeed)
        }

        this.position = this.position.add(this.velocity)
        this.flapPhase += 0.06 + (this.velocity.mag() / currentMaxSpeed) * 0.12 + this.panicLevel * 0.42
        this.accelration.set(0, 0)
        this.draw()
    }

}
