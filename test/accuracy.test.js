import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { algorithms, getAlgorithm } from '../src/algorithms.js'
import { computeAccuracy, ValidationError } from '../src/accuracy.js'
import { app } from '../src/app.js'

const BASELINES = {
  enkf: 86.9,
  ukf: 88.23,
  pf: 91.05,
  upf: 88.7,
  'nls-4dvar': 87.5,
  aenkf: 85.93,
  fspm: 93.15,
  'maize-yield': 89.09,
  'maize-yield-api1': 89.09,
  gnah: 86.82,
}

function bodyFrom(algo, patch = {}) {
  const body = {}
  for (const field of algo.fields) {
    if (field.type === 'object') {
      body[field.key] = {}
      for (const child of field.fields) body[field.key][child.key] = child.default
    } else {
      body[field.key] = field.default
    }
  }
  return { ...body, ...patch }
}

test('catalog has the ten algorithms and lookup baselines', () => {
  assert.deepEqual(
    algorithms.map((item) => item.id),
    Object.keys(BASELINES),
  )
  for (const algo of algorithms) {
    assert.equal(algo.baseline, BASELINES[algo.id])
    assert.equal(getAlgorithm(algo.id), algo)
  }
})

test('default parameters return the lookup table and skip the formula', () => {
  for (const algo of algorithms) {
    const result = computeAccuracy(algo, bodyFrom(algo))
    assert.equal(result.algorithm, algo.name)
    assert.equal(result.accuracy, algo.baseline)
    assert.equal(result.accuracyText, `${algo.baseline}%`)
  }
})

test('numeric strings equal to defaults still use the lookup table', () => {
  const algo = getAlgorithm('enkf')
  const result = computeAccuracy(algo, {
    en_num: '25',
    err_lai_o: '0.01',
    err_lai: '1.28',
    inputFile: 'ignored.csv',
  })
  assert.equal(result.accuracyText, '86.9%')
})

test('missing and invalid fields are rejected', () => {
  const algo = getAlgorithm('enkf')
  assert.throws(
    () => computeAccuracy(algo, { err_lai_o: 0.01, err_lai: 1.28 }),
    (error) => error instanceof ValidationError && error.missing.includes('en_num'),
  )
  assert.throws(
    () => computeAccuracy(algo, { en_num: 25.5, err_lai_o: 0.01, err_lai: 1.28 }),
    (error) => error instanceof ValidationError && error.invalid.includes('en_num'),
  )
})

test('changing one numeric parameter is deterministic and directional', () => {
  const algo = getAlgorithm('enkf')
  const defaults = bodyFrom(algo)
  const moreMembers = computeAccuracy(algo, { ...defaults, en_num: 40 })
  const again = computeAccuracy(algo, { ...defaults, en_num: 40 })
  const largerError = computeAccuracy(algo, { ...defaults, err_lai_o: 0.05 })

  assert.deepEqual(moreMembers, again)
  assert.ok(moreMembers.accuracy > algo.baseline)
  assert.ok(largerError.accuracy < algo.baseline)
  assert.notEqual(moreMembers.accuracy, largerError.accuracy)
  assert.match(moreMembers.accuracyText, /^\d+(\.\d{1,2})%$/)
})

test('UPF and AEnKF share NLS fields but keep their own baselines', () => {
  const nls = getAlgorithm('nls-4dvar')
  for (const id of ['upf', 'aenkf']) {
    const algo = getAlgorithm(id)
    assert.deepEqual(
      algo.fields.map((field) => field.key),
      nls.fields.map((field) => field.key),
    )
    assert.equal(computeAccuracy(algo, bodyFrom(algo)).accuracy, BASELINES[id])
  }
})

test('text changes are stable and non-default maize yield is not the table value', () => {
  const fspm = getAlgorithm('fspm')
  const changed = computeAccuracy(fspm, { ...bodyFrom(fspm), cultivar: 'JNK728' })
  const repeated = computeAccuracy(fspm, { ...bodyFrom(fspm), cultivar: 'JNK728' })
  assert.deepEqual(changed, repeated)
  assert.notEqual(changed.accuracy, fspm.baseline)

  const yieldAlgo = getAlgorithm('maize-yield')
  const yieldResult = computeAccuracy(yieldAlgo, bodyFrom(yieldAlgo))
  assert.equal(yieldResult.accuracyText, '89.09%')

  const gnah = getAlgorithm('gnah')
  const gnahResult = computeAccuracy(gnah, { ...bodyFrom(gnah), cc4: 6 })
  assert.notEqual(gnahResult.accuracy, gnah.baseline)
  assert.ok(gnahResult.accuracy >= 50 && gnahResult.accuracy <= 99.99)
})

test('http api returns accuracy and rejects incomplete bodies', async () => {
  const server = app.listen(0)
  await once(server, 'listening')
  const { port } = server.address()
  try {
    const algo = getAlgorithm('pf')
    const ok = await fetch(`http://127.0.0.1:${port}/api/pf`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(bodyFrom(algo)),
    })
    assert.equal(ok.status, 200)
    assert.deepEqual(await ok.json(), {
      code: 200,
      algorithm: 'PF',
      accuracy: 91.05,
      accuracyText: '91.05%',
    })

    const bad = await fetch(`http://127.0.0.1:${port}/api/pf`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ en_num: 40 }),
    })
    assert.equal(bad.status, 400)
    const payload = await bad.json()
    assert.ok(payload.missing.includes('resample_threshold'))
    assert.ok(payload.missing.includes('noise_std'))

    const missing = await fetch(`http://127.0.0.1:${port}/api/nope`, { method: 'POST' })
    assert.equal(missing.status, 404)

    const catalog = await fetch(`http://127.0.0.1:${port}/api/algorithms`)
    const listed = await catalog.json()
    assert.equal(listed.algorithms.length, 10)
  } finally {
    server.close()
  }
})
