const wait = (value, ms = 650) => new Promise(resolve => setTimeout(() => resolve(value), ms))
const payments = new Map()

const luhnCheck = value => {
  const digits = value.replace(/\D/g, '')
  let sum = 0
  let doubleDigit = false
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index])
    if (doubleDigit) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    doubleDigit = !doubleDigit
  }
  return digits.length >= 13 && digits.length <= 19 && sum % 10 === 0
}

export const paymentService = {
  createPaymentIntent: async ({ amount, currency = 'INR', bookingReference }) => {
    await wait(null, 350)
    if (!Number.isFinite(amount) || amount <= 0) throw new Error('A valid positive payment amount is required.')
    if (!bookingReference) throw new Error('A booking reference is required.')

    const intent = {
      id: `PAY-${Date.now().toString(36).toUpperCase()}`,
      bookingReference,
      amount,
      currency,
      status: 'RequiresPaymentMethod',
      createdAt: new Date().toISOString(),
    }
    payments.set(intent.id, intent)
    return { ...intent }
  },

  processPayment: async ({ intentId, paymentMethod }) => {
    await wait(null, 850)
    const intent = payments.get(intentId)
    if (!intent) throw new Error('The payment intent could not be found.')
    if (intent.status === 'Succeeded') return { ...intent }

    if (paymentMethod?.type === 'upi') {
      const upiId = String(paymentMethod.upiId || '').trim()
      if (!/^[\w.-]+@[\w.-]+$/.test(upiId)) throw new Error('Enter a valid UPI ID, for example name@upi.')
      const result = {
        ...intent,
        status: 'Succeeded',
        method: 'UPI',
        upiId,
        transactionId: `TXN-${Date.now().toString(36).toUpperCase()}`,
        processedAt: new Date().toISOString(),
      }
      payments.set(intentId, result)
      return { ...result }
    }

    if (paymentMethod?.type === 'bank') {
      const bank = String(paymentMethod.bank || '').trim()
      if (!bank) throw new Error('Choose a bank to continue.')
      const result = {
        ...intent,
        status: 'Succeeded',
        method: 'Net Banking',
        bank,
        transactionId: `TXN-${Date.now().toString(36).toUpperCase()}`,
        processedAt: new Date().toISOString(),
      }
      payments.set(intentId, result)
      return { ...result }
    }

    const cardNumber = String(paymentMethod?.cardNumber || '').replace(/\s/g, '')
    const expiry = String(paymentMethod?.expiry || '').trim()
    const cvv = String(paymentMethod?.cvv || '').trim()
    if (!luhnCheck(cardNumber)) throw new Error('The card number is invalid.')
    if (!/^\d{2}\/\d{2}$/.test(expiry)) throw new Error('Enter the expiry date as MM/YY.')

    const [month, year] = expiry.split('/').map(Number)
    const now = new Date()
    const expiryDate = new Date(2000 + year, month)
    if (month < 1 || month > 12 || expiryDate <= now) throw new Error('The card has expired.')
    if (!/^\d{3,4}$/.test(cvv)) throw new Error('Enter a valid 3 or 4 digit CVV.')
    if (!String(paymentMethod?.name || '').trim()) throw new Error('Cardholder name is required.')

    const result = {
      ...intent,
      status: 'Succeeded',
      method: 'Card',
      cardLastFour: cardNumber.slice(-4),
      transactionId: `TXN-${Date.now().toString(36).toUpperCase()}`,
      processedAt: new Date().toISOString(),
    }
    payments.set(intentId, result)
    return { ...result }
  },

  refundPayment: async intentId => {
    await wait(null, 700)
    const payment = payments.get(intentId)
    if (!payment) throw new Error('The payment could not be found.')
    if (payment.status !== 'Succeeded') throw new Error('Only successful payments can be refunded.')
    const refund = { ...payment, status: 'Refunded', refundedAt: new Date().toISOString() }
    payments.set(intentId, refund)
    return { ...refund }
  },

  getPaymentStatus: async intentId => {
    await wait(null, 250)
    const payment = payments.get(intentId)
    if (!payment) throw new Error('The payment could not be found.')
    return { ...payment }
  },
}
