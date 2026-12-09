/**
 * SOLO LEVELING - Collections Service Errors
 *
 * Domain-specific error types for the Collections inventory service.
 */

/** Base error for the collections inventory service */
export class InventoryServiceError extends Error {
  constructor(message: string, cause?: unknown) {
    super(message, cause === undefined ? undefined : { cause })
    this.name = 'InventoryServiceError'
  }
}

/** Thrown when referencing an unknown collection item */
export class CollectionItemNotFoundError extends InventoryServiceError {
  constructor(id: string) {
    super(`Collection item not found: ${id}`)
    this.name = 'CollectionItemNotFoundError'
  }
}

/** Thrown when attempting to unlock an item that cannot be unlocked yet */
export class CollectionItemLockedError extends InventoryServiceError {
  constructor(id: string, reason?: string) {
    super(`Collection item is not unlockable: ${id}${reason ? ` (${reason})` : ''}`)
    this.name = 'CollectionItemLockedError'
  }
}

