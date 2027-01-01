/* global Response */
import { env } from 'node:process'
import { get, put, BlobPreconditionFailedError } from '@vercel/blob'
import { makeHandler } from '../server/cloud.mjs'

const environment = env.VERCEL_ENV === 'production' ? 'production' : 'preview'
const path = id => `slow-life/v1/${environment}/${id}.json`

export default makeHandler({
  async read(id) {
    // Brotli responses can carry a weak ETag, invalid for ifMatch. Ask
    // for the stored representation and fail closed if it is unavailable.
    const result = await get(path(id), {
      access: 'private', useCache: false, headers: { 'accept-encoding': 'identity' },
    })
    if (!result) return null
    // Never fall back to an unconditional overwrite if metadata is missing.
    if (!result.blob.etag || result.blob.etag.startsWith('W/')) throw Error('Missing strong revision')
    return { data: await new Response(result.stream).json(), etag: result.blob.etag }
  },
  async write(id, data, etag) {
    try {
      await put(path(id), JSON.stringify(data), {
        access: 'private', contentType: 'application/json', addRandomSuffix: false,
        ...(etag ? { ifMatch: etag } : { allowOverwrite: false }),
      })
      return true
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError) return false
      throw error
    }
  },
})
