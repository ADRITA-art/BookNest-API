import { PrismaClient } from '@prisma/client'
import jwt from 'jsonwebtoken'

const prisma = new PrismaClient()

export interface Context {
  prisma: PrismaClient
  user: { id: number; username: string } | null
}

export const createContext = ({ req }: any): Context => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  let user = null
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as any
      user = { id: decoded.id, username: decoded.username }
    } catch {}
  }
  return { prisma, user }
}
