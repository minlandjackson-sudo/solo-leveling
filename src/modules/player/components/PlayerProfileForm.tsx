/**
 * SOLO LEVELING - PlayerProfileForm Component
 *
 * Full-featured editable form for all player profile fields.
 * Uses the reusable profile form field components.
 * Validates on change and on submit, persists via the store.
 */

import { useEffect, useState } from 'react'
import { Loader2, RotateCcw, Save } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'
import { usePlayer } from '../hooks'
import type { PlayerProfileFormData, PlayerGender } from '../types'
import { DEFAULT_PROFILE_FORM } from '../types'
import {
  PROFILE_LIMITS,
  validateProfileField,
  validateProfileForm
} from '../utils'
import { useToast } from '@/components/toast'
import { GENDER_OPTIONS, COUNTRY_OPTIONS, TIMEZONE_OPTIONS } from '../constants'
import {
  ProfileFormField,
  ProfileTextArea,
  ProfileSelect,
  ProfileDatePicker,
  ProfileImageUpload
} from './forms'

export interface PlayerProfileFormProps {
  /** Called after a successful save */
  onSaved?: () => void
  /** Called when the user cancels editing */
  onCancel?: () => void
  /** Whether the form is disabled (e.g. while loading) */
  disabled?: boolean
  /** Additional CSS classes */
  className?: string
}

type FormErrors = Partial<Record<keyof PlayerProfileFormData, string>>

