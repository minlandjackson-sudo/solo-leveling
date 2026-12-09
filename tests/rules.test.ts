import { describe, expect, it } from 'vitest'
import {
  addDays,
  computeStreak,
  daysBetween,
  describePenalty,
  focusSessionXP,
  isFocusComplete,
  isValidDayKey,
  isValidProofNote,
  MAX_ROLLOVER_DAYS,
  planRollover,
  toDayKey,
  type RolloverDaily,
  type RolloverInput
} from '../shared/core/rules'

describe('day keys', () => {
  it('formats local dates', () => {
    expect(toDayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })

  it('steps across months, years and leap days', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    expect(daysBetween('2026-12-25', '2027-01-04')).toBe(10)
  })

  it('validates day keys', () => {
    expect(isValidDayKey('2026-12-09')).toBe(true)
    expect(isValidDayKey('2026-02-30')).toBe(false)
    expect(isValidDayKey('12/09/2026')).toBe(false)
  })
})

describe('proof', () => {
  it('needs a real note', () => {
    expect(isValidProofNote('Read 20 pages')).toBe(true)
    expect(isValidProofNote('done')).toBe(false)
    expect(isValidProofNote('          ')).toBe(false)
    expect(isValidProofNote(undefined)).toBe(false)
  })

  it('only counts a focus session that ran its full length', () => {
    expect(isFocusComplete(25 * 60, 25)).toBe(true)
    expect(isFocusComplete(25 * 60 - 1, 25)).toBe(true)
    expect(isFocusComplete(24 * 60, 25)).toBe(false)
  })

  it('pays free focus per full minute, capped', () => {
    expect(focusSessionXP(59)).toBe(0)
    expect(focusSessionXP(25 * 60 + 30)).toBe(25)
    expect(focusSessionXP(10 * 3600)).toBe(120)
  })
})

describe('computeStreak', () => {
  const today = '2026-12-09'

  it('counts back from today', () => {
    expect(computeStreak(['2026-12-07', '2026-12-08', '2026-12-09'], today)).toEqual({ current: 3, best: 3, doneToday: true })
  })

  it('keeps a streak alive until today is over', () => {
    expect(computeStreak(['2026-12-07', '2026-12-08'], today).current).toBe(2)
  })

  it('breaks on a gap', () => {
    expect(computeStreak(['2026-12-06', '2026-12-08'], today).current).toBe(1)
    expect(computeStreak(['2026-12-06', '2026-12-07'], today).current).toBe(0)
  })

  it('ignores check-ins on or before the reset day', () => {
    const days = ['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09']
    expect(computeStreak(days, today, '2026-12-07').current).toBe(2)
    // best streak is history, a reset does not erase it
    expect(computeStreak(days, today, '2026-12-07').best).toBe(5)
  })
})

describe('planRollover', () => {
  const daily = (id: string, createdDay = '2026-12-01', archivedDay: string | null = null): RolloverDaily => ({
    id,
    title: id,
    createdDay,
    archivedDay
  })
  const base = (overrides: Partial<RolloverInput>): RolloverInput => ({
    lastProcessedDay: '2026-12-07',
    today: '2026-12-09',
    dailies: [],
    completions: new Set(),
    penalties: [],
    ...overrides
  })

  it('never punishes the past on the first run', () => {
    const plan = planRollover(base({ lastProcessedDay: null, dailies: [daily('read')] }))
    expect(plan.processedDays).toEqual([])
    expect(plan.penaltiesToCreate).toEqual([])
    expect(plan.lastProcessedDay).toBe('2026-12-08')
  })

  it('does nothing when yesterday was already processed', () => {
    const plan = planRollover(base({ lastProcessedDay: '2026-12-08', dailies: [daily('read')] }))
    expect(plan.processedDays).toEqual([])
  })

  it('creates one penalty for yesterday listing every missed daily', () => {
    const plan = planRollover(
      base({ dailies: [daily('read'), daily('run'), daily('code')], completions: new Set(['code|2026-12-08']) })
    )
    expect(plan.processedDays).toEqual(['2026-12-08'])
    expect(plan.penaltiesToCreate).toEqual([
      {
        missedDay: '2026-12-08',
        dueDay: '2026-12-09',
        status: 'active',
        missed: [
          { id: 'read', title: 'read' },
          { id: 'run', title: 'run' }
        ]
      }
    ])
    expect(plan.streakFloorDay).toBeNull()
  })

  it('does not count dailies before they existed or after they were archived', () => {
    const plan = planRollover(
      base({ dailies: [daily('new', '2026-12-09'), daily('old', '2026-12-01', '2026-12-08')] })
    )
    expect(plan.penaltiesToCreate).toEqual([])
  })

  it('fails an unfinished penalty and resets streaks from its day', () => {
    const plan = planRollover(
      base({
        dailies: [daily('read')],
        completions: new Set(['read|2026-12-08']),
        penalties: [{ id: 'p1', dueDay: '2026-12-08', status: 'active' }]
      })
    )
    expect(plan.penaltiesToFail).toEqual([{ id: 'p1', dueDay: '2026-12-08' }])
    expect(plan.streakFloorDay).toBe('2026-12-08')
    expect(plan.penaltiesToCreate).toEqual([])
  })

  it('leaves completed penalties alone', () => {
    const plan = planRollover(base({ penalties: [{ id: 'p1', dueDay: '2026-12-08', status: 'completed' }] }))
    expect(plan.penaltiesToFail).toEqual([])
    expect(plan.streakFloorDay).toBeNull()
  })

  it('catches up on several days, failing penalties that expired while away', () => {
    const plan = planRollover(base({ lastProcessedDay: '2026-12-05', dailies: [daily('read')] }))
    expect(plan.processedDays).toEqual(['2026-12-06', '2026-12-07', '2026-12-08'])
    expect(plan.penaltiesToCreate.map((p) => [p.missedDay, p.status])).toEqual([
      ['2026-12-06', 'failed'],
      ['2026-12-07', 'failed'],
      ['2026-12-08', 'active']
    ])
    expect(plan.streakFloorDay).toBe('2026-12-08')
  })

  it(`looks back at most ${MAX_ROLLOVER_DAYS} days`, () => {
    const plan = planRollover(base({ lastProcessedDay: '2026-01-01' }))
    expect(plan.processedDays).toHaveLength(MAX_ROLLOVER_DAYS)
    expect(plan.processedDays.at(-1)).toBe('2026-12-08')
  })

  it('describes a penalty for the player', () => {
    const one = describePenalty({ missedDay: '2026-12-08', dueDay: '2026-12-09', status: 'active', missed: [{ id: 'a', title: 'Read' }] })
    expect(one.title).toBe('Penalty: make up for "Read"')
    const many = describePenalty({
      missedDay: '2026-12-08',
      dueDay: '2026-12-09',
      status: 'active',
      missed: [
        { id: 'a', title: 'Read' },
        { id: 'b', title: 'Run' }
      ]
    })
    expect(many.title).toBe('Penalty: make up for 2 missed dailies')
    expect(many.description).toContain('Read, Run')
  })
})
