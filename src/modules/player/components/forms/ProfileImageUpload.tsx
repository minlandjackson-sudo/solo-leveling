/**
 * SOLO LEVELING - ProfileImageUpload Component
 *
 * Reusable image upload field for the player profile form.
 * Supports avatar (circle) and banner (rectangle) shapes,
 * file selection with data-URI preview, URL entry, and
 * image removal.
 */

import { useRef, useState } from 'react'
import { ImagePlus, Link2, Loader2, Trash2, Upload, X } from 'lucide-react'
import { cn } from '@/utils/cn'
import { ProfileFieldWrapper } from './ProfileFieldWrapper'
import { isValidImage } from '../../utils'

export interface ProfileImageUploadProps {
  /** Field label */
  label: string
  /** Field value (URL or data URI) */
  value: string | null
  /** Change handler */
  onChange: (value: string | null) => void
  /** Field description / helper text */
  description?: string
  /** Error message */
  error?: string | null
  /** Shape variant */
  shape?: 'circle' | 'rectangle'
  /** Aspect ratio hint for rectangle (e.g. 'aspect-video') */
  aspect?: string
  /** Whether the field is required */
  required?: boolean
  /** Whether the field is disabled */
  disabled?: boolean
  /** Alt text for the preview image */
  alt?: string
  /** Additional CSS classes for the container */
  className?: string
}

/** Max file size for image uploads (5 MB) */
const MAX_IMAGE_SIZE = 5 * 1024 * 1024

export function ProfileImageUpload({
  label,
  value,
  onChange,
  description,
  error,
  shape = 'circle',
  aspect,
  required,
  disabled,
  alt = 'Uploaded image',
  className
}: ProfileImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isReading, setIsReading] = useState(false)
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [urlDraft, setUrlDraft] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)

  const handleFile = (file: File) => {
    if (file.size > MAX_IMAGE_SIZE) {
      setLocalError('Image must be 5 MB or smaller')
      onChange(null)
      return
    }
    setLocalError(null)
    setIsReading(true)
    const reader = new FileReader()
    reader.onload = () => {
      onChange(typeof reader.result === 'string' ? reader.result : null)
      setIsReading(false)
    }
    reader.onerror = () => {
      setIsReading(false)
      setLocalError('Failed to read the image file')
      onChange(null)
    }
    reader.readAsDataURL(file)
  }

  const handleUrlSubmit = () => {
    if (isValidImage(urlDraft)) {
      setLocalError(null)
      onChange(urlDraft)
      setUrlDraft('')
      setShowUrlInput(false)
    } else {
      setLocalError('Please enter a valid image URL')
    }
  }

  return (
    <ProfileFieldWrapper
      label={label}
      description={description}
      error={error ?? localError}
      required={required}
      className={className}
    >
      <div className="flex flex-wrap items-center gap-3">
        {/* Preview */}
        <div
          className={cn(
            'relative flex flex-shrink-0 items-center justify-center overflow-hidden border border-border/40 bg-secondary/30',
            shape === 'circle'
              ? 'h-16 w-16 rounded-full'
              : cn('w-40 rounded-md', aspect ?? 'aspect-video')
          )}
        >
          {value ? (
            <>
              <img
                src={value}
                alt={alt}
                className={cn(
                  'h-full w-full object-cover',
                  shape === 'circle' && 'rounded-full'
                )}
              />
              <button
                type="button"
                onClick={() => onChange(null)}
                disabled={disabled}
                className={cn(
                  'absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full',
                  'bg-background/80 text-destructive backdrop-blur',
                  'hover:bg-destructive hover:text-destructive-foreground',
                  'transition-colors duration-200',
                  disabled && 'hidden'
                )}
                aria-label="Remove image"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <div
              className={cn(
                'flex flex-col items-center justify-center gap-1 text-muted-foreground/50',
                shape === 'circle' ? 'h-10 w-10' : 'h-full w-full'
              )}
            >
              {isReading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <ImagePlus className={cn('h-4 w-4', shape === 'rectangle' && 'h-6 w-6')} />
                  {shape === 'rectangle' && (
                    <span className="px-1 text-center text-[10px] leading-tight">
                      No banner
                    </span>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-1.5">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled || isReading}
              className={cn(
                'flex h-7 items-center gap-1.5 rounded-md border border-border/40 bg-secondary/50 px-2.5 text-xs font-medium text-foreground',
                'hover:bg-secondary transition-colors duration-200',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                (disabled || isReading) && 'cursor-not-allowed opacity-50'
              )}
            >
              {isReading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              Upload
            </button>

            <button
              type="button"
              onClick={() => setShowUrlInput(!showUrlInput)}
              disabled={disabled}
              className={cn(
                'flex h-7 items-center gap-1.5 rounded-md border border-border/40 bg-secondary/50 px-2.5 text-xs font-medium text-foreground',
                'hover:bg-secondary transition-colors duration-200',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                disabled && 'cursor-not-allowed opacity-50'
              )}
            >
              <Link2 className="h-3.5 w-3.5" />
              URL
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            disabled={disabled}
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleFile(file)
              e.target.value = ''
            }}
          />

          {showUrlInput && (
            <div className="flex items-center gap-1.5">
              <input
                type="url"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleUrlSubmit()
                }}
                placeholder="https://..."
                className="h-7 w-44 rounded-md border border-border/40 bg-secondary/50 px-2 text-xs text-foreground placeholder:text-muted-foreground/40 focus:border-primary/40 focus:outline-none focus:ring-1 focus:ring-ring"
              />
              <button
                type="button"
                onClick={handleUrlSubmit}
                disabled={!isValidImage(urlDraft)}
                className={cn(
                  'flex h-7 items-center justify-center rounded-md bg-primary px-2 text-xs font-medium text-primary-foreground',
                  'hover:bg-primary/90 transition-colors duration-200',
                  !isValidImage(urlDraft) && 'cursor-not-allowed opacity-40'
                )}
                aria-label="Apply URL"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={() => setShowUrlInput(false)}
                className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground/60 hover:bg-secondary hover:text-foreground transition-colors duration-200"
                aria-label="Cancel URL entry"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </ProfileFieldWrapper>
  )
}

