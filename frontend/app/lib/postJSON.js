// Sends JSON to our backend and returns the reply.
// fetch() does NOT throw when the server answers with an error (400, 500...),
// so we check it here and throw, letting the page show the message to the user.
export async function postJSON(path, body) {
  let res
  try {
    res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include', // send the login cookie, so the backend knows who is paying
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('Could not reach the server. Please try again.')
  }

  const data = await res.json().catch(() => ({}))
  if (res.ok) return data

  if (data.error === 'Unauthorized' || data.error === 'Invalid or expired token') {
    throw new Error('Please log in again to continue.')
  }
  throw new Error(data.error || 'Something went wrong. Please try again.')
}
