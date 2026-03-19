export default class Vector {
    constructor(public x: number = 0, public y: number = 0) { }

    initilizeRandom(xConstraint: number = 1, yConstraint: number = 1) {
        this.x = (Math.random() - 0.5) * xConstraint
        this.y = (Math.random() - 0.5) * yConstraint
    }

    set(x:number,y:number){
        this.x=x
        this.y=y
    }

    add(v: Vector): Vector {
        return new Vector(this.x + v.x, this.y + v.y)
    }

    distance(v: Vector): number {
        return Math.hypot(this.x - v.x, this.y - v.y)
    }

    div(num: number): Vector {
        if (num === 0) return new Vector(0, 0)
        return new Vector(this.x / num, this.y / num)
    }

    sub(v: Vector): Vector {
        return new Vector(this.x - v.x, this.y - v.y)
    }

    mult(num: number): Vector {
        return new Vector(this.x * num, this.y * num)
    }

    mag(): number {
        return Math.hypot(this.x, this.y)
    }

    normalize(): this {
        const m = this.mag()
        if (m !== 0) {
            this.x /= m
            this.y /= m
        }
        return this
    }

    limit(max: number): this {
        const m = this.mag()
        if (m > max) {
            this.normalize()
            this.x *= max
            this.y *= max
        }
        return this
    }

    setMagnitude(n: number): this {
        const mag = this.mag()

        if (mag !== 0) {
            this.x = (this.x / mag) * n
            this.y = (this.y / mag) * n
        }

        return this
    }
}
