import type { CalendarEvent, Project, Task } from '../types'

export const initialTasks: Task[] = [
  { id: 't1', title: 'Finish biology lab report', description: 'Add the results chart and write a short conclusion.', priority: 'High', due: 'Today', done: false, project: 'School' },
  { id: 't2', title: 'Review algebra practice set', description: 'Check the last five problems before class.', priority: 'Medium', due: 'Today', done: false, project: 'School' },
  { id: 't3', title: 'Pick up a few groceries', description: 'Milk, berries, and something for dinner.', priority: 'Low', due: 'Today', done: true },
  { id: 't4', title: 'Send the team meeting notes', description: 'Share the decisions and next steps.', priority: 'Medium', due: 'Tomorrow', done: false, project: 'Club website' },
  { id: 't5', title: 'Sketch homepage ideas', description: 'Explore two directions for the new site.', priority: 'Low', due: 'Fri, Dec 5', done: false, project: 'Club website' },
]

export const projects: Project[] = [
  { id: 'p1', name: 'Club website', description: 'A fresh home for the robotics club.', color: 'blue', progress: 68, status: 'In progress', due: 'Dec 12', tasks: '8 of 12 tasks' },
  { id: 'p2', name: 'Biology final', description: 'Collect notes and prepare for the final.', color: 'green', progress: 42, status: 'In progress', due: 'Dec 18', tasks: '5 of 11 tasks' },
  { id: 'p3', name: 'Spring showcase', description: 'Plan the end of year project showcase.', color: 'violet', progress: 24, status: 'Planning', due: 'Jan 22', tasks: '3 of 9 tasks' },
]

export const calendarEvents: CalendarEvent[] = [
  { id: 'e1', title: 'Study group', date: '2026-12-02', time: '3:30 PM', kind: 'event', color: 'blue', detail: 'Library, second floor · Bring biology notes' },
  { id: 'e2', title: 'Biology lab report', date: '2026-12-02', time: 'All day', kind: 'task', color: 'amber', detail: 'Due today · Biology final' },
  { id: 'e3', title: 'Robotics club', date: '2026-12-03', time: '4:00 PM', kind: 'event', color: 'green', detail: 'Engineering room · Weekly meetup' },
  { id: 'e4', title: 'Homepage review', date: '2026-12-05', time: '2:00 PM', kind: 'milestone', color: 'violet', detail: 'Club website · Share first design draft' },
  { id: 'e5', title: 'Math quiz', date: '2026-12-08', time: '9:00 AM', kind: 'task', color: 'amber', detail: 'Algebra · Chapters 6 and 7' },
  { id: 'e6', title: 'Robotics club', date: '2026-12-10', time: '4:00 PM', kind: 'event', color: 'green', detail: 'Engineering room · Weekly meetup' },
  { id: 'e7', title: 'Website handoff', date: '2026-12-12', time: 'All day', kind: 'milestone', color: 'violet', detail: 'Club website · Final site review' },
]

export const navItems = [
  { label: 'Dashboard', path: '/', icon: 'House' },
  { label: 'Tasks', path: '/tasks', icon: 'CheckSquare' },
  { label: 'Projects', path: '/projects', icon: 'Kanban' },
  { label: 'Calendar', path: '/calendar', icon: 'CalendarBlank' },
  { label: 'Discover', path: '/discover', icon: 'Compass' },
]
