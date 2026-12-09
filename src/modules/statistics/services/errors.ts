/**
 * SOLO LEVELING - Statistics Errors
 *
 * Domain-specific error classes for the statistics system.
 */

/** Base error for all statistics-related errors */
export class StatisticsError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'StatisticsError'
  }
}

/** Thrown when a provider is already registered */
export class ProviderAlreadyRegisteredError extends StatisticsError {
  constructor(providerId: string) {
    super(`Provider '${providerId}' is already registered`)
    this.name = 'ProviderAlreadyRegisteredError'
  }
}

/** Thrown when a provider is not found */
export class ProviderNotFoundError extends StatisticsError {
  constructor(providerId: string) {
    super(`Provider '${providerId}' not found`)
    this.name = 'ProviderNotFoundError'
  }
}

/** Thrown when a category is not found */
export class CategoryNotFoundError extends StatisticsError {
  constructor(categoryId: string) {
    super(`Category '${categoryId}' not found`)
    this.name = 'CategoryNotFoundError'
  }
}

/** Thrown when a filter is invalid */
export class InvalidFilterError extends StatisticsError {
  constructor(message: string) {
    super(message)
    this.name = 'InvalidFilterError'
  }
}
