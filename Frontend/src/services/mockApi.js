import { paymentService } from './paymentService'

const rooms = [
  { id: 'GV-101', name: 'The Meridian Suite', category: 'Suite', price: 42000, availability: 'Available', demand: 'High demand', image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80', amenities: ['Ocean view', 'King bed', 'Private lounge'], guests: 3, size: '82 m²' },
  { id: 'GV-204', name: 'Harbour Deluxe', category: 'Deluxe', price: 28000, availability: 'Available', demand: 'Dynamic rate active', image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80', amenities: ['Breakfast included', 'King bed', 'Rain shower'], guests: 2, size: '48 m²' },
  { id: 'GV-307', name: 'Garden Standard', category: 'Standard', price: 17500, availability: 'Available', demand: 'Best value', image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80', amenities: ['Garden view', 'Queen bed', 'Work desk'], guests: 2, size: '32 m²' },
  { id: 'GV-412', name: 'The Grand Residence', category: 'Suite', price: 56000, availability: 'Available', demand: 'Limited rooms', image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80', amenities: ['Butler service', 'Terrace', 'Soaking tub'], guests: 4, size: '110 m²' },
  { id: 'GV-118', name: 'Citylight Deluxe', category: 'Deluxe', price: 24500, availability: 'Booked', demand: 'Popular', image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80', amenities: ['City view', 'Twin beds', 'Lounge access'], guests: 2, size: '44 m²' },
  { id: 'GV-226', name: 'Quiet Courtyard', category: 'Standard', price: 15500, availability: 'Available', demand: 'Best value', image: 'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=900&q=80', amenities: ['Courtyard view', 'Queen bed', 'Smart TV'], guests: 2, size: '29 m²' },
]

const wait = (value, ms = 500) => new Promise(resolve => setTimeout(() => resolve(value), ms))
const clone = value => JSON.parse(JSON.stringify(value))
const users = [
  { email: 'guest@grandvista.com', password: 'Guest@123', name: 'Aarav Guest', role: 'guest' },
  { email: 'admin@grandvista.com', password: 'Admin@123', name: 'GrandVista Manager', role: 'admin' },
]
const encodeTokenPart = value => btoa(unescape(encodeURIComponent(JSON.stringify(value)))).replace(/=/g, '')
const createToken = user => `${encodeTokenPart({ alg: 'HS256', typ: 'JWT' })}.${encodeTokenPart({ sub: user.email, role: user.role, exp: Math.floor(Date.now() / 1000) + 86400 })}.grandvista-local-signature`

export const mockApi = {
  getRooms: async () => wait(clone(rooms), 650),
  getInventory: async () => wait({ total: 48, available: 31, booked: 14, maintenance: 3, occupancy: 35.4, arrivals: 12, departures: 9 }, 450),
  getHealth: async () => wait([
    { name: 'Auth Service', detail: 'JWT & identity', status: 'Operational', latency: '42ms' },
    { name: 'Room Service', detail: 'Inventory & rates', status: 'Operational', latency: '68ms' },
    { name: 'Booking Service', detail: 'Reservations', status: 'Operational', latency: '85ms' },
    { name: 'Payment Service', detail: 'Checkout gateway', status: 'Operational', latency: '102ms' },
    { name: 'Eureka + Gateway', detail: 'Discovery & routing', status: 'Operational', latency: '31ms' },
  ], 700),
  authenticate: async ({ email, password }) => {
    const user = users.find(account => account.email === email.trim().toLowerCase() && account.password === password)
    if (!user) throw new Error('Invalid email or password.')
    return wait({ token: createToken(user), user: { email: user.email, name: user.name, role: user.role } }, 750)
  },
  lockRoom: async room => wait({ lockId: `LOCK-${Date.now().toString(36).toUpperCase()}`, room, expiresAt: Date.now() + 5 * 60 * 1000 }, 550),
  completeBooking: async ({ room, dates, lockId, amount, paymentMethod }) => {
    await wait(null, 850)
    if (!lockId) throw new Error('The room lock has expired. Please start again.')
    const intent = await paymentService.createPaymentIntent({
      amount,
      currency: 'INR',
      bookingReference: lockId,
    })
    const payment = await paymentService.processPayment({
      intentId: intent.id,
      paymentMethod,
    })
    return {
      transactionId: payment.transactionId,
      paymentIntentId: payment.id,
      paymentStatus: payment.status,
      cardLastFour: payment.cardLastFour,
      room,
      dates,
      status: 'Confirmed',
    }
  },
  updateRates: async payload => wait({ ...payload, updatedAt: new Date().toISOString() }, 600),
}
