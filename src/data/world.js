export const rooms = [
  { id: 'listening-room', number: '01', eyebrow: 'Sound · curated & original', title: 'The Listening Room', description: 'Somewhere in the quiet.', icon: '◒', position: 'destination--west', navigation: 'music', visualIdentity: 'muted-blue' },
  { id: 'echo-chamber', number: '02', eyebrow: 'Voice · close and unhurried', title: 'The Echo Chamber', description: 'A voice, kept somewhere for you.', icon: '◌', position: 'room--north', navigation: 'voice', visualIdentity: 'lavender' },
  { id: 'memory-garden', number: '03', eyebrow: 'Memory · moments kept warm', title: 'The Memory Garden', description: "The little things I don't want to forget.", icon: '✦', position: 'room--east', navigation: 'memories', visualIdentity: 'muted-rose' },
  { id: 'constellation-archive', number: '04', eyebrow: 'Discovery · follow the light', title: 'The Constellation Archive', description: 'A few thoughts among the stars.', icon: '✧', position: 'room--south', navigation: 'discoveries', visualIdentity: 'moon-silver' },
  { id: 'little-things', number: '05', eyebrow: 'Details · small and dear', title: 'The Little Things', description: 'A drawer full of little reasons to smile.', icon: '·', position: 'room--little-things', navigation: 'details', visualIdentity: 'starlight-cream' },
  { id: 'last-page', number: '06', eyebrow: 'The last page · when you are ready', title: 'The Last Page', description: 'A little writing room at the quiet end of the universe.', icon: '⌁', position: 'room--letter', navigation: 'letter', visualIdentity: 'deep-indigo' }
]

export const roomById = (id) => rooms.find((room) => room.id === id)
