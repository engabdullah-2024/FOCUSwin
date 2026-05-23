import { format, subDays } from 'date-fns'

const DEMO_USER = {
  id: 'demo-user-1',
  fname: 'Abdiwahid',
  lname: 'Abdukadir Mohamed',
  email: 'Abdiwahidabdukadir@gmail.com',
  phone: '+252614097105',
  address: 'Mogadishu, Banaadir, Somalia',
  occupation: 'Student',
  university: 'Hormuud Foundation Two',
  university_id: '6827',
  wake_time: '04:00',
  sleep_time: '22:00',
  work_days: 'Saturday to Wednesday',
  thu_classes: '7:30 AM – 5:00 PM\nMathematics, Computer, Somali Language, Arabic Language, Programming Language',
  fri_classes: '8:00 AM – 5:00 PM\nAcademic Critical Thinking, Tarbiyah, English Language',
  main_goal: 'Graduate with honors and build a strong career in technology',
  daily_goal: 'Study at least 6 hours, complete all scheduled tasks, and maintain consistency',
  weekly_target: 90,
  color: '#6c63ff',
  password: 'password123',
}

const DEMO_TASKS = [
  { id:'t1', user_id:'demo-user-1', name:'Fajr Prayer', start_time:'04:00', end_time:'04:30', priority:'high', category:'Prayer', status:'done', repeat_type:'daily', task_date: format(new Date(),'yyyy-MM-dd') },
  { id:'t2', user_id:'demo-user-1', name:'Morning Routine & Breakfast', start_time:'04:30', end_time:'05:30', priority:'medium', category:'Personal', status:'done', repeat_type:'daily', task_date: format(new Date(),'yyyy-MM-dd') },
  { id:'t3', user_id:'demo-user-1', name:'Study Mathematics', start_time:'07:30', end_time:'09:00', priority:'high', category:'Study', status:'done', repeat_type:'weekly', task_date: format(new Date(),'yyyy-MM-dd') },
  { id:'t4', user_id:'demo-user-1', name:'Computer Class', start_time:'09:00', end_time:'10:30', priority:'high', category:'Study', status:'pending', repeat_type:'weekly', task_date: format(new Date(),'yyyy-MM-dd') },
  { id:'t5', user_id:'demo-user-1', name:'Somali Language Class', start_time:'10:30', end_time:'12:00', priority:'medium', category:'Study', status:'pending', repeat_type:'weekly', task_date: format(new Date(),'yyyy-MM-dd') },
  { id:'t6', user_id:'demo-user-1', name:'Dhuhr Prayer & Lunch', start_time:'12:00', end_time:'13:00', priority:'high', category:'Prayer', status:'pending', repeat_type:'daily', task_date: format(new Date(),'yyyy-MM-dd') },
  { id:'t7', user_id:'demo-user-1', name:'Arabic Language Class', start_time:'13:00', end_time:'14:30', priority:'high', category:'Study', status:'missed', repeat_type:'weekly', task_date: format(new Date(),'yyyy-MM-dd') },
  { id:'t8', user_id:'demo-user-1', name:'Programming Language', start_time:'14:30', end_time:'17:00', priority:'high', category:'Study', status:'pending', repeat_type:'weekly', task_date: format(new Date(),'yyyy-MM-dd') },
  { id:'t9', user_id:'demo-user-1', name:'Evening Study Review', start_time:'18:00', end_time:'20:00', priority:'medium', category:'Study', status:'pending', repeat_type:'daily', task_date: format(new Date(),'yyyy-MM-dd') },
  { id:'t10', user_id:'demo-user-1', name:'Sleep', start_time:'22:00', end_time:'04:00', priority:'high', category:'Personal', status:'pending', repeat_type:'daily', task_date: format(new Date(),'yyyy-MM-dd') },
]

const DEMO_FRIEND = {
  id: 'demo-user-2',
  fname: 'Omar',
  lname: 'Hassan',
  email: 'friend@gmail.com',
  occupation: 'Student',
  university: 'Hormuud Foundation Two',
  color: '#22c980',
  password: 'password123',
}

