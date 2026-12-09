/**
 * SOLO LEVELING - Campaign Repository
 *
 * Database operations for campaigns. Extends the BaseRepository pattern
 * for the Campaign domain model, providing full CRUD operations and
 * specialized queries for the campaigns table.
 */

import { withErrorHandling } from '../errors'
import { BaseRepository } from '../repository'
import { dbConnection } from '../connection'
import type { ID, ISODateString } from '../../types'

type CampaignStatus = 'active' | 'paused' | 'completed' | 'archived'
type CampaignDifficulty = 'easy' | 'normal' | 'hard' | 'extreme'

// -----------------------------------------------------------------------------
// Input Types
// -----------------------------------------------------------------------------

export interface CampaignCreateInput {
  title: string
  description?: string | null
  status?: string
  difficulty?: string
  startDate?: ISODateString
  endDate?: ISODateString | null
}

export interface CampaignUpdateInput {
  title?: string
  description?: string | null
  status?: string
  difficulty?: string
  startDate?: ISODateString
  endDate?: ISODateString | null
}

export interface CampaignQueryOptions {
  status?: string
  difficulty?: string
  startDateFrom?: ISODateString
  startDateTo?: ISODateString
  searchQuery?: string
  skip?: number
  take?: number
  orderBy?: 'createdAt' | 'startDate' | 'title'
  orderDirection?: 'asc' | 'desc'
}

// -----------------------------------------------------------------------------
// Campaign Repository
// -----------------------------------------------------------------------------

export type CampaignRecord = {
  id: string
  title: string
  description: string | null
  status: string
  difficulty: string
  startDate: Date
  endDate: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface Campaign {
  id: ID
  title: string
  description: string | null
  status: string
  difficulty: string
  startDate: ISODateString
  endDate: ISODateString | null
  createdAt: ISODateString
  updatedAt: ISODateString
}

export class CampaignRepository extends BaseRepository<CampaignRecord, 'campaign'> {
  constructor() {
    super('campaign', 'Campaign')
  }

  protected getDelegate(): any {
    return dbConnection.getClient().campaign
  }

  /**
   * Maps a Prisma Campaign record to the domain Campaign type.
   */
  private mapRecord(record: CampaignRecord): Campaign {
    return {
      id: record.id,
      title: record.title,
      description: record.description,
      status: record.status as CampaignStatus,
      difficulty: record.difficulty as CampaignDifficulty,
      startDate: record.startDate.toISOString() as ISODateString,
      endDate: record.endDate ? record.endDate.toISOString() as ISODateString : null,
      createdAt: record.createdAt.toISOString() as ISODateString,
      updatedAt: record.updatedAt.toISOString() as ISODateString
    }
  }

  /**
   * Creates a new campaign record in the database.
   */
  async createCampaign(input: CampaignCreateInput): Promise<Campaign> {
    return withErrorHandling(async () => {
      const client = dbConnection.getClient()
      const record = await client.campaign.create({
        data: {
          title: input.title,
          description: input.description,
          status: input.status ?? 'active',
          difficulty: input.difficulty ?? 'normal',
          startDate: input.startDate ? new Date(input.startDate) : new Date(),
          endDate: input.endDate ? new Date(input.endDate) : null
        }
      })
      return this.mapRecord(record)
    }, 'CampaignRepository.createCampaign')
  }

  /**
   * Finds a campaign by its unique ID.
   */
  async findById(id: ID): Promise<Campaign | null> {
    const record = await this.findUnique({ where: { id } })
    return record ? this.mapRecord(record) : null
  }

  /**
   * Finds a campaign by ID or throws if not found.
   */
  async findByIdOrThrow(id: ID): Promise<Campaign> {
    const record = await this.findUniqueOrThrow({ where: { id } })
    return this.mapRecord(record)
  }

  /**
   * Finds campaigns matching the given query options.
   */
  async findCampaigns(options: CampaignQueryOptions = {}): Promise<Campaign[]> {
    return withErrorHandling(async () => {
      const client = dbConnection.getClient()
      const where: any = {}

      if (options.status && options.status !== 'all') {
        where.status = options.status
      }
      if (options.difficulty && options.difficulty !== 'all') {
        where.difficulty = options.difficulty
      }
      if (options.startDateFrom || options.startDateTo) {
        where.startDate = {}
        if (options.startDateFrom) where.startDate.gte = new Date(options.startDateFrom)
        if (options.startDateTo) where.startDate.lte = new Date(options.startDateTo)
      }
      if (options.searchQuery) {
        where.title = { contains: options.searchQuery }
      }

      const orderBy: Record<string, string> = {}
      const sortField = options.orderBy ?? 'createdAt'
      orderBy[sortField] = options.orderDirection ?? 'desc'

      const records = await client.campaign.findMany({
        where,
        orderBy,
        skip: options.skip ?? 0,
        take: options.take
      })

      return records.map(this.mapRecord)
    }, 'CampaignRepository.findCampaigns')
  }

  /**
   * Finds all campaigns (convenience wrapper).
   */
  async findAll(options: CampaignQueryOptions = {}): Promise<Campaign[]> {
    return this.findCampaigns(options)
  }

  /**
   * Counts campaigns matching the given filters.
   */
  async countCampaigns(options: Omit<CampaignQueryOptions, 'skip' | 'take' | 'orderBy' | 'orderDirection'> = {}): Promise<number> {
    return withErrorHandling(async () => {
      const client = dbConnection.getClient()
      const where: any = {}

      if (options.status && options.status !== 'all') {
        where.status = options.status
      }
      if (options.difficulty && options.difficulty !== 'all') {
        where.difficulty = options.difficulty
      }
      if (options.startDateFrom || options.startDateTo) {
        where.startDate = {}
        if (options.startDateFrom) where.startDate.gte = new Date(options.startDateFrom)
        if (options.startDateTo) where.startDate.lte = new Date(options.startDateTo)
      }
      if (options.searchQuery) {
        where.title = { contains: options.searchQuery }
      }

      return client.campaign.count({ where })
    }, 'CampaignRepository.countCampaigns')
  }

  /**
   * Updates an existing campaign by ID.
   */
  async updateCampaign(id: ID, input: CampaignUpdateInput): Promise<Campaign> {
    return withErrorHandling(async () => {
      const client = dbConnection.getClient()
      const data: Record<string, unknown> = {}

      if (input.title !== undefined) data.title = input.title
      if (input.description !== undefined) data.description = input.description
      if (input.status !== undefined) data.status = input.status
      if (input.difficulty !== undefined) data.difficulty = input.difficulty
      if (input.startDate !== undefined) data.startDate = new Date(input.startDate)
      if (input.endDate !== undefined) data.endDate = input.endDate ? new Date(input.endDate) : null

      const record = await client.campaign.update({
        where: { id },
        data
      })
      return this.mapRecord(record)
    }, 'CampaignRepository.updateCampaign')
  }

  /**
   * Deletes a campaign by its unique ID.
   */
  async deleteCampaign(id: ID): Promise<Campaign> {
    return withErrorHandling(async () => {
      const client = dbConnection.getClient()
      const record = await client.campaign.delete({ where: { id } })
      return this.mapRecord(record)
    }, 'CampaignRepository.deleteCampaign')
  }

  /**
   * Deletes multiple campaigns by their IDs.
   */
  async deleteManyCampaigns(ids: ID[]): Promise<number> {
    const result = await this.deleteMany({ where: { id: { in: ids } } })
    return result
  }
}

// -----------------------------------------------------------------------------
// Singleton Instance
// -----------------------------------------------------------------------------

export const campaignRepository = new CampaignRepository()
