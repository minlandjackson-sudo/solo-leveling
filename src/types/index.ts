/**
 * SOLO LEVELING - Shared Type Definitions
 *
 * This file contains shared TypeScript types and interfaces used across
 * the renderer process. Domain-specific types will be added in their
 * respective feature modules as the application grows.
 *
 * Organization:
 * - Base types (IDs, timestamps, etc.)
 * - Domain enums (themes, difficulty, quest types, etc.)
 * - API response types
 * - IPC payload types
 */

// -----------------------------------------------------------------------------
// Base Types
// -----------------------------------------------------------------------------

/** Unique identifier (CUID format from Prisma) */
export type ID = string

/** ISO 8601 date string */
export type ISODateString = string

/** Timestamp in milliseconds */
export type Timestamp = number

// -----------------------------------------------------------------------------
// Domain Enums
// -----------------------------------------------------------------------------

/** Available application themes */
export enum Theme {
  Dark = 'dark',
  Light = 'light',
  ShadowMonarch = 'shadow-monarch',
  Cyber = 'cyber',
  Emerald = 'emerald',
  RoyalGold = 'royal-gold',
  Crimson = 'crimson',
  Forest = 'forest',
  Ocean = 'ocean',
  Galaxy = 'galaxy',
  Ice = 'ice',
  Sunset = 'sunset',
  Midnight = 'midnight'
}

/** Difficulty modes affecting XP multipliers and quest complexity */
export enum DifficultyMode {
  Easy = 'easy',
  Normal = 'normal',
  Hard = 'hard',
  Extreme = 'extreme'
}

/** Quest types for the RPG system */
export enum QuestType {
  Daily = 'daily',
  Weekly = 'weekly',
  Monthly = 'monthly',
  Main = 'main',
  Side = 'side',
  Event = 'event'
}

/** Quest status tracking */
export enum QuestStatus {
  Available = 'available',
  Active = 'active',
  Completed = 'completed',
  Failed = 'failed',
  Expired = 'expired'
}

/** Skill categories mapping to life domains */
export enum SkillCategory {
  Productivity = 'productivity',
  Learning = 'learning',
  Career = 'career',
  Business = 'business',
  Finance = 'finance',
  Health = 'health',
  Fitness = 'fitness',
  Relationships = 'relationships',
  MentalWellbeing = 'mental-wellbeing',
  Reading = 'reading',
  Creativity = 'creativity',
  Habits = 'habits',
  Projects = 'projects',
  TimeManagement = 'time-management'
}

/** Achievement rarity tiers */
export enum AchievementRarity {
  Common = 'common',
  Uncommon = 'uncommon',
  Rare = 'rare',
  Epic = 'epic',
  Legendary = 'legendary',
  Mythic = 'mythic'
}

/** AI message roles for chat conversations */
export enum AIRole {
  System = 'system',
  User = 'user',
  Assistant = 'assistant'
}

// -----------------------------------------------------------------------------
// API Response Types
// -----------------------------------------------------------------------------

/** Standard API response wrapper */
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

/** Paginated response */
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

// -----------------------------------------------------------------------------
// IPC Payload Types
// -----------------------------------------------------------------------------

/** App info returned from the main process */
export interface AppInfo {
  name: string
  version: string
  platform: string
  isDev: boolean
}

/** System info returned from the main process */
export interface SystemInfo {
  platform: string
  arch: string
  hostname: string
}

/** AI chat message */
export interface ChatMessage {
  role: AIRole
  content: string
}

/** AI generation request */
export interface AIRequest {
  prompt: string
  model?: string
  context?: ChatMessage[]
}

/** AI generation response */
export interface AIResponse {
  content: string
  model: string
  duration: number
}

// -----------------------------------------------------------------------------
// User Types
// -----------------------------------------------------------------------------

/** User profile data */
export interface UserProfile {
  id: ID
  username: string
  displayName: string
  email: string | null
  avatar: string | null
  level: number
  totalXP: number
  createdAt: ISODateString
  updatedAt: ISODateString
}

/** User settings */
export interface UserSettings {
  theme: Theme
  language: string
  notifications: boolean
  aiModel: string
  aiHost: string
}

/** User preferences */
export interface UserPreferences {
  xpMultiplier: number
  difficultyMode: DifficultyMode
  showTutorials: boolean
  soundEnabled: boolean
  reducedMotion: boolean
}