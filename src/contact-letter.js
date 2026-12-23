export const letterLimits = { name: 90, email: 160, phone: 32, message: 1200 }
export const letterRecipient = 'Sanjula S.'

export function normalizeLetter(input) {
  return Object.fromEntries(Object.keys(letterLimits).map(key => [key, typeof input?.[key] === 'string' ? input[key].trim() : '']))
}

export function validateLetter(letter) {
  if (letter.name.length < 2 || letter.name.length > letterLimits.name || /[\r\n]/.test(letter.name)) return 'Enter your full name.'
  if (letter.email.length > letterLimits.email || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(letter.email)) return 'Enter a valid email address.'
  const digits = letter.phone.replace(/\D/g, '').length
  if (letter.phone.length > letterLimits.phone || !/^\+?[\d\s().-]+$/.test(letter.phone) || digits < 7 || digits > 15) return 'Enter a valid phone number.'
  if (!letter.message || letter.message.length > letterLimits.message) return 'Write a message of up to 1,200 characters.'
  return ''
}

export function formatLetter({ name, email, phone, message }) {
  return `Dear ${letterRecipient},

${message}

Sincerely,
${name}
${email}
${phone}`
}
