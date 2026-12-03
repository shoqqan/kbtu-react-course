# Midterm — Bazaar marketplace

A React single-page marketplace for new and second-hand goods. You can browse 120 listings,
search, filter, sort and paginate them, open a product, add it to the cart, place an order and
publish your own listing after creating an account. Built with **React 19 + TypeScript + Vite**,
**TanStack Router** for routing, **Redux Toolkit** for shared state and **RTK Query** for data fetching.
No UI library.

**Live:** https://shoqqan.github.io/kbtu-react-course/midterm-marketplace/

![Screenshot](./screenshot.jpg)

## Run locally

```bash
pnpm install
pnpm dev        # http://localhost:5173/kbtu-react-course/midterm-marketplace/
pnpm build      # type-check + production build
pnpm lint       # oxlint
pnpm deploy     # build and publish dist/ to the gh-pages branch (folder midterm-marketplace/)
```

## Data source: simulated API

There is no HTTP server (the app is hosted on GitHub Pages), so the "backend" lives in the browser:
localStorage tables plus a random delay and occasional failures. Components never call it directly:
every call goes through an **RTK Query** endpoint (see below).

| "Endpoint" | Server function | Auth | What it does |
| --- | --- | --- | --- |
| `GET /products` | `getProducts(query, signal)` | – | search, filters, sort and pagination happen "on the server"; returns `{ items, total, page, totalPages }` |
| `GET /products/:id` | `getProductById(id, signal)` | – | one product, or 404 |
| `GET /products/mine` | `getMyProducts(token, signal)` | ✓ | listings of the logged-in user |
| `POST /products` | `createProduct(data, token)` | ✓ | adds a listing owned by the user (id, rating, date are set by the "server") |
| `DELETE /products/:id` | `deleteProduct(id, token)` | ✓ | 404 if missing, 403 if it belongs to someone else |
| `POST /orders` | `placeOrder(lines, token)` | ✓ | checks stock (409 if not enough), decrements it, saves the order |
| `GET /orders/mine` | `getMyOrders(token, signal)` | ✓ | order history of the user |
| `POST /auth/register` | `register({ name, email, password })` | – | 409 if the email is taken; returns `{ token, expiresAt, user }` |
| `POST /auth/login` | `login({ email, password })` | – | 401 "Invalid email or password" |
| `GET /auth/me` | `getMe(token)` | ✓ | the user, or 401 |
| `POST /auth/logout` | `logout(token)` | ✓ | deletes the session |

- Files: `entities/product/api/products-server.ts`, `entities/order/api/orders-server.ts`,
  `shared/api/fake-auth.ts` (users, sessions, `requireUser`), helpers in `shared/api/fake-server.ts`.
- **120 initial records** in `products.json` (6 categories × 20 items), copied to `localStorage`
  on first run, so new listings, stock changes, orders and accounts survive a reload.
- Every call waits **300–800 ms** and fails with **5 % probability** (`FAILURE_RATE`), except the very
  first request of a session. Set it to `1` to see the error state on every later request.
- Passwords are stored as SHA-256 hashes (`crypto.subtle`), tokens are `crypto.randomUUID()`.
- A token lives **30 minutes** (`SESSION_TTL_MS` in `fake-auth.ts`). Every protected endpoint calls
  `requireUser(token)`, which throws **401** for a missing or expired token.
- **Reset demo data** in the footer returns to the original 120 products and deletes all orders
  (accounts and the current session are kept).

## Authentication

| What | Where |
| --- | --- |
| Log in / register pages | `pages/login`, `pages/register` → `features/auth` (`LoginForm`, `RegisterForm`): controlled inputs, validation, server errors (401/409) |
| Session state | `entities/session/model/session-slice.ts`: `{ token, expiresAt, user, expired }`, filled by `login`/`register` `matchFulfilled` |
| Persisted session | a store listener saves it to `localStorage`; `loadSession()` restores it and drops an expired one |
| Token check on start-up | `RootLayout` runs `useGetMeQuery` when a token is saved |
| Route guards | `beforeLoad: requireAuth` on `/sell` and `/profile` → `redirect({ to: '/login', search: { redirect } })`; `guestOnly` on `/login` and `/register` |
| Back to where you were | `?redirect=/sell` is validated (`validateSearch`, in-app paths only) and used after logging in |
| Token expiry | any request sent with a token that comes back **401** → listener dispatches `sessionExpired()` → user logged out, login page shows "Your session has expired" |
| Guards after logout | `RootLayout` calls `router.invalidate()` when `isAuthenticated` changes, so a private page redirects at once |
| Cart for guests | guests can fill the cart; "Place order" becomes "Log in to place order" |
| Profile | `/profile`: user card, Log out, **My listings** (with Remove), **My orders** |

