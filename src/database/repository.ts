/**
 * SOLO LEVELING - Base Repository Pattern
 *
 * Generic abstract repository that provides common CRUD operations
 * for any Prisma model. Domain-specific repositories extend this base
 * to add custom queries while inheriting standard operations.
 *
 * Architecture:
 * - BaseRepository<T>: Generic CRUD operations
 * - Domain repositories extend BaseRepository with specific model types
 * - All operations use the connection manager for client access
 * - All operations are wrapped with error handling
 */

import { dbConnection } from './connection'
import { withErrorHandling, NotFoundError } from './errors'
import type { PrismaClient } from './generated'

/**
 * Generic type for Prisma model delegates.
 * Represents the CRUD interface for a specific model.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PrismaDelegate<T> = {
  findUnique(args: any): Promise<T | null>
  findFirst(args: any): Promise<T | null>
  findMany(args: any): Promise<T[]>
  create(args: any): Promise<T>
  update(args: any): Promise<T>
  delete(args: any): Promise<T>
  upsert(args: any): Promise<T>
  count(args: any): Promise<number>
  deleteMany(args: any): Promise<{ count: number }>
  updateMany(args: any): Promise<{ count: number }>
  createMany(args: any): Promise<{ count: number }>
}

/**
 * Options for find operations.
 */
export interface FindOptions {
  where?: Record<string, unknown>
  orderBy?: Record<string, unknown>
  skip?: number
  take?: number
  include?: Record<string, unknown>
  select?: Record<string, unknown>
}

/**
 * Abstract base repository providing generic CRUD operations.
 *
 * @example
 * ```ts
 * class UserRepository extends BaseRepository<User, 'user'> {
 *   constructor() {
 *     super('user')
 *   }
 *
 *   async findByUsername(username: string) {
 *     return this.findUnique({ where: { username } })
 *   }
 * }
 * ```
 */
export abstract class BaseRepository<T, K extends keyof PrismaClient> {
  protected entityName: string

  constructor(
    protected readonly modelKey: K,
    entityName?: string
  ) {
    this.entityName = entityName ?? String(modelKey)
  }

  /**
   * Returns the Prisma delegate for this repository's model.
   */
  protected getDelegate(): PrismaDelegate<T> {
    const client = dbConnection.getClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return client[this.modelKey] as any as PrismaDelegate<T>
  }

  /**
   * Finds a single record by unique criteria.
   */
  async findUnique(args: {
    where: Record<string, unknown>
    include?: Record<string, unknown>
    select?: Record<string, unknown>
  }): Promise<T | null> {
    return withErrorHandling(
      () => this.getDelegate().findUnique(args),
      `${this.entityName}.findUnique`
    )
  }

  /**
   * Finds a single record by unique criteria or throws.
   */
  async findUniqueOrThrow(args: {
    where: Record<string, unknown>
    include?: Record<string, unknown>
    select?: Record<string, unknown>
  }): Promise<T> {
    const result = await this.findUnique(args)
    if (!result) {
      const id = JSON.stringify(args.where)
      throw new NotFoundError(this.entityName, id)
    }
    return result
  }

  /**
   * Finds the first record matching the criteria.
   */
  async findFirst(options: FindOptions = {}): Promise<T | null> {
    return withErrorHandling(
      () => this.getDelegate().findFirst(options),
      `${this.entityName}.findFirst`
    )
  }

  /**
   * Finds all records matching the criteria.
   */
  async findMany(options: FindOptions = {}): Promise<T[]> {
    return withErrorHandling(
      () => this.getDelegate().findMany(options),
      `${this.entityName}.findMany`
    )
  }

  /**
   * Creates a new record.
   */
  async create(args: {
    data: Record<string, unknown>
    include?: Record<string, unknown>
    select?: Record<string, unknown>
  }): Promise<T> {
    return withErrorHandling(
      () => this.getDelegate().create(args),
      `${this.entityName}.create`
    )
  }

  /**
   * Updates a record by unique criteria.
   */
  async update(args: {
    where: Record<string, unknown>
    data: Record<string, unknown>
    include?: Record<string, unknown>
    select?: Record<string, unknown>
  }): Promise<T> {
    return withErrorHandling(
      () => this.getDelegate().update(args),
      `${this.entityName}.update`
    )
  }

  /**
   * Deletes a record by unique criteria.
   */
  async delete(args: {
    where: Record<string, unknown>
  }): Promise<T> {
    return withErrorHandling(
      () => this.getDelegate().delete(args),
      `${this.entityName}.delete`
    )
  }

  /**
   * Creates or updates a record (upsert).
   */
  async upsert(args: {
    where: Record<string, unknown>
    create: Record<string, unknown>
    update: Record<string, unknown>
    include?: Record<string, unknown>
    select?: Record<string, unknown>
  }): Promise<T> {
    return withErrorHandling(
      () => this.getDelegate().upsert(args),
      `${this.entityName}.upsert`
    )
  }

  /**
   * Counts records matching the criteria.
   */
  async count(args?: {
    where?: Record<string, unknown>
  }): Promise<number> {
    return withErrorHandling(
      () => this.getDelegate().count(args ?? {}),
      `${this.entityName}.count`
    )
  }

  /**
   * Deletes all records matching the criteria.
   */
  async deleteMany(args?: {
    where?: Record<string, unknown>
  }): Promise<number> {
    const result = await withErrorHandling(
      () => this.getDelegate().deleteMany(args ?? {}),
      `${this.entityName}.deleteMany`
    )
    return result.count
  }

  /**
   * Updates all records matching the criteria.
   */
  async updateMany(args: {
    where: Record<string, unknown>
    data: Record<string, unknown>
  }): Promise<number> {
    const result = await withErrorHandling(
      () => this.getDelegate().updateMany(args),
      `${this.entityName}.updateMany`
    )
    return result.count
  }

  /**
   * Creates multiple records at once.
   */
  async createMany(args: {
    data: Record<string, unknown>[]
    skipDuplicates?: boolean
  }): Promise<number> {
    const result = await withErrorHandling(
      () => this.getDelegate().createMany(args),
      `${this.entityName}.createMany`
    )
    return result.count
  }
}