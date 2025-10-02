const typeDefs = /* GraphQL */ `
type User {
  id: ID!
  username: String!
  books: [Book!]!
}

type Book {
  id: ID!
  title: String!
  author: String!
  year: Int
}

type Query {
  me: User
  myBooks: [Book!]!
}

type Mutation {
  signup(username: String!, password: String!): String!  # returns JWT
  login(username: String!, password: String!): String!   # returns JWT
  addBook(title: String!, author: String!, year: Int): Book!
  updateBook(id: ID!, title: String, author: String, year: Int): Book!
  deleteBook(id: ID!): Boolean!
}
`
export default typeDefs
