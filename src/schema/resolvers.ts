import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { Context } from '../context'

const resolvers = {
  Query: {
    me: async (_: any, __: any, ctx: Context) => {
      if (!ctx.user) return null
      return ctx.prisma.user.findUnique({ where: { id: ctx.user.id }, include: { books: true } })
    },
    myBooks: async (_: any, __: any, ctx: Context) => {
      if (!ctx.user) throw new Error('Not authenticated')
      return ctx.prisma.book.findMany({ where: { ownerId: ctx.user.id } })
    }
  },

  Mutation: {
    signup: async (_: any, args: { username: string; password: string }, ctx: Context) => {
      const hashed = await bcrypt.hash(args.password, 10)
      const user = await ctx.prisma.user.create({ data: { username: args.username, password: hashed } })
      const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' })
      return token
    },

    login: async (_: any, args: { username: string; password: string }, ctx: Context) => {
      const user = await ctx.prisma.user.findUnique({ where: { username: args.username } })
      if (!user) throw new Error('Invalid credentials')
      const valid = await bcrypt.compare(args.password, user.password)
      if (!valid) throw new Error('Invalid credentials')
      const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' })
      return token
    },

    addBook: async (_: any, args: { title: string; author: string; year?: number }, ctx: Context) => {
      if (!ctx.user) throw new Error('Not authenticated')
      return ctx.prisma.book.create({
        data: {
          title: args.title,
          author: args.author,
          year: args.year ?? null,
          owner: { connect: { id: ctx.user.id } }
        }
      })
    },

    updateBook: async (_: any, args: { id: string; title?: string; author?: string; year?: number }, ctx: Context) => {
      if (!ctx.user) throw new Error('Not authenticated')
      const book = await ctx.prisma.book.findUnique({ where: { id: Number(args.id) } })
      if (!book || book.ownerId !== ctx.user.id) throw new Error('Not found or unauthorized')
      return ctx.prisma.book.update({
        where: { id: Number(args.id) },
        data: {
          title: args.title ?? book.title,
          author: args.author ?? book.author,
          year: args.year ?? book.year
        }
      })
    },

    deleteBook: async (_: any, args: { id: string }, ctx: Context) => {
      if (!ctx.user) throw new Error('Not authenticated')
      const book = await ctx.prisma.book.findUnique({ where: { id: Number(args.id) } })
      if (!book || book.ownerId !== ctx.user.id) throw new Error('Not found or unauthorized')
      await ctx.prisma.book.delete({ where: { id: Number(args.id) } })
      return true
    }
  },

  User: {
    books: (parent: any, _: any, ctx: Context) => ctx.prisma.book.findMany({ where: { ownerId: parent.id } })
  }
}

export default resolvers