const DEMO_FRIEND_TASKS = [
  { id:'ft1', user_id:'demo-user-2', name:'Fajr Prayer', start_time:'05:00', end_time:'05:30', priority:'high', category:'Prayer', status:'done', repeat_type:'daily', task_date: format(new Date(),'yyyy-MM-dd') },
  { id:'ft2', user_id:'demo-user-2', name:'Morning Exercise', start_time:'05:30', end_time:'06:30', priority:'medium', category:'Exercise', status:'done', repeat_type:'daily', task_date: format(new Date(),'yyyy-MM-dd') },
  { id:'ft3', user_id:'demo-user-2', name:'Study Mathematics', start_time:'07:30', end_time:'09:00', priority:'high', category:'Study', status:'done', repeat_type:'weekly', task_date: format(new Date(),'yyyy-MM-dd') },
  { id:'ft4', user_id:'demo-user-2', name:'Computer Class', start_time:'09:00', end_time:'10:30', priority:'high', category:'Study', status:'done', repeat_type:'weekly', task_date: format(new Date(),'yyyy-MM-dd') },
  { id:'ft5', user_id:'demo-user-2', name:'Arabic Language', start_time:'10:30', end_time:'12:00', priority:'medium', category:'Study', status:'pending', repeat_type:'weekly', task_date: format(new Date(),'yyyy-MM-dd') },
  { id:'ft6', user_id:'demo-user-2', name:'Evening Review', start_time:'18:00', end_time:'20:00', priority:'medium', category:'Study', status:'missed', repeat_type:'daily', task_date: format(new Date(),'yyyy-MM-dd') },
]

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
function write(key, val) { localStorage.setItem(key, JSON.stringify(val)) }

function ensureDefaults() {
  if (!read('fw_users', null)) write('fw_users', [DEMO_USER, DEMO_FRIEND])
  if (!read(`fw_tasks_demo-user-1`, null)) write(`fw_tasks_demo-user-1`, DEMO_TASKS)
  if (!read(`fw_tasks_demo-user-2`, null)) write(`fw_tasks_demo-user-2`, DEMO_FRIEND_TASKS)
  if (!read(`fw_friends_demo-user-1`, null)) write(`fw_friends_demo-user-1`, [DEMO_FRIEND.id])
}

ensureDefaults()

