# Book Tracker API 📚

A GraphQL API for managing personal book collections with user authentication and CRUD operations. Built with Apollo Server, Prisma, and TypeScript.

## ✨ Features

- 🔐 JWT-based authentication (signup/login)
- 📚 Personal book collection management
- ✏️ Full CRUD operations for books
- 🗄️ SQLite database with Prisma ORM
- 🚀 GraphQL Playground for API testing
- 💨 Fast runtime with Bun

## 🤔 What is GraphQL?

GraphQL is a query language and runtime for APIs that allows clients to request exactly the data they need. Unlike REST APIs where you have multiple endpoints, GraphQL has a single endpoint that can handle different types of requests.

### 🆚 GraphQL vs REST Comparison

| Aspect | REST API | GraphQL API |
|--------|----------|-------------|
| **Endpoints** | Multiple endpoints<br/>`GET /users/1`<br/>`GET /users/1/books`<br/>`POST /books` | Single endpoint<br/>`POST /graphql` |
| **Data Fetching** | Fixed response structure | Request exactly what you need |
| **Over/Under-fetching** | Common problem | Solved by design |
| **API Documentation** | Separate (Swagger, etc.) | Self-documenting schema |
| **Caching** | HTTP caching works well | More complex (but solvable) |
| **Learning Curve** | Familiar to most developers | Requires learning new concepts |

#### REST Example (Multiple Requests):
```javascript
// 1. Get user info
GET /api/users/1
// Response: { id: 1, username: "john", email: "john@example.com", createdAt: "..." }

// 2. Get user's books (separate request)
GET /api/users/1/books  
// Response: [{ id: 1, title: "1984", author: "Orwell", year: 1949, description: "..." }]

// Problems:
// - 2 network requests
// - Got extra data (email, createdAt, description) we didn't need
// - Multiple endpoints to maintain
```

#### GraphQL Example (Single Request):
```graphql
# Single request gets exactly what we need
query {
  me {
    id
    username
    books {
      id
      title
      author
      year
    }
  }
}

# Benefits:
# - 1 network request
# - Only gets requested fields
# - Single endpoint
# - Type-safe and self-documented
```

### Key GraphQL Concepts:
- **Schema**: Defines the structure of your API (what data is available)
- **Queries**: Read operations (like GET in REST)
- **Mutations**: Write operations (like POST, PUT, DELETE in REST)
- **Resolvers**: Functions that fetch/modify data for each field
- **Context**: Shared data available to all resolvers (like user authentication)

## 🏗️ Project Architecture

```
book-tracker-api/
├── src/
│   ├── index.ts           # Server entry point
│   ├── context.ts         # Authentication & database context
│   ├── schema/
│   │   ├── typeDefs.ts    # GraphQL schema definition
│   │   └── resolvers.ts   # Functions that handle operations
│   ├── services/          # Business logic (currently unused)
│   └── utils/             # Utility functions
├── prisma/
│   ├── schema.prisma      # Database schema
│   ├── dev.db            # SQLite database file
│   └── migrations/        # Database version history
├── package.json
└── README.md
```

## 🔄 How Everything Connects

### 1. **Server Setup (`src/index.ts`)**
```typescript
// This is your GraphQL server entry point
const server = new ApolloServer({
  typeDefs,    // Schema definition (what operations are available)
  resolvers,   // Functions that handle each operation
  context      // Shared data (authentication, database connection)
})
```

### 2. **Database Layer (`prisma/schema.prisma`)**
Defines your database structure:
- **User**: Has username, password, and multiple books
- **Book**: Belongs to a user, has title, author, year

### 3. **GraphQL Schema (`src/schema/typeDefs.ts`)**
Defines your API structure - what clients can request:

```graphql
# Operation Types (Entry Points)
type Query {
  me: User              # Get current user info
  myBooks: [Book!]!     # Get user's books
}

type Mutation {
  signup(...)           # Create new account
  login(...)            # Authenticate user
  addBook(...)          # Add a book
  updateBook(...)       # Modify a book
  deleteBook(...)       # Remove a book
}

# Object Types (Data Structure)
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
```

**Understanding GraphQL Types:**
- **Operation Types** (`Query`, `Mutation`, `Subscription`): Define what operations clients can perform
- **Object Types** (`User`, `Book`): Define the structure of data that operations return
- **Scalar Types** (`String`, `Int`, `ID`, `Boolean`): Built-in primitive types

