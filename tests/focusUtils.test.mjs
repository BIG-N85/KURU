import assert from 'node:assert/strict'
import test from 'node:test'
import { recommendTasks, emptyFocusSlots, updateFocusSlot } from '../src/focus/focusUtils.ts'

const today = '2026-12-10'
const task = (id, { dueDate = null, priority = 'Low', done = false, projectId = null } = {}) => ({
  id, title: id, description: '', priority, due: '', dueDate, done, projectId,
})
const project = (id, { dueDate = null, status = 'In progress', name = id } = {}) => ({
  id, name, description: '', color: 'blue', progress: 0, status, due: '', dueDate, tasks: '',
})
const event = (id, { date, projectId }) => ({
  id, title: id, date, time: 'All day', kind: 'event', color: 'blue', detail: '', projectId,
})
const milestone = (id, { dueDate, projectId, isCompleted = false } = {}) => ({
  id, projectId, title: id, description: '', dueDate, isCompleted, position: 0,
})
const suggest = (tasks, projects = [], events = [], milestones = [], selected = []) =>
  recommendTasks(tasks, projects, events, milestones, selected, today)

test('Focus selection updates immediately for add, replacement, move, and removal', () => {
  const added = updateFocusSlot(emptyFocusSlots(), 'mustDo', 'task-a')
  assert.deepEqual(added, { mustDo: 'task-a', shouldDo: null, couldDo: null })

  const withSecond = updateFocusSlot(added, 'shouldDo', 'task-b')
  const replaced = updateFocusSlot(withSecond, 'mustDo', 'task-c')
  assert.deepEqual(replaced, { mustDo: 'task-c', shouldDo: 'task-b', couldDo: null })

  const moved = updateFocusSlot(replaced, 'couldDo', 'task-b')
  assert.deepEqual(moved, { mustDo: 'task-c', shouldDo: null, couldDo: 'task-b' })
  assert.deepEqual(updateFocusSlot(moved, 'couldDo', null), { mustDo: 'task-c', shouldDo: null, couldDo: null })
})

test('deadline urgency and task priority produce a meaningful deterministic order', () => {
  const ranked = suggest([
    task('overdue high', { dueDate: '2026-12-08', priority: 'High' }),
    task('today medium', { dueDate: today, priority: 'Medium' }),
    task('tomorrow high', { dueDate: '2026-12-11', priority: 'High' }),
    task('this week low', { dueDate: '2026-12-15' }),
    task('two weeks medium', { dueDate: '2026-12-20', priority: 'Medium' }),
    task('no urgency'),
  ])

  assert.deepEqual(ranked.map(({ task: item }) => item.id), [
    'overdue high', 'today medium', 'tomorrow high', 'this week low', 'two weeks medium',
  ])
  assert.deepEqual(ranked[0].reasons, ['Overdue by 2 days', 'High priority'])
  assert.deepEqual(ranked[1].reasons, ['Due today', 'Medium priority'])
  assert(!ranked.some(({ task: item }) => item.id === 'no urgency'))
  assert.deepEqual(suggest(ranked.map(({ task: item }) => item)), ranked)
})

test('project deadlines, open milestones, and linked upcoming events add accurate context', () => {
  const tasks = [
    task('project deadline', { projectId: 'p1' }),
    task('milestone task', { projectId: 'p2' }),
    task('event task', { projectId: 'p3' }),
    task('completed project task', { projectId: 'p4' }),
    task('completed milestone task', { projectId: 'p5' }),
    task('past event task', { projectId: 'p6' }),
  ]
  const projects = [
    project('p1', { name: 'School project', dueDate: '2026-12-12' }),
    project('p4', { dueDate: '2026-12-11', status: 'Completed' }),
  ]
  const events = [event('Planning event', { date: '2026-12-11', projectId: 'p3' }), event('Past event', { date: '2026-12-09', projectId: 'p6' })]
  const milestones = [
    milestone('Draft review', { dueDate: '2026-12-11', projectId: 'p2' }),
    milestone('Closed milestone', { dueDate: '2026-12-11', projectId: 'p5', isCompleted: true }),
  ]

  const ranked = suggest(tasks, projects, events, milestones)
  const byId = new Map(ranked.map((recommendation) => [recommendation.task.id, recommendation]))
  assert.deepEqual(ranked.map(({ task: item }) => item.id), ['project deadline', 'milestone task', 'event task'])
  assert(byId.get('project deadline').reasons.includes('Related to the School project deadline'))
  assert(byId.get('milestone task').reasons.includes('Upcoming project milestone: Draft review'))
  assert(byId.get('event task').reasons.includes('Upcoming calendar event: Planning event'))
  assert(!ranked.some(({ task: item }) => ['completed project task', 'completed milestone task', 'past event task'].includes(item.id)))
})

test('overdue active project deadlines and milestones remain relevant', () => {
  const ranked = suggest(
    [task('late project task', { projectId: 'p1' }), task('late milestone task', { projectId: 'p2' })],
    [project('p1', { dueDate: '2026-12-08' })],
    [],
    [milestone('Late review', { dueDate: '2026-12-09', projectId: 'p2' })],
  )
  assert(ranked.find(({ task: item }) => item.id === 'late project task').reasons.includes('Project deadline passed: p1'))
  assert(ranked.find(({ task: item }) => item.id === 'late milestone task').reasons.includes('Overdue project milestone: Late review'))
})

test('completed, selected, duplicate, and irrelevant tasks are excluded', () => {
  const ranked = suggest([
    task('selected', { dueDate: '2026-12-10', priority: 'High' }),
    task('done', { dueDate: '2026-12-10', priority: 'High', done: true }),
    task('other relevant', { dueDate: '2026-12-11', priority: 'High' }),
    task('other relevant', { dueDate: '2026-12-10', priority: 'High' }),
    task('irrelevant'),
  ], [], [], [], ['selected'])

  assert.deepEqual(ranked.map(({ task: item }) => item.id), ['other relevant'])
  assert.equal(suggest([task('irrelevant')]).length, 0)
  assert.equal(suggest([task('bad date', { dueDate: 'soon' })]).length, 0)
})

test('adding a more relevant task changes the top suggestions and selected tasks do not repeat', () => {
  const tasks = [task('older', { dueDate: '2026-12-17' }), task('later', { dueDate: '2026-12-20' })]
  assert.equal(suggest(tasks)[0].task.id, 'older')
  const tasksWithNewUrgency = [...tasks, task('urgent', { dueDate: '2026-12-10', priority: 'High' })]
  assert.equal(suggest(tasksWithNewUrgency).slice(0, 3)[0].task.id, 'urgent')
  assert(!suggest(tasksWithNewUrgency, [], [], [], ['urgent']).slice(0, 3).some(({ task: item }) => item.id === 'urgent'))
})