export function PlayerProfileForm({
  onSaved,
  onCancel,
  disabled,
  className
}: PlayerProfileFormProps) {
  const { profile, updateProfile, isSaving } = usePlayer()
  const { success: toastSuccess, error: toastError } = useToast()

  // Local form state initialized from the current profile
  const [form, setForm] = useState<PlayerProfileFormData>(() => ({
    displayName: profile?.displayName ?? '',
    username: profile?.username ?? '',
    avatar: profile?.avatar ?? null,
    banner: profile?.banner ?? null,
    bio: profile?.bio ?? '',
    birthday: profile?.birthday ?? '',
    gender: profile?.gender ?? null,
    country: profile?.country ?? '',
    timezone: profile?.timezone ?? '',
    languages: profile?.languages ?? [],
    occupation: profile?.occupation ?? '',
    education: profile?.education ?? '',
    visionStatement: profile?.visionStatement ?? '',
    lifeMission: profile?.lifeMission ?? '',
    currentFocus: profile?.currentFocus ?? '',
    favoriteQuote: profile?.favoriteQuote ?? ''
  }))

  const [errors, setErrors] = useState<FormErrors>({})

  // Sync form state when the profile loads asynchronously
  useEffect(() => {
    if (!profile) return
    setForm({
      displayName: profile.displayName ?? '',
      username: profile.username ?? '',
      avatar: profile.avatar ?? null,
      banner: profile.banner ?? null,
      bio: profile.bio ?? '',
      birthday: profile.birthday ?? '',
      gender: profile.gender ?? null,
      country: profile.country ?? '',
      timezone: profile.timezone ?? '',
      languages: profile.languages ?? [],
      occupation: profile.occupation ?? '',
      education: profile.education ?? '',
      visionStatement: profile.visionStatement ?? '',
      lifeMission: profile.lifeMission ?? '',
      currentFocus: profile.currentFocus ?? '',
      favoriteQuote: profile.favoriteQuote ?? ''
    })
  }, [profile])

  /** Updates a single field and re-validates it */
  const setField = <K extends keyof PlayerProfileFormData>(
    field: K,
    value: PlayerProfileFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    const error = validateProfileField(field, value)
    setErrors((prev) => ({
      ...prev,
      [field]: error ?? undefined
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const nextErrors = validateProfileForm(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      toastError('Please fix the highlighted fields')
      return
    }

    try {
      await updateProfile(form)
      toastSuccess('Profile saved successfully')
      onSaved?.()
    } catch (error) {
      toastError(
        error instanceof Error ? error.message : 'Failed to save profile'
      )
    }
  }

  const handleReset = () => {
    setForm(DEFAULT_PROFILE_FORM)
    setErrors({})
  }

  const allDisabled = disabled || isSaving

  return (
    <form onSubmit={handleSubmit} className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/30 pb-4">
        <div>
          <h3 className="text-base font-semibold text-foreground">Edit Profile</h3>
          <p className="text-xs text-muted-foreground/70">
            Update your hunter profile — changes are saved automatically.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            disabled={allDisabled}
            className="flex h-8 items-center gap-1.5 rounded-md border border-border/40 bg-secondary/50 px-3 text-xs font-medium text-foreground hover:bg-secondary transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="submit"
            disabled={allDisabled}
            className="flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {isSaving ? 'Saving...' : 'Save'}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={allDisabled}
              className="flex h-8 items-center rounded-md px-3 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Images */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="space-y-4"
      >
        <ProfileImageUpload
          label="Avatar"
          description="Your profile picture (square works best)"
          value={form.avatar}
          onChange={(avatar) => setField('avatar', avatar)}
          error={errors.avatar}
          shape="circle"
          disabled={allDisabled}
        />
        <ProfileImageUpload
          label="Banner"
          description="Wide banner shown at the top of your profile"
          value={form.banner}
          onChange={(banner) => setField('banner', banner)}
          error={errors.banner}
          shape="rectangle"
          aspect="aspect-[3/1]"
          disabled={allDisabled}
        />
      </motion.section>

      {/* Basic Info */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.05 }}
        className="space-y-4"
      >
        <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Basic Info
        </h4>
        <div className="grid gap-4 sm:grid-cols-2">
          <ProfileFormField
            label="Name"
            value={form.displayName}
            onChange={(displayName) => setField('displayName', displayName)}
            error={errors.displayName}
            placeholder="Shadow Monarch"
            maxLength={PROFILE_LIMITS.displayName}
            required
            disabled={allDisabled}
          />
          <ProfileFormField
            label="Username"
            value={form.username}
            onChange={(username) => setField('username', username)}
            error={errors.username}
            placeholder="shadow_monarch"
            maxLength={PROFILE_LIMITS.username}
            required
            disabled={allDisabled}
          />
        </div>
        <ProfileTextArea
          label="Bio"
          value={form.bio}
          onChange={(bio) => setField('bio', bio)}
          error={errors.bio}
          placeholder="Tell us about yourself..."
          maxLength={PROFILE_LIMITS.bio}
          rows={3}
          disabled={allDisabled}
        />
      </motion.section>

      {/* Personal Details */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.1 }}
        className="space-y-4"
      >
        <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Personal Details
        </h4>
        <div className="grid gap-4 sm:grid-cols-2">
          <ProfileDatePicker
            label="Birthday"
            value={form.birthday}
            onChange={(birthday) => setField('birthday', birthday)}
            error={errors.birthday}
            description="Used to calculate your age"
            disabled={allDisabled}
          />
          <ProfileSelect
            label="Gender"
            value={form.gender ?? ''}
            onChange={(gender) =>
              setField('gender', (gender || null) as PlayerGender | null)
            }
            options={GENDER_OPTIONS.map((g) => ({ value: g.value, label: g.label }))}
            error={errors.gender}
            placeholder="Prefer not to say"
            clearable
            disabled={allDisabled}
          />
          <ProfileSelect
            label="Country"
            value={form.country}
            onChange={(country) => setField('country', country)}
            options={COUNTRY_OPTIONS}
            error={errors.country}
            placeholder="Select your country"
            clearable
            disabled={allDisabled}
          />
          <ProfileSelect
            label="Timezone"
            value={form.timezone}
            onChange={(timezone) => setField('timezone', timezone)}
            options={TIMEZONE_OPTIONS}
            error={errors.timezone}
            placeholder="Select your timezone"
            clearable
            disabled={allDisabled}
          />
        </div>
      </motion.section>

      {/* Background */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.15 }}
        className="space-y-4"
      >
        <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Background
        </h4>
        <div className="grid gap-4 sm:grid-cols-2">
          <ProfileFormField
            label="Occupation"
            value={form.occupation}
            onChange={(occupation) => setField('occupation', occupation)}
            error={errors.occupation}
            placeholder="Software Engineer"
            maxLength={PROFILE_LIMITS.occupation}
            disabled={allDisabled}
          />
          <ProfileFormField
            label="Education"
            value={form.education}
            onChange={(education) => setField('education', education)}
            error={errors.education}
            placeholder="B.Sc. Computer Science"
            maxLength={PROFILE_LIMITS.education}
            disabled={allDisabled}
          />
        </div>
      </motion.section>

      {/* Mission & Vision */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.2 }}
        className="space-y-4"
      >
        <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Mission & Vision
        </h4>
        <ProfileTextArea
          label="Vision Statement"
          value={form.visionStatement}
          onChange={(visionStatement) => setField('visionStatement', visionStatement)}
          error={errors.visionStatement}
          placeholder="Where do you see yourself in 5 years?"
          maxLength={PROFILE_LIMITS.visionStatement}
          rows={2}
          disabled={allDisabled}
        />
        <ProfileTextArea
          label="Life Mission"
          value={form.lifeMission}
          onChange={(lifeMission) => setField('lifeMission', lifeMission)}
          error={errors.lifeMission}
          placeholder="What is your purpose?"
          maxLength={PROFILE_LIMITS.lifeMission}
          rows={2}
          disabled={allDisabled}
        />
        <ProfileTextArea
          label="Current Focus"
          value={form.currentFocus}
          onChange={(currentFocus) => setField('currentFocus', currentFocus)}
          error={errors.currentFocus}
          placeholder="What are you working on right now?"
          maxLength={PROFILE_LIMITS.currentFocus}
          rows={2}
          disabled={allDisabled}
        />
        <ProfileTextArea
          label="Favorite Quote"
          value={form.favoriteQuote}
          onChange={(favoriteQuote) => setField('favoriteQuote', favoriteQuote)}
          error={errors.favoriteQuote}
          placeholder="Your favorite motivational quote..."
          maxLength={PROFILE_LIMITS.favoriteQuote}
          rows={2}
          disabled={allDisabled}
        />
      </motion.section>
    </form>
  )
}