### 4. **Resolvers (`src/schema/resolvers.ts`)**
Functions that actually fetch/modify data:
- Each field in your schema needs a resolver
- Resolvers receive: `(parent, args, context, info)`

### 5. **Context (`src/context.ts`)**
Provides shared data to all resolvers:
- Database connection (`prisma`)
- Current user information (from JWT token)

## 📊 Data Flow Visualization

```
Client Request → Apollo Server → Schema Validation → Resolver Functions → Database → Response
```

### Example Flow:
1. **Client** sends: `query { myBooks { title, author } }`
2. **Apollo Server** validates against schema
3. **Resolver** `myBooks` function runs
4. **Context** provides user info and database connection
5. **Prisma** queries database for user's books
6. **Response** returns book data to client

## 🔍 Understanding Queries vs Mutations

### **Queries** (Read Operations)
```graphql
# Get current user with their books
query {
  me {
    id
    username
    books {
      title
      author
      year
    }
  }
}

# Get just the user's books
query {
  myBooks {
    id
    title
    author
  }
}
```

### **Mutations** (Write Operations)
```graphql
# Create account
mutation {
  signup(username: "john", password: "secret123") # Returns JWT token
}

# Login
mutation {
  login(username: "john", password: "secret123") # Returns JWT token
}

# Add a book
mutation {
  addBook(title: "1984", author: "George Orwell", year: 1949) {
    id
    title
    author
  }
}

# Update a book
mutation {
  updateBook(id: "1", title: "Animal Farm") {
    id
    title
    author
    year
  }
}

# Delete a book
mutation {
  deleteBook(id: "1") # Returns true/false
}
```

## 🔐 Authentication Flow

1. **Signup/Login**: Client sends credentials
2. **Server**: Creates JWT token with user info
3. **Client**: Stores token, sends in `Authorization: Bearer <token>` header
4. **Server**: Validates token in context, extracts user info
5. **Resolvers**: Use `context.user` to check permissions

## 🚀 Getting Started

