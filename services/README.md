# Backend microservices

```
website (3000) --> nginx gateway (3001) --+--> auth-service      login, sign-up codes, password reset
                                          +--> user-service      profiles, password hashes
                                          +--> product-service   products, search, Redis cache
                                          +--> cart-service      carts
                                          +--> order-service     checkout, Stripe, orders
```

| Service | Owns (MongoDB) | Public routes | Calls |
|---|---|---|---|
| auth-service | `pendingusers` | `/login` `/login1` `/logout` `/isloggedin` `/send-verification` `/verify-code` `/forgot-password` `/verify-code-fgp` `/fgp-mail` `/change-password` | user |
| user-service | `users` | `/register` `/dashboard`* | - |
| product-service | `products` | `/data` `/data/:id` `/data/category/:name` `/search` `/upload` `/deleteitem` | - |
| cart-service | `carts` (sharded) | `/api/cart/add` `/api/cart/clear` `/api/getcart` | - |
| order-service | `orders` (sharded) | `/checkout-total`* `/create-payment-intent`* `/addorder`* | user, product, cart |

\* Login needed. nginx asks auth-service to check the cookie first, then passes the user's id on in the `X-User-Id` header.

## When something breaks
Calls between services (`callService.js` in auth-service and order-service) have three protections:

| Protection | Setting | Why |
|---|---|---|
| Timeout | 3 s per try | A frozen service cannot freeze the one calling it |
| Retry | 2 more tries, after about 0.2 s and 0.4 s | Hides short network problems. Only for calls that are safe to repeat: creating a user is never retried |
| Circuit breaker | Opens when more than half of at least 5 calls in 60 s fail. Tests again after 10 s | A broken service is left alone, and customers get an answer at once instead of waiting |

There is one breaker per called service. See their state at `http://localhost:3001/health/order` and `/health/auth`.

Other limits: nginx waits 3 s to connect and 30 s for an answer (60 s for order-service, 5 s for the login check).
Stripe calls get 15 s per try and 2 retries.

**Demo:** log in, open a checkout page, then run `docker compose pause product-service` and refresh the checkout a few times.
The first refreshes are slow, then the breaker opens and the error comes back at once.
Run `docker compose unpause product-service`, wait 10 seconds and refresh: the breaker closes again.

## Rules
- A service reads and writes only its own collections. For anything else it asks the owner over HTTP.
- `/internal/...` routes are for other services. nginx does not expose them.
- Settings live in `backend/.env`. `scripts/setup.ps1` gives each service its own `.env` with only what it needs.

## Useful commands
- Start everything: `powershell -ExecutionPolicy Bypass -File scripts\setup.ps1`
- Is a service alive: `http://localhost:3001/health/cart` (or `auth`, `user`, `product`, `order`)
- Logs of one service: `docker compose logs -f cart-service`
- Rebuild one service: `docker compose up -d --build cart-service`
