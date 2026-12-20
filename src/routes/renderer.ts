import { Hono } from 'hono'
import { etag } from 'hono/etag'

import blockStateData from '../data/renderer/block_states.json' with { type: 'json' }
import blockModelData from '../data/renderer/block_models.json' with { type: 'json' }
import blockOcclusionShapeData from '../data/renderer/block_occlusion_shape.json' with { type: 'json' }
import liquidComputationData from '../data/renderer/block_liquid_computation.json' with { type: 'json' }
import textureAtlasData from '../data/renderer/atlas.json' with { type: 'json' }
import specialBlocksData from '../data/renderer/special.json' with { type: 'json' }
import hardcodedModelData from '../data/renderer/hardcoded_model.json' with { type: 'json' }
import { serveStatic } from '@hono/node-server/serve-static'

const app = new Hono()
app.use(etag())

// Routes ------------------------------------------------------------------------------------------

app.get('/block/:id', (ctx) => {
  const id = ctx.req.param('id')
  const blockState = (blockStateData as Record<string, object>)[id]
  if (!blockState) return ctx.json({}, 404)
  const liquidData = Object.fromEntries(
    Object.entries(liquidComputationData).filter(([i]) => i.startsWith(id + '[') || i === id),
  )
  const occlusion = Object.fromEntries(
    Object.entries(blockOcclusionShapeData).filter(([i]) => i.startsWith(id + '[') || i === id),
  )
  const special = (specialBlocksData as Partial<Record<string, number[]>>)[id]
  let hardcoded = (hardcodedModelData as Partial<Record<string, object | string>>)[id]
  while (typeof hardcoded === 'string')
    hardcoded = (hardcodedModelData as Partial<Record<string, object | string>>)[hardcoded]
  return ctx.json({
    state: blockState,
    liquid: liquidData,
    occlusion: occlusion,
    special: special,
    hardcoded: hardcoded,
  })
})

app.get('/model/:id', (ctx) => {
  const id = ctx.req.param('id')
  const blockState = (blockModelData as Record<string, object>)[id]
  if (!blockState) return ctx.json({}, 404)
  return ctx.json(blockState)
})

app.get('/texture/:id', (ctx) => {
  const id = ctx.req.param('id')
  const texture = (textureAtlasData as Record<string, object>)[id]
  if (!texture) return ctx.json({}, 404)
  return ctx.json(texture)
})

// debug
app.get('/assets/atlas.png', serveStatic({ path: `${process.cwd()}/src/data/renderer/atlas.png` }))

export default app