To see expiry quickly: set `SESSION_TTL_MS = 60_000`, log in, wait a minute and open the profile
(or edit `expiresAt` in the `bazaar:sessions:v1` localStorage entry).

## Features → requirements

| Requirement | Where |
| --- | --- |
| List view | `CatalogPage` → `ProductGrid` → `ProductCard` |
| Detail view | `ProductPage` (`#/product/:id`) |
| Controlled form for adding an item | `AddProductForm` (`#/sell`): every input is controlled, validation, live preview |
| Search | `SearchBar`, debounced 400 ms (`useDebounce`), matches title, description, seller and city |
| Filtering | `FiltersPanel`: category, condition, price range, in-stock only |
| Sorting | newest, price ↑/↓, top rated, most reviewed |
| Pagination | `Pagination`, 12 per page, done by the API |
| Loading / error / empty / success | skeleton grid, `StatusView` with **Try again**, "Nothing found" with **Reset filters**, results; same on product, form and cart pages |
| Effect cleanup | RTK Query aborts a request (`signal`) when its arguments change or the component unmounts; `clearTimeout` in `useDebounce` |
| Race conditions | RTK Query keeps one cache entry per argument and ignores results of aborted requests |
| Stable keys | `product.id` / `item.productId`; skeleton placeholders use the index (static list, no data) |
| State reset via key | `<ProductPage key={productId}>` in `ProductRoute` |
| No direct DOM manipulation | only React state, router and stores; `window` is used just to scroll up on page change |

## Routing — TanStack Router

Code-based routes in `src/app/router/router.ts`, with hash history (`#/product/12`) so GitHub Pages
needs no server config:

| Path | Component |
| --- | --- |
| `/` | `CatalogPage` |
| `/product/$productId` | `ProductRoute` → `<ProductPage key={productId} />`. `params.parse` turns the id into a number; a non-numeric id is a 404 |
| `/sell` | `SellPage` (**logged in only**) |
| `/cart` | `CartPage` |
| `/profile` | `ProfilePage` (**logged in only**) |
| `/login`, `/register` | `LoginPage`, `RegisterPage` (guests only, `?redirect=`) |
| anything else | the root route's `notFoundComponent` |

The root route is created with `createRootRouteWithContext<{ store }>()`, so every `beforeLoad` can read
the Redux store. The root route renders `RootLayout` (Header, `<Outlet />`, Footer). Links are typed `<Link to="/product/$productId" params={…}>`
(the `Register` declaration checks paths and params at compile time). `ButtonLink` is `createLink()` around a styled `<a>`,
and `useNavigate()` redirects after publishing a listing.

The router reuses `ProductPage` when only `$productId` changes, so `ProductRoute` passes `key={productId}`
to make React mount a fresh page (quantity, "Added ✓" and the loading state reset).

## State — Redux Toolkit

One store (`app/store/store.ts`), built with `combineSlices` and `configureStore`:

| Slice | File | Holds | Why global |
| --- | --- | --- | --- |
| `api` | `shared/api/base-api.ts` | RTK Query cache: every request, its status and data | data is shared by many pages and refetched by tags |
| `session` | `entities/session/model/session-slice.ts` | token, expiry, user | header, guards, forms and protected requests need it |
| `cart` | `features/cart/model/cart-slice.ts` | cart items | header badge, product page and cart page all use it |
| `filters` | `features/catalog-filters/model/filters-slice.ts` | search, category, condition, price range, in-stock, sort, page | `CatalogPage` unmounts on a product page; filters must survive the round trip. The breadcrumb on a product page also sets the category |

- Reducers are written with Immer (`createSlice`): they "mutate" a draft and Redux still gets a new object.
  `filtersUpdated(patch)` sets the filter **and** `page: 1` in one action, so there is one render and one fetch.
- Components read with **selectors** through typed hooks (`useAppSelector`, `useAppDispatch` in
  `shared/lib/store.ts`). Count and total are memoized with `createSelector`; nothing derived is stored.
  (`shared/lib/store.ts` imports only *types* from `app/store`, which FSD allows.)