### Prerequisites
- [Bun](https://bun.com) runtime installed
- Basic understanding of JavaScript/TypeScript

### Installation
```bash
# Install dependencies
bun install

# Set up database
bunx prisma generate
bunx prisma db push

# Start development server
bun run dev
```

### First Steps
1. Visit `http://localhost:4000` in your browser
2. You'll see GraphQL Playground - an interactive query editor
3. Try creating a user account:
```graphql
mutation {
  signup(username: "testuser", password: "password123")
}
```

## 🧪 Testing Your API

### Using GraphQL Playground (Built-in UI)
1. Start server: `bun run dev`
2. Open `http://localhost:4000`
3. Write queries in the left panel
4. Click play button to execute

### Example Test Sequence:
```graphql
# 1. Create account
mutation {
  signup(username: "bookworm", password: "reading123")
}

# 2. Copy the returned token and add to HTTP Headers:
# {
#   "Authorization": "Bearer YOUR_JWT_TOKEN_HERE"
# }

# 3. Add some books
mutation {
  addBook(title: "The Hobbit", author: "J.R.R. Tolkien", year: 1937) {
    id
    title
  }
}

# 4. View your books
query {
  myBooks {
    id
    title
    author
    year
  }
}
```

## 📁 Key Files Explained

### `src/index.ts` - Server Entry Point
- Sets up Apollo GraphQL server
- Connects schema and resolvers
- Starts server on port 4000

### `src/schema/typeDefs.ts` - API Contract
- Defines what operations clients can perform
- Specifies data types and their relationships
- Acts as documentation for your API

### `src/schema/resolvers.ts` - Business Logic
- Contains functions that handle each operation
- Implements authentication checks
- Performs database operations via Prisma

### `src/context.ts` - Shared Resources
- Extracts user from JWT token
- Provides database connection
- Available to all resolver functions

### `prisma/schema.prisma` - Database Schema
- Defines table structure
- Specifies relationships between models
- Used to generate Prisma client


## ❓ Frequently Asked Questions

### 1. 🚀 Can we create operations other than Query and Mutation?

**Answer: Yes!** GraphQL supports three root operation types:

| Operation Type | Purpose | REST Equivalent | When to Use |
|---------------|---------|-----------------|-------------|
| **Query** | Read data | GET requests | Fetching user info, books list |
| **Mutation** | Modify data | POST, PUT, DELETE | Creating accounts, updating books |
| **Subscription** | Real-time updates | WebSockets | Live notifications, chat messages |

**Complete Example with Subscription:**
```graphql
# In typeDefs.ts - add this to your schema
type Subscription {
  bookAdded(userId: ID!): Book!          # Get notified when user adds a book
  bookUpdated(bookId: ID!): Book!        # Get notified when specific book updates
  userOnline: User!                      # Get notified when users come online
}

# Client usage
subscription {
  bookAdded(userId: "123") {
    id
    title
    author
  }
}
```

**Resolver Implementation:**
```typescript
// You'd need to add PubSub for subscriptions
import { PubSub } from 'graphql-subscriptions'
const pubsub = new PubSub()

const resolvers = {
  Subscription: {
    bookAdded: {
      subscribe: () => pubsub.asyncIterator(['BOOK_ADDED'])
    }
  },
  Mutation: {
    addBook: async (_: any, args: any, ctx: Context) => {
      // ... existing logic
      const newBook = await ctx.prisma.book.create({ /* ... */ })
      
      // Trigger subscription
      pubsub.publish('BOOK_ADDED', { bookAdded: newBook })
      return newBook
    }
  }
}
```

---

### 2. 🎭 Why do we need User and Book types if operations are defined by Query/Mutation?

**Think of it like a restaurant menu:**
- **Operation Types** (Query/Mutation) = **Menu Categories** ("Appetizers", "Main Courses")
- **Object Types** (User/Book) = **Individual Dishes** ("Caesar Salad", "Grilled Chicken")

```graphql
# 🚪 ENTRY POINTS (What you can order)
type Query {
  me: User                    # "I want the User dish"
  myBooks: [Book!]!          # "I want a list of Book dishes"
}

# 🍽️ DATA STRUCTURE (What the dish contains)
type User {
  id: ID!                    # "User dish has an ID ingredient"
  username: String!          # "User dish has a username ingredient"  
  books: [Book!]!           # "User dish includes Book dishes as sides"
}

type Book {
  id: ID!                    # "Book dish has these ingredients..."
  title: String!
  author: String!
  year: Int
}
```

**Practical Flow:**
1. Client says: "Give me `me`" (uses Query entry point)
2. GraphQL looks up: "`me` returns a `User` type"
3. GraphQL uses `User` type to know what fields are available
4. Client can then request: `me { id, username, books { title } }`

**Without Object Types, this wouldn't work:**
```graphql
# ❌ This would be impossible - GraphQL wouldn't know what fields 'me' has
type Query {
  me: ???  # What fields does this have? GraphQL needs to know!
}
```

---

### 3. 🔍 Can we query by username instead of ID in resolvers?

**Answer: Absolutely!** Resolvers are just JavaScript functions - you can use any logic you want.

**Current Implementation (ID-based):**
```typescript
// 🎯 This uses ID from JWT token
me: async (_: any, __: any, ctx: Context) => {
  if (!ctx.user) return null
  return ctx.prisma.user.findUnique({ 
    where: { id: ctx.user.id }  // 👈 Uses ID
  })
}
```

**Alternative Implementations:**

#### Option A: Add username-based query
```graphql
# In typeDefs.ts - Add new query
type Query {
  me: User
  getUserByUsername(username: String!): User    # 👈 New query
  myBooks: [Book!]!
}
```

```typescript
// In resolvers.ts - Add resolver
Query: {
  me: async (_: any, __: any, ctx: Context) => {
    if (!ctx.user) return null
    return ctx.prisma.user.findUnique({ where: { id: ctx.user.id } })
  },
  
  getUserByUsername: async (_: any, args: { username: string }, ctx: Context) => {
    return ctx.prisma.user.findUnique({ 
      where: { username: args.username }  // 👈 Uses username instead
    })
  }
}
```

#### Option B: Make `me` work with username from token
```typescript
// In context.ts - Store username in context
export const createContext = ({ req }: any): Context => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  let user = null
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as any
      user = { 
        id: decoded.id, 
        username: decoded.username  // 👈 Already available
      }
    } catch {}
  }
  return { prisma, user }
}

// In resolvers.ts - Use username
me: async (_: any, __: any, ctx: Context) => {
  if (!ctx.user) return null
  return ctx.prisma.user.findUnique({ 
    where: { username: ctx.user.username }  // 👈 Query by username
  })
}
```

**Usage Examples:**
```graphql
# Using ID-based (current)
query {
  me { id, username }  # Gets current user via JWT token ID
}

# Using username-based (new option)
query {
  getUserByUsername(username: "john") { 
    id, username, books { title } 
  }
}
```

---

### 4. 🏗️ Can we separate resolver logic into service files?

**Answer: Yes!** This is a **best practice** for maintainable code. Here's a complete implementation:

#### Step 1: Create Service Files

**`src/services/bookService.ts`**
```typescript
import { PrismaClient } from '@prisma/client'

interface BookInput {
  title: string
  author: string
  year?: number
}

export const bookService = {
  async addBook(bookData: BookInput, userId: number, prisma: PrismaClient) {
    return prisma.book.create({
      data: {
        title: bookData.title,
        author: bookData.author,
        year: bookData.year || null,
        owner: { connect: { id: userId } }
      }
    })
  },

  async updateBook(
    bookId: number, 
    updates: Partial<BookInput>, 
    userId: number, 
    prisma: PrismaClient
  ) {
    // Check ownership
    const book = await prisma.book.findUnique({ where: { id: bookId } })
    if (!book || book.ownerId !== userId) {
      throw new Error('Book not found or access denied')
    }

    // Update book
    return prisma.book.update({
      where: { id: bookId },
      data: {
        title: updates.title ?? book.title,
        author: updates.author ?? book.author,
        year: updates.year ?? book.year
      }
    })
  },

  async deleteBook(bookId: number, userId: number, prisma: PrismaClient) {
    // Check ownership
    const book = await prisma.book.findUnique({ where: { id: bookId } })
    if (!book || book.ownerId !== userId) {
      throw new Error('Book not found or access denied')
    }

    // Delete book
    await prisma.book.delete({ where: { id: bookId } })
    return true
  },

  async getUserBooks(userId: number, prisma: PrismaClient) {
    return prisma.book.findMany({ 
      where: { ownerId: userId },
      orderBy: { createdAt: 'desc' }
    })
  }
}
```

#### Step 2: Update Resolvers

**`src/schema/resolvers.ts`**
```typescript
import { Context } from '../context'
import { authService } from '../services/authService'
import { bookService } from '../services/bookService'

const resolvers = {
  Query: {
    me: async (_: any, __: any, ctx: Context) => {
      if (!ctx.user) return null
      return ctx.prisma.user.findUnique({ 
        where: { id: ctx.user.id }, 
        include: { books: true } 
      })
    },

    myBooks: async (_: any, __: any, ctx: Context) => {
      if (!ctx.user) throw new Error('Not authenticated')
      return bookService.getUserBooks(ctx.user.id, ctx.prisma)  // 👈 Using service
    }
  },

  Mutation: {
    signup: async (_: any, args: { username: string; password: string }, ctx: Context) => {
      return authService.signup(args.username, args.password, ctx.prisma)  // 👈 Using service
    },

    login: async (_: any, args: { username: string; password: string }, ctx: Context) => {
      return authService.login(args.username, args.password, ctx.prisma)  // 👈 Using service
    },

    addBook: async (_: any, args: { title: string; author: string; year?: number }, ctx: Context) => {
      if (!ctx.user) throw new Error('Not authenticated')
      return bookService.addBook(args, ctx.user.id, ctx.prisma)  // 👈 Using service
    },

    updateBook: async (_: any, args: { id: string; title?: string; author?: string; year?: number }, ctx: Context) => {
      if (!ctx.user) throw new Error('Not authenticated')
      return bookService.updateBook(Number(args.id), args, ctx.user.id, ctx.prisma)  // 👈 Using service
    },

    deleteBook: async (_: any, args: { id: string }, ctx: Context) => {
      if (!ctx.user) throw new Error('Not authenticated')
      return bookService.deleteBook(Number(args.id), ctx.user.id, ctx.prisma)  // 👈 Using service
    }
  },

  User: {
    books: (parent: any, _: any, ctx: Context) => 
      bookService.getUserBooks(parent.id, ctx.prisma)  // 👈 Using service
  }
}

export default resolvers
```

## 🛠️ Available Scripts

```bash
bun run dev          # Start development server
bunx prisma studio   # Open database GUI
bunx prisma generate # Regenerate Prisma client
bunx prisma db push  # Apply schema changes to database
```

## 📚 Resources

- [GraphQL Official Docs](https://graphql.org/learn/)
- [Apollo Server Docs](https://www.apollographql.com/docs/apollo-server/)
- [Prisma Docs](https://www.prisma.io/docs/)
- [Bun Documentation](https://bun.sh/docs)


**Built with TypeScript, GraphQL, Apollo Server, Prisma, and Bun** 🚀
