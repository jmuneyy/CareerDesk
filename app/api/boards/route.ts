import { z } from 'zod'
import { endpoint, reply, failure } from '@/lib/server'
import { boardSchema } from '@/lib/model'
import { boardURL, parseBoard } from '@/lib/boards'
export const maxDuration = 30
export const POST = endpoint(async (req) => {
  const { board, query } = z
    .object({ board: boardSchema, query: z.string().trim().min(2).max(100) })
    .parse(await req.json())
  try {
    const response = await fetch(boardURL(board), {
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
      cache: 'no-store',
    })
    if (!response.ok) throw new Error()
    return reply(parseBoard(board, await response.json(), query))
  } catch {
    return failure('Could not read ' + board.token + '. Check the board name and try again.', 502)
  }
})
