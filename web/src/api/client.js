// Every request to the API goes through here (VUE-3).
// Errors always have the same shape: error.status (0 = no response) and error.message.
function createApiError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

export async function apiRequest(path, options = {}) {
  let response
  try {
    response = await fetch(`/api${path}`, options)
  } catch {
    throw createApiError(0, 'Serverul nu răspunde')
  }
  let body = null
  try {
    body = await response.json()
  } catch {
    // an error page may not be JSON: body stays null (JS-7)
  }
  if (!response.ok) {
    throw createApiError(response.status, body?.error ?? response.statusText)
  }
  return body
}
