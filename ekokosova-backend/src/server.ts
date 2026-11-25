import { createApp } from './app'
import { createContainer } from './container'
import { config } from './infrastructure/common/config'

const container = createContainer()
const app = createApp(container)

const server = app.listen(config.port, () => {
  console.log(`EkoKosova API po punon në http://localhost:${config.port}`)
})

async function shutdown() {
  server.close()
  await container.db.$disconnect()
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