- **Listener middleware** (`app/store/listeners.ts`) handles side effects outside components:
  saving the cart and session to `localStorage`, logging out on a 401, and clearing user-specific cache
  when the user changes.
- Leaf components (`FiltersPanel`, `SearchBar`, `CartLine`, `QuantityStepper`, `ProductCard`) stay
  prop-controlled and don't know about Redux.
- **Local `useState`** for state only one component needs: form drafts and errors, quantity and
  `justAdded` (`ProductDetails`), checkout result (`CartPage`), `filtersOpen`, two-step confirmations.

## Data fetching — RTK Query

`baseApi` uses `fakeBaseQuery()`; each slice adds endpoints with `injectEndpoints`, and every
endpoint's `queryFn` calls the simulated server and returns `{ data }` or `{ error: { status, message } }`
(`toQueryResult`). The token is read with `getState()` inside `queryFn`.

| Endpoint | Hook | Tags |
| --- | --- | --- |
| `getProducts` | `useGetProductsQuery(query)` | provides `Product:LIST` + each `Product:id` |
| `getProduct` | `useGetProductQuery(id)` | provides `Product:id` |
| `getMyProducts` | `useGetMyProductsQuery()` | provides `Product:MINE` |
| `createProduct` | `useCreateProductMutation()` | invalidates `LIST`, `MINE` |
| `deleteProduct` | `useDeleteProductMutation()` | invalidates `Product:id`, `LIST`, `MINE` |
| `placeOrder` | `usePlaceOrderMutation()` | invalidates the bought `Product:id`s, `LIST`, `Order` |
| `getMyOrders` | `useGetMyOrdersQuery()` | provides `Order` |
| `login`, `register`, `logout`, `getMe` | `useLoginMutation()` … | `getMe` provides `Me` |

So after publishing, the catalog and "My listings" refetch by themselves; after an order, the stock on
the product page and in the catalog updates without a reload. "Reset demo data" just invalidates
`Product` and `Order`.

```
Provider (Redux store)
└─ RouterProvider           context: { store } for route guards
 └─ RootLayout              useGetMeQuery; router.invalidate() on login/logout
   ├─ Header                cart count, current user (selectors), current path
   ├─ <main> → <Outlet/>
   │  ├─ CatalogPage        filters slice; debounced values; filtersOpen; useGetProductsQuery
   │  │  ├─ SearchBar, FiltersPanel       controlled by props
   │  │  ├─ ProductGrid → ProductCard ×12 key = product.id
   │  │  ├─ Pagination
   │  │  └─ StatusView      error / empty
   │  ├─ ProductRoute → ProductPage key={productId}   useGetProductQuery
   │  │  └─ ProductDetails  cart slice; quantity, justAdded
   │  ├─ SellPage → AddProductForm        local form state; useCreateProductMutation
   │  ├─ CartPage           cart slice; usePlaceOrderMutation → CartLine ×N
   │  ├─ ProfilePage        useGetMyProductsQuery, useGetMyOrdersQuery, useDeleteProductMutation
   │  └─ LoginPage / RegisterPage → LoginForm / RegisterForm   useLoginMutation / useRegisterMutation
   └─ Footer                confirming; resets demo data
```

## How API data reaches the UI

1. A filter change dispatches `filtersUpdated(patch)`, which sets the filter **and** `page: 1` in one action.
2. `CatalogPage` re-renders. Text fields go through `useDebounce`, so the request waits until typing stops.
3. `useGetProductsQuery` gets a new argument: RTK Query aborts the previous request and starts a new one
   (or answers from the cache if this exact query was loaded recently).
4. The result is stored in the `api` slice under that argument.
5. While a newer request is pending, `data` still holds the previous page, shown dimmed (`isFetching`), so nothing flickers.

## Project structure (Feature-Sliced Design)

```
src/
  app/        store (configureStore, listeners), router (routes, guards, hash history), RootLayout, entry point
  pages/      catalog, product, sell, cart, profile, login, register
  widgets/    header, footer, product-grid
  features/   catalog-filters (slice + UI), cart (slice + CartLine), add-product, auth (forms, useLogout)
  entities/   product (types, RTK Query endpoints, fake server + seed JSON, ProductCard),
              order (types, endpoints, fake server), session (slice, auth endpoints)
  shared/     api: baseApi, fake-server helpers, fake auth service; lib: typed Redux hooks, useDebounce, formatters
              ui: Button, Badge, Field, Rating, Pagination, StatusView, QuantityStepper
```
