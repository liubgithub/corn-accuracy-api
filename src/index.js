import { app } from './app.js'

const port = Number(process.env.PORT || 3000)
app.listen(port, '0.0.0.0', () => {
  console.log(`玉米算法精度服务已启动: http://127.0.0.1:${port}`)
  console.log(`算法清单: http://127.0.0.1:${port}/api/algorithms`)
})
