export class ValidationError extends Error {
  constructor(missing, invalid) {
    const parts = []
    if (missing.length) parts.push(`缺少参数: ${missing.join(', ')}`)
    if (invalid.length) parts.push(`参数类型错误: ${invalid.join(', ')}`)
    super(parts.join('；') || '参数错误')
    this.name = 'ValidationError'
    this.missing = missing
    this.invalid = invalid
  }
}

function readNumber(value, kind) {
  let number = null
  if (typeof value === 'number' && Number.isFinite(value)) number = value
  else if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) number = parsed
  }
  if (number === null) return null
  if (kind === 'int' && !Number.isInteger(number)) return null
  return number
}

function collect(field, value, path, missing, invalid, target) {
  if (value === undefined) {
    missing.push(path)
    return
  }
  if (field.type === 'object') {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      invalid.push(path)
      return
    }
    const nested = {}
    for (const child of field.fields) {
      collect(child, value[child.key], `${path}.${child.key}`, missing, invalid, nested)
    }
    target[field.key] = nested
    return
  }
  if (field.type === 'int' || field.type === 'float') {
    const number = readNumber(value, field.type)
    if (number === null) invalid.push(path)
    else target[field.key] = number
    return
  }
  if (field.type === 'bool') {
    if (typeof value !== 'boolean') invalid.push(path)
    else target[field.key] = value
    return
  }
  if (typeof value !== 'string') {
    invalid.push(path)
    return
  }
  target[field.key] = value.trim()
}

function isDefault(field, value) {
  if (field.type === 'object') {
    return field.fields.every((child) => isDefault(child, value[child.key]))
  }
  if (field.type === 'int' || field.type === 'float') return value === field.default
  if (field.type === 'bool') return value === field.default
  return value === field.default
}

function categoricalDelta(value) {
  let hash = 2166136261
  const text = String(value)
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const magnitude = 0.35 + ((hash >>> 0) % 165) / 100
  return -Number(magnitude.toFixed(2))
}

function numericDelta(value, field) {
  const scale = field.default === 0 ? 1 : Math.abs(field.default)
  const shaped = Math.tanh((value - field.default) / scale)
  const weight = field.weight ?? 1.8
  if (field.direction === 'higher-better') return shaped * weight
  if (field.direction === 'higher-worse') return -shaped * weight
  return -Math.abs(shaped) * weight
}

function effect(field, value) {
  if (field.type === 'object') {
    return field.fields.reduce((sum, child) => sum + effect(child, value[child.key]), 0)
  }
  if (field.type === 'string' || field.type === 'bool') {
    return isDefault(field, value) ? 0 : categoricalDelta(value)
  }
  return numericDelta(value, field)
}

function roundAccuracy(value) {
  const clamped = Math.min(99.99, Math.max(50, value))
  const rounded = Math.round(clamped * 100) / 100
  const bounded = Math.min(99.99, Math.max(50, rounded))
  const text = bounded.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')
  return { accuracy: bounded, accuracyText: `${text}%` }
}

export function computeAccuracy(algo, input) {
  const body = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const missing = []
  const invalid = []
  const normalized = {}
  for (const field of algo.fields) {
    collect(field, body[field.key], field.key, missing, invalid, normalized)
  }
  if (missing.length || invalid.length) throw new ValidationError(missing, invalid)

  if (algo.fields.every((field) => isDefault(field, normalized[field.key]))) {
    return {
      algorithm: algo.name,
      accuracy: algo.baseline,
      accuracyText: `${algo.baseline}%`,
    }
  }

  const delta = algo.fields.reduce((sum, field) => sum + effect(field, normalized[field.key]), 0)
  return { algorithm: algo.name, ...roundAccuracy(algo.baseline + delta) }
}