export const localDB = {
  auth: {
    signIn(email, password) {
      const users = read('fw_users', [])
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password)
      if (!user) throw new Error('Invalid email or password')
      write('fw_session', user.id)
      return user
    },
    signUp(data) {
      const users = read('fw_users', [])
      if (users.find(u => u.email.toLowerCase() === data.email.toLowerCase())) throw new Error('Email already registered')
      const newUser = { id: `user-${Date.now()}`, ...data }
      users.push(newUser)
      write('fw_users', users)
      write('fw_session', newUser.id)
      return newUser
    },
    signOut() { localStorage.removeItem('fw_session') },
    getSession() {
      const id = read('fw_session', null)
      if (!id) return null
      return read('fw_users', []).find(u => u.id === id) || null
    },
  },
  profiles: {
    get(userId) { return read('fw_users', []).find(u => u.id === userId) || null },
    getAll() { return read('fw_users', []).map(u => ({ ...u, password: undefined })) },
    update(userId, updates) {
      const users = read('fw_users', [])
      const idx = users.findIndex(u => u.id === userId)
      if (idx < 0) throw new Error('User not found')
      users[idx] = { ...users[idx], ...updates }
      write('fw_users', users)
      return users[idx]
    },
    create(data) {
      const users = read('fw_users', [])
      if (users.find(u => u.email?.toLowerCase() === data.email?.toLowerCase())) throw new Error('Email already in use')
      const newUser = { id: `user-${Date.now()}`, color: '#6c63ff', ...data }
      users.push(newUser)
      write('fw_users', users)
      return newUser
    },
    delete(userId) {
      write('fw_users', read('fw_users', []).filter(u => u.id !== userId))
      localStorage.removeItem(`fw_tasks_${userId}`)
      localStorage.removeItem(`fw_friends_${userId}`)
    },
    searchByEmail(email) {
      return read('fw_users', []).filter(u => u.email?.toLowerCase().includes(email.toLowerCase()))
    },
  },
  tasks: {
    getAll(userId) { return read(`fw_tasks_${userId}`, []) },
    getByDate(userId, date) {
      return read(`fw_tasks_${userId}`, []).filter(t => t.task_date === date)
    },
    create(task) {
      const tasks = read(`fw_tasks_${task.user_id}`, [])
      const newTask = { id: `task-${Date.now()}`, created_at: new Date().toISOString(), ...task }
      tasks.push(newTask)
      write(`fw_tasks_${task.user_id}`, tasks)
      return newTask
    },
    update(id, updates) {
      const allUsers = read('fw_users', [])
      for (const user of allUsers) {
        const tasks = read(`fw_tasks_${user.id}`, [])
        const idx = tasks.findIndex(t => t.id === id)
        if (idx >= 0) {
          tasks[idx] = { ...tasks[idx], ...updates, updated_at: new Date().toISOString() }
          write(`fw_tasks_${user.id}`, tasks)
          return tasks[idx]
        }
      }
    },
    delete(id) {
      const allUsers = read('fw_users', [])
      for (const user of allUsers) {
        const tasks = read(`fw_tasks_${user.id}`, [])
        const idx = tasks.findIndex(t => t.id === id)
        if (idx >= 0) { tasks.splice(idx, 1); write(`fw_tasks_${user.id}`, tasks); return }
      }
    },
    getWeeklyStats(userId) {
      const tasks = read(`fw_tasks_${userId}`, [])
      return tasks.filter(t => {
        const d = new Date(t.task_date); const now = new Date()
        return (now - d) / 86400000 <= 7
      })
    },
  },
  friends: {
    get(userId) {
      const ids = read(`fw_friends_${userId}`, [])
      return read('fw_users', []).filter(u => ids.includes(u.id)).map(u => ({ ...u, password: undefined }))
    },
    add(userId, email) {
      const target = read('fw_users', []).find(u => u.email?.toLowerCase() === email.toLowerCase())
      if (!target) throw new Error('User not found with that email')
      if (target.id === userId) throw new Error("Can't add yourself")
      const ids = read(`fw_friends_${userId}`, [])
      if (!ids.includes(target.id)) { ids.push(target.id); write(`fw_friends_${userId}`, ids) }
      return target
    },
    remove(userId, friendId) {
      write(`fw_friends_${userId}`, read(`fw_friends_${userId}`, []).filter(id => id !== friendId))
    },
  },
  notifications: {
    get(userId) { return read(`fw_notifs_${userId}`, getDefaultNotifs()) },
    create(n) {
      const notifs = read(`fw_notifs_${n.user_id}`, [])
      const newN = { id: `n-${Date.now()}`, read: false, created_at: new Date().toISOString(), ...n }
      notifs.unshift(newN)
      write(`fw_notifs_${n.user_id}`, notifs)
      return newN
    },
    markAllRead(userId) {
      const notifs = read(`fw_notifs_${userId}`, []).map(n => ({ ...n, read: true }))
      write(`fw_notifs_${userId}`, notifs)
    },
  },
  analytics: {
    log(userId, stats) {
      const logs = read(`fw_logs_${userId}`, {})
      const today = format(new Date(), 'yyyy-MM-dd')
      logs[today] = { ...stats, log_date: today }
      write(`fw_logs_${userId}`, logs)
    },
    getWeekly(userId) {
      const logs = read(`fw_logs_${userId}`, {})
      return Array.from({ length: 7 }, (_, i) => {
        const d = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd')
        return logs[d] || { log_date: d, pct: Math.floor(Math.random() * 40) + 50, done_tasks: 0, total_tasks: 0 }
      })
    },
    getMonthly(userId) {
      const logs = read(`fw_logs_${userId}`, {})
      return Array.from({ length: 30 }, (_, i) => {
        const d = format(subDays(new Date(), 29 - i), 'yyyy-MM-dd')
        return logs[d] || { log_date: d, pct: Math.floor(Math.random() * 60) + 30, done_tasks: 0 }
      })
    },
    getStreak(userId) { return 5 },
  },
}

function getDefaultNotifs() {
  return [
    { id:'n1', type:'bell', title:'Welcome to FOCUSwin!', body:'Your smart productivity system is ready.', read:false, created_at: new Date().toISOString() },
    { id:'n2', type:'check', title:'Tasks Completed', body:'You completed Fajr Prayer and Morning Routine. Great start!', read:false, created_at: new Date().toISOString() },
    { id:'n3', type:'warn', title:'Missed Task', body:'Arabic Language class was marked as missed. Try to catch up!', read:true, created_at: new Date().toISOString() },
    { id:'n4', type:'bell', title:'Friend Activity', body:'Omar Hassan completed 4 tasks today — keep up!', read:true, created_at: new Date().toISOString() },
    { id:'n5', type:'check', title:'Weekly Streak 🔥', body:'5 days consistent. Keep going!', read:true, created_at: new Date().toISOString() },
  ]
}
