import assert from 'node:assert/strict'
import test from 'node:test'
import { buildOrbitDays, getOrbitInsight } from '../src/orbit/orbitUtils.ts'

const task = (id, dueDate, { done = false } = {}) => ({ id, title: id, description: '', priority: 'Medium', due: '', dueDate, done })
const event = (id, date, kind = 'event') => ({ id, title: id, date, time: 'All day', kind, color: 'blue', detail: '' })
const milestone = (id, dueDate, isCompleted = false) => ({ id, projectId: 'p1', title: id, description: '', dueDate, isCompleted, position: 0 })

test('Orbit creates seven local dates across month and year boundaries', () => {
  const days = buildOrbitDays([], [], [], new Date(2026, 11, 29, 23, 30))
  assert.deepEqual(days.map((day) => day.key), [
    '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04',
  ])
  assert(days.every((day) => day.itemCount === 0))
  assert.equal(getOrbitInsight(days), 'Your next seven days are clear.')
})

test('Orbit counts overlapping incomplete tasks, events, and milestones once each', () => {
  const days = buildOrbitDays(
    [task('write-up', '2026-12-10'), task('write-up', '2026-12-10'), task('finished', '2026-12-10', { done: true })],
    [event('club', '2026-12-10'), event('derived-task', '2026-12-10', 'task'), event('club', '2026-12-10')],
    [milestone('review', '2026-12-10'), milestone('done', '2026-12-10', true)],
    new Date(2026, 11, 10),
  )
  assert.equal(days[0].itemCount, 3)
  assert.equal(days[0].tasks.length, 1)
  assert.equal(days[0].events.length, 1)
  assert.equal(days[0].milestones.length, 1)
  assert(days.slice(1).every((day) => day.itemCount === 0))
  assert.equal(getOrbitInsight(days), 'Thursday is your busiest day, with 3 scheduled items.')
})

test('Orbit excludes records outside the seven-day window and describes a clear tomorrow', () => {
  const days = buildOrbitDays(
    [task('today', '2026-12-10'), task('later', '2026-12-16'), task('outside', '2026-12-17')],
    [event('extra-today', '2026-12-10')],
    [],
    new Date(2026, 11, 10),
  )
  assert.equal(days.reduce((total, day) => total + day.itemCount, 0), 3)
  assert.equal(days[6].key, '2026-12-16')
  assert.equal(getOrbitInsight(days), 'Thursday is your busiest day, with 2 scheduled items.')

  const clearTomorrow = buildOrbitDays([task('today', '2026-12-10'), task('later', '2026-12-13')], [], [], new Date(2026, 11, 10))
  assert.equal(getOrbitInsight(clearTomorrow), 'Tomorrow looks clear. You have 2 items later in your seven-day view.')
})
