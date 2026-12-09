import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * SOLO LEVELING - Class Name Utility
 *
 * This function merges Tailwind CSS classes intelligently, resolving
 * conflicts and combining conditional classes. It is the standard
 * utility used by all shadcn/ui components.
 *
 * @example
 * cn('px-2 py-1', 'px-4') // → 'py-1 px-4' (px-4 wins)
 * cn('text-red-500', condition && 'text-blue-500') // conditional classes
 * cn('base-class', { 'active-class': isActive }) // object syntax
 *
 * @param inputs - Class values (strings, arrays, objects, or conditionals)
 * @returns Merged and de-duplicated class string
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}