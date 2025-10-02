import 'dotenv/config'
import { ApolloServer } from 'apollo-server'
import typeDefs from './schema/typeDefs'
import resolvers from './schema/resolvers'
import { createContext } from './context'

const server = new ApolloServer({
  typeDefs,
  resolvers,
  context: createContext
})

server.listen({ port: 4000 }).then(({ url }) => {
  console.log(`🚀 Server ready at ${url}`)
})
