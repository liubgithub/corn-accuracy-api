import express from 'express'
import { algorithms, describeField, getAlgorithm } from './algorithms.js'
import { computeAccuracy, ValidationError } from './accuracy.js'

export const app = express()

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  if (req.method === 'OPTIONS') {
    res.sendStatus(204)
    return
  }
  next()
})

app.use(express.json({ limit: '1mb' }))

app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.get('/api/algorithms', (req, res) => {
  res.json({
    algorithms: algorithms.map((algo) => ({
      id: algo.id,
      name: algo.name,
      path: `/api/${algo.id}`,
      baseline: algo.baseline,
      accuracyText: `${algo.baseline}%`,
      fields: algo.fields.map(describeField),
    })),
  })
})

for (const algo of algorithms) {
  app.post(`/api/${algo.id}`, (req, res) => {
    try {
      res.json({ code: 200, ...computeAccuracy(algo, req.body) })
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          code: 400,
          message: error.message,
          missing: error.missing,
          invalid: error.invalid,
        })
        return
      }
      throw error
    }
  })
}

app.use((req, res) => {
  if (req.path.startsWith('/api/') && req.method === 'POST') {
    const id = req.path.slice('/api/'.length)
    if (!getAlgorithm(id)) {
      res.status(404).json({ code: 404, message: '未知算法' })
      return
    }
  }
  res.status(404).json({ code: 404, message: '接口不存在' })
})
