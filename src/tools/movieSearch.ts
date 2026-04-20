import type { ToolFn } from '../../types'
import { z } from 'zod'
import { queryMovies } from '../rag/query'

export const movieSearchToolDefinition = {
  name: 'movie_search',
  parameters: z.object({
    query: z.string().describe('query used to vector search for a movie'),
  }),
  description:
    'Searches for movies and information about them, including title, year, genre, director, actors, rating, and description. Use this to answer questions about movies.',
}

type Args = z.infer<typeof movieSearchToolDefinition.parameters>

export const movieSearch: ToolFn<Args, string> = async ({
  toolArgs,
  userMessage,
}) => {
  let results

  try {
    results = await queryMovies({ query: toolArgs.query, topK: 5 })
  } catch (error) {
    console.error(error)
    return `Error: could not query the db to get movies.`
  }

  const formattedResults = results.map((result) => {
    const { metadata, data } = result
    return { ...metadata, description: data }
  })

  return JSON.stringify(formattedResults, null, 2)
}
