// Calls another microservice over HTTP and returns { status, data }.
// Protected in three ways:
//   TIMEOUT          give up on a try after 3 seconds, so a frozen service cannot freeze this one
//   RETRY            try again up to 2 times, but only if doing the call twice is harmless
//   CIRCUIT BREAKER  after repeated failures, stop calling that service for 10 seconds and fail at once
// (order-service and auth-service each have a copy of this file, so they stay independent.)
import CircuitBreaker from "opossum"

const TIMEOUT_MS = 3000
const RETRY_WAITS_MS = [200, 400] // wait a little longer before each new try

const breakerOptions = {
  timeout: false,               // the time limit is set on fetch below, which really cancels the request
  volumeThreshold: 5,           // look at no fewer than 5 calls...
  errorThresholdPercentage: 50, // ...and open if more than half of them failed...
  rollingCountTimeout: 60000,   // ...within the last 60 seconds
  resetTimeout: 10000,          // stay open for 10 seconds, then let ONE test call through
}

// One try. Throwing counts as a failure for the breaker.
const request = async (url, method, body) => {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  // 4xx ("wrong password", "not found") is a normal answer from a healthy service. 5xx means it is in trouble
  if (res.status >= 500) throw new Error(`answered ${res.status}`)
  return { status: res.status, data: await res.json() }
}

// Every service gets its own breaker, so trouble in one does not block calls to the others
const breakers = new Map()
const getBreaker = (baseUrl) => {
  if (!breakers.has(baseUrl)) {
    const name = new URL(baseUrl).hostname
    const breaker = new CircuitBreaker(request, { ...breakerOptions, name })
    breaker.on("open", () => console.warn(`Circuit breaker for ${name}: OPEN, calls now fail at once`))
    breaker.on("halfOpen", () => console.warn(`Circuit breaker for ${name}: HALF-OPEN, testing with one call`))
    breaker.on("close", () => console.warn(`Circuit breaker for ${name}: CLOSED, back to normal`))
    breakers.set(baseUrl, breaker)
  }
  return breakers.get(baseUrl)
}

// For /health, for example { "user-service": "closed" }
export const breakerStatus = (...baseUrls) => Object.fromEntries(baseUrls.map((url) => {
  const breaker = getBreaker(url)
  return [breaker.name, breaker.opened ? "open" : breaker.halfOpen ? "half-open" : "closed"]
}))

// safeToRetry: GET, PUT and DELETE give the same result when repeated. POST may create something twice,
// so it is only retried when the caller says it is safe.
export async function callService(baseUrl, path, { method = "GET", body, safeToRetry = method !== "POST" } = {}) {
  const breaker = getBreaker(baseUrl)
  const waits = safeToRetry ? RETRY_WAITS_MS : []

  for (let attempt = 0; ; attempt++) {
    try {
      return await breaker.fire(baseUrl + path, method, body)
    } catch (err) {
      const isOpen = err.code === "EOPENBREAKER"
      console.error(`${method} ${breaker.name} failed (try ${attempt + 1}): ${isOpen ? "circuit breaker is open" : err.cause?.code ?? err.message}`)

      if (isOpen || attempt >= waits.length) {
        const error = new Error("A part of the shop is not responding. Please try again in a moment.")
        error.status = 503
        throw error
      }
      // The random part stops many waiting requests from all retrying at the same moment
      await new Promise((resolve) => setTimeout(resolve, waits[attempt] + Math.random() * 100))
    }
  }
}
