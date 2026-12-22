import * as THREE from 'three'

export function random(n: number) {
  const x = Math.sin(n * 91.7 + 13.1) * 43758.5453
  return x - Math.floor(x)
}

export function smooth(t: number) {
  const x = THREE.MathUtils.clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}

export function roundedRect(width: number, height: number, radius: number) {
  const x = -width / 2
  const y = -height / 2
  const shape = new THREE.Shape()

  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)

  const geometry = new THREE.ShapeGeometry(shape, 8)
  const position = geometry.attributes.position
  const uv = geometry.attributes.uv

  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, (position.getX(i) - x) / width, (position.getY(i) - y) / height)
  }
  uv.needsUpdate = true

  return geometry
}

export function gridGeometry(columns: number, rows: number, at: (u: number, v: number) => { position: THREE.Vector3Tuple; uv: THREE.Vector2Tuple }) {
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const point = at(column / columns, row / rows)
      positions.push(...point.position)
      uvs.push(...point.uv)
    }
  }
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const a = row * (columns + 1) + column
      const b = a + columns + 1
      indices.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function lathe(profile: THREE.Vector2[], segments: number, scaleAt: (angle: number, y: number) => number, shaped: (j: number) => boolean = () => true) {
  const geometry = new THREE.LatheGeometry(profile, segments)
  const position = geometry.attributes.position
  const v = new THREE.Vector3()

  for (let i = 0; i <= segments; i++) {
    for (let j = 0; j < profile.length; j++) {
      if (!shaped(j)) continue
      const index = i * profile.length + j
      v.fromBufferAttribute(position, index)
      const scale = scaleAt(Math.atan2(v.x, v.z), v.y)
      position.setXYZ(index, v.x * scale, v.y, v.z * scale)
    }
  }
  geometry.computeVertexNormals()
  return geometry
}

export function traceOutline(outline: Array<[height: number, radius: number]>, count: number) {
  const curve = new THREE.CatmullRomCurve3(
    outline.map(([t, r]) => new THREE.Vector3(r, t, 0)),
    false,
    'centripetal'
  )
  return curve.getSpacedPoints(count)
}

export function radiusOn(points: Array<{ x: number; y: number }>, y: number) {
  const i = points.findIndex((point) => point.y >= y)
  if (i <= 0) return points[Math.max(0, i)].x
  const a = points[i - 1]
  const b = points[i]
  return a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y || 1)
}

export function paintByHeight(geometry: THREE.BufferGeometry, bottom: number, top: number, from: string, to: string, ease: (t: number) => number) {
  const position = geometry.attributes.position
  const colours = new Float32Array(position.count * 3)
  const low = new THREE.Color(from)
  const high = new THREE.Color(to)
  const c = new THREE.Color()

  for (let i = 0; i < position.count; i++) {
    c.copy(low).lerp(high, ease((position.getY(i) - bottom) / (top - bottom)))
    colours.set([c.r, c.g, c.b], i * 3)
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3))
  return geometry
}
