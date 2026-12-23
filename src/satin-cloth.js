// Verlet cloth with stretch, shear and bend constraints. Coordinates are in
// the table plane (x/y), with z representing height above the surface.
export class SatinCloth {
  constructor(width, height, columns = 42, rows = 39) {
    this.width = width
    this.height = height
    this.columns = columns
    this.rows = rows
    const count = (columns + 1) * (rows + 1)
    this.rest = new Float32Array(count * 3)
    this.position = new Float32Array(count * 3)
    this.previous = new Float32Array(count * 3)
    this.anchor = new Float32Array(count * 3)
    this.grab = null
    this.constraints = []
    for (let y = 0; y <= rows; y++) {
      for (let x = 0; x <= columns; x++) {
        const i = (y * (columns + 1) + x) * 3
        this.rest[i] = (x / columns - .5) * width
        this.rest[i + 1] = (.5 - y / rows) * height
        const edge = Math.max(Math.abs(x / columns * 2 - 1), Math.abs(y / rows * 2 - 1))
        this.anchor[i] = .025 + .18 * Math.max(0, (edge - .78) / .22) ** 2
      }
    }
    const link = (a, b, stiffness) => {
      const dx = this.rest[a * 3] - this.rest[b * 3]
      const dy = this.rest[a * 3 + 1] - this.rest[b * 3 + 1]
      this.constraints.push([a * 3, b * 3, Math.hypot(dx, dy), stiffness])
    }
    for (let y = 0; y <= rows; y++) {
      for (let x = 0; x <= columns; x++) {
        const a = y * (columns + 1) + x
        if (x < columns) link(a, a + 1, .95)
        if (y < rows) link(a, a + columns + 1, .95)
        if (x < columns && y < rows) {
          link(a, a + columns + 2, .7)
          link(a + 1, a + columns + 1, .7)
        }
        if (x + 2 <= columns) link(a, a + 2, .24)
        if (y + 2 <= rows) link(a, a + 2 * (columns + 1), .24)
      }
    }
    this.reset(true)
  }

  reset(drop) {
    this.grab = null
    this.position.set(this.rest)
    if (drop) {
      for (let i = 0; i < this.position.length; i += 3) {
        this.position[i + 2] = .72 + .035 * Math.sin(this.rest[i] * 5 + this.rest[i + 1] * 4)
      }
    }
    this.previous.set(this.position)
  }

  start(u, v, x, y) {
    const col = Math.max(0, Math.min(this.columns, Math.round(u * this.columns)))
    const row = Math.max(0, Math.min(this.rows, Math.round((1 - v) * this.rows)))
    const index = (row * (this.columns + 1) + col) * 3
    this.grab = { index, x: this.position[index], y: this.position[index + 1], targetX: x, targetY: y }
  }

  move(x, y) {
    if (this.grab) Object.assign(this.grab, { targetX: x, targetY: y })
  }

  release() {
    if (!this.grab) return
    const pin = this.grab.index
    const x = this.rest[pin], y = this.rest[pin + 1]
    this.grab = null
    // An outward-moving impulse propagates through the stretch constraints.
    for (let i = 0; i < this.position.length; i += 3) {
      const d = Math.hypot(this.rest[i] - x, this.rest[i + 1] - y)
      this.previous[i + 2] = this.position[i + 2] - .013 * Math.cos(d * 23) * Math.exp(-d * 2)
    }
  }

  step() {
    const p = this.position, old = this.previous, rest = this.rest, grab = this.grab
    if (grab) {
      const dx = grab.targetX - grab.x, dy = grab.targetY - grab.y
      const scale = Math.min(1, .06 / (Math.hypot(dx, dy) || 1))
      grab.x += dx * scale
      grab.y += dy * scale
    }
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i], y = p[i + 1], z = p[i + 2]
      const velocity = value => Math.max(-.05, Math.min(.05, value)) * .965
      const anchor = this.anchor[i]
      let nx = x + velocity(x - old[i]) + (rest[i] - x) * anchor
      let ny = y + velocity(y - old[i + 1]) + (rest[i + 1] - y) * anchor
      let nz = z + velocity(z - old[i + 2]) - .00065
      if (grab) {
        const pin = grab.index
        const dx = rest[i] - rest[pin], dy = rest[i + 1] - rest[pin + 1]
        const weight = Math.exp(-(dx * dx + dy * dy) / .14) * .075
        nx += (grab.x + dx * .62 - nx) * weight
        ny += (grab.y + dy * .62 - ny) * weight
        nz += (.38 - nz) * weight
      }
      old[i] = x
      old[i + 1] = y
      old[i + 2] = z
      p[i] = nx
      p[i + 1] = ny
      p[i + 2] = Math.max(0, nz)
    }
    for (let iteration = 0; iteration < 5; iteration++) {
      for (const [a, b, length, stiffness] of this.constraints) {
        const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2]
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz)
        if (distance < 1e-7) continue
        const correction = (distance - length) / distance * .5 * stiffness
        p[a] += dx * correction
        p[a + 1] += dy * correction
        p[a + 2] += dz * correction
        p[b] -= dx * correction
        p[b + 1] -= dy * correction
        p[b + 2] -= dz * correction
      }
      for (let i = 2; i < p.length; i += 3) p[i] = Math.max(0, p[i])
      if (grab) {
        p[grab.index] = grab.x
        p[grab.index + 1] = grab.y
        p[grab.index + 2] = .38
      }
    }
    // Contact friction prevents sliding indefinitely on the table.
    for (let i = 0; i < p.length; i += 3) {
      if (p[i + 2] < .002) {
        old[i] = p[i] + (old[i] - p[i]) * .7
        old[i + 1] = p[i + 1] + (old[i + 1] - p[i + 1]) * .7
      }
    }
  }
}
