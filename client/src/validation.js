const emailPattern = /^(?:[a-z0-9_'+-]+\.)*[a-z0-9_'+-]*[a-z0-9_+-]@(?:[a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/i

export function validEmail(email) {
  return emailPattern.test(email.trim())
}

export function checkCredentials(fields) {
  if (fields.name !== undefined && !fields.name.trim()) {
    return 'Enter your name.'
  }
  if (!validEmail(fields.email)) {
    return 'Enter a valid email address.'
  }
  if (fields.password.length < 8) {
    return 'Use at least 8 characters for your password.'
  }
  if (new TextEncoder().encode(fields.password).length > 72) {
    return 'Your password must be 72 bytes or fewer.'
  }
  return ''
}
