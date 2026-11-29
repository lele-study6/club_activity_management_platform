import service from '../request.js'

export function getClubs() {
  return service.get('/clubs')
}

export function getClub(id) {
  return service.get(`/clubs/${id}`)
}
