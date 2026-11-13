import { delay, readDb } from './db'
import { decorateActivity } from './activities'

export async function listClubs() {
  await delay(200)
  const db = readDb()
  return db.clubs.map((club) => ({
    ...club,
    memberCount: new Set([club.presidentId, ...club.memberIds]).size,
    activityCount: db.activities.filter((a) => a.clubId === club.id).length,
  }))
}

export async function getClub(id) {
  await delay(160)
  const db = readDb()
  const club = db.clubs.find((c) => c.id === id)
  if (!club) throw new Error('社团不存在')
  return {
    ...club,
    memberCount: new Set([club.presidentId, ...club.memberIds]).size,
    activityCount: db.activities.filter((a) => a.clubId === id).length,
  }
}

/** 我的社团：我担任社长的社团 + 我作为成员加入的社团 */
export async function myClubs(userId) {
  await delay(220)
  const db = readDb()
  const now = Date.now()

  return db.clubs
    .filter((c) => c.presidentId === userId || c.memberIds.includes(userId))
    .map((club) => {
      const isPresident = club.presidentId === userId
      const activities = db.activities
        .filter((a) => a.clubId === club.id)
        .map((a) => decorateActivity(a, db, now))
      return {
        id: club.id,
        name: club.name,
        short: club.short,
        since: club.since,
        desc: club.desc,
        myRole: isPresident ? 'president' : 'member',
        roleLabel: isPresident ? '社长' : '成员',
        memberCount: new Set([club.presidentId, ...club.memberIds]).size,
        activityCount: activities.length,
        enrollingCount: activities.filter((a) => a.status === 'enrolling').length,
      }
    })
    .sort((a, b) => (a.myRole === 'president' ? -1 : 1))
}
