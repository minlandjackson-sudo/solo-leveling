/**
 * SOLO LEVELING - IdentityRichText Component
 *
 * Renders sanitized rich text (HTML) with Tailwind typography styling.
 * Used for identity entry descriptions.
 */

import { useMemo } from 'react'
import { cn } from '@/utils/cn'
import { stripRichText } from '../utils'

export interface IdentityRichTextProps {
  /** HTML content to render */
  html: string
  /** Whether to render as plain text instead of HTML */
  plain?: boolean
  /** Additional CSS classes */
  className?: string
}

export function IdentityRichText({
  html,
  plain = false,
  className
}: IdentityRichTextProps) {
  const text = useMemo(() => stripRichText(html), [html])

  // Plain text mode
  if (plain) {
    return (
      <p className={cn('whitespace-pre-wrap break-words text-sm leading-relaxed', className)}>
        {text}
      </p>
    )
  }

  // If no HTML tags present, render as plain text
  const hasHtml = /<[a-z][\s\S]*>/i.test(html)
  if (!hasHtml) {
    return (
      <p className={cn('whitespace-pre-wrap break-words text-sm leading-relaxed', className)}>
        {html}
      </p>
    )
  }

  return (
    <div
      className={cn(
        'identity-rich-text break-words text-sm leading-relaxed',
        '[&_h1]:my-2 [&_h1]:text-lg [&_h1]:font-semibold',
        '[&_h2]:my-2 [&_h2]:text-base [&_h2]:font-semibold',
        '[&_h3]:my-1.5 [&_h3]:text-sm [&_h3]:font-semibold',
        '[&_p]:my-1 [&_p]:leading-relaxed',
        '[&_ul]:my-1 [&_ul]:list-disc [&_ul]:pl-5',
        '[&_ol]:my-1 [&_ol]:list-decimal [&_ol]:pl-5',
        '[&_li]:my-0.5',
        '[&_blockquote]:my-2 [&_blockquote]:border-l-2 [&_blockquote]:border-primary/40 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground',
        '[&_code]:rounded [&_code]:bg-secondary/60 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[12px]',
        '[&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-secondary/50 [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-[12px]',
        '[&_a]:text-primary [&_a]:underline',
        '[&_hr]:my-3 [&_hr]:border-border/40',
        className
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

