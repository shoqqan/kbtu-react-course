# Midterm — Bazaar marketplace

A React single-page marketplace for new and second-hand goods. You can browse 120 listings,
search, filter, sort and paginate them, open a product, add it to the cart, place an order and
publish your own listing. Built with **React 19 + TypeScript + Vite**, **TanStack Router** for routing
and **Zustand** for shared state. No UI library.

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

`src/entities/product/api/products-api.ts` behaves like a REST backend:

| "Endpoint" | Function | What it does |
| --- | --- | --- |
| `GET /products` | `getProducts(query, signal)` | search, filters, sort and pagination happen "on the server"; returns `{ items, total, page, totalPages }` |
| `GET /products/:id` | `getProductById(id, signal)` | one product, or a 404 `ApiError` |
| `POST /products` | `createProduct(data)` | adds a listing (id, rating, date are set by the "server") |
| `POST /orders` | `placeOrder(lines)` | checks stock (409 if not enough) and decrements it |

- **120 initial records** in `products.json` (6 categories × 20 items), copied to `localStorage`
  on first run, so new listings and stock changes survive a reload.
- Every call waits **300–800 ms** (`delay()` in `src/shared/api/fake-server.ts`) and fails
  with **5 % probability** (`FAILURE_RATE`), except the very first request of a session, so the
  app never opens on an error. Set it to `1` to see the error state on every later request.
- Read calls accept an `AbortSignal`; aborting rejects immediately.
- **Reset demo data** in the footer returns to the original 120 products.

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
| Effect cleanup | `AbortController` in `useProducts`/`useProduct`, `clearTimeout` in `useDebounce` |
| Race conditions | an aborted (old) request never writes its result; `useProduct` also uses an `ignore` flag |
| Stable keys | `product.id` / `item.productId`; skeleton placeholders use the index (static list, no data) |
| State reset via key | `<ProductPage key={productId}>` in `ProductRoute`, and `<main key={dataVersion}>` in `RootLayout` |
| No direct DOM manipulation | only React state, router and stores; `window` is used just to scroll up on page change |

## Routing — TanStack Router

Code-based routes in `src/app/router/router.ts`, with hash history (`#/product/12`) so GitHub Pages
needs no server config:

| Path | Component |
| --- | --- |
| `/` | `CatalogPage` |
| `/product/$productId` | `ProductRoute` → `<ProductPage key={productId} />`. `params.parse` turns the id into a number; a non-numeric id is a 404 |
| `/sell` | `SellPage` |
| `/cart` | `CartPage` |
| anything else | the root route's `notFoundComponent` |

The root route renders `RootLayout` (Header, `<Outlet />`, Footer). Links are typed `<Link to="/product/$productId" params={…}>`
(the `Register` declaration checks paths and params at compile time). `ButtonLink` is `createLink()` around a styled `<a>`,
and `useNavigate()` redirects after publishing a listing.

The router reuses `ProductPage` when only `$productId` changes, so `ProductRoute` passes `key={productId}`
to make React mount a fresh page (quantity, "Added ✓" and the loading state reset).

## State — Zustand stores and local `useState`

| Store | File | Holds | Why global |
| --- | --- | --- | --- |
| `useFiltersStore` | `features/catalog-filters/model/filters-store.ts` | search, category, condition, price range, in-stock, sort, page | `CatalogPage` unmounts on a product page; filters must survive the round trip. The breadcrumb on a product page also sets the category |
| `useCartStore` | `features/cart/model/cart-store.ts` | cart items (persisted to `localStorage` by the `persist` middleware) | header badge, product page and cart page all use it |
| `useDataVersionStore` | `entities/product/model/data-version-store.ts` | `dataVersion` | the footer bumps it, the layout uses it as `<main key>` to remount the page after "Reset demo data" |

- Actions update immutably (`set((state) => ({ items: state.items.map(...) }))`). `update(patch)` sets the filter **and**
  `page: 1` in one `set`, so there is one render and one fetch.
- Components subscribe with **selectors** (`useCartStore(selectCartCount)`), so the header re-renders only when the
  count changes, not on every cart edit. Count, total and quantity-in-cart are derived in selectors, never stored.
- Stores are read by pages; leaf components (`FiltersPanel`, `SearchBar`, `CartLine`, `QuantityStepper`, `ProductCard`)
  stay prop-controlled and don't know about Zustand.
- **Local `useState`** for state only one component needs: the form draft and errors (`AddProductForm`), quantity
  and `justAdded` (`ProductDetails`), checkout status (`CartPage`), `filtersOpen` (`CatalogPage`), `confirming` (`Footer`).
- **Data fetching stays in `useEffect`** (`useProducts`, `useProduct`), not in route loaders. This shows effect
  dependencies, cleanup with `AbortController` and race-condition handling.

```
RouterProvider
└─ RootLayout               reads dataVersion
   ├─ Header                reads cart count (selector), current path
   ├─ <main key={dataVersion}> → <Outlet/>
   │  ├─ CatalogPage        reads filters store; debounced values; filtersOpen; fetch state in useProducts
   │  │  ├─ SearchBar, FiltersPanel       controlled by props
   │  │  ├─ ProductGrid → ProductCard ×12 key = product.id
   │  │  ├─ Pagination
   │  │  └─ StatusView      error / empty
   │  ├─ ProductRoute → ProductPage key={productId}   fetch state (useProduct)
   │  │  └─ ProductDetails  reads/updates cart store; quantity, justAdded
   │  ├─ SellPage → AddProductForm        local form state
   │  └─ CartPage           reads cart store; checkout status → CartLine ×N
   └─ Footer                confirming; resets all stores
```

## How API data reaches the UI

1. A filter change calls the store's `update(patch)`, which sets the filter **and** `page: 1` in one
   immutable `set` (one render).
2. `CatalogPage` re-renders. Text fields go through `useDebounce`, so the request waits until typing stops.
3. `useProducts` gets new primitive dependencies, so its effect re-runs. The cleanup aborts the previous request first.
4. `getProducts` resolves. `setResult` stores the data together with the key of the request it answers.
5. While a newer request is pending, the old page stays on screen (dimmed), so nothing flickers.

## Project structure (Feature-Sliced Design)

```
src/
  app/        router (routes, hash history), RootLayout, entry point, global styles
  pages/      catalog, product, sell, cart
  widgets/    header, footer, product-grid
  features/   catalog-filters (store + UI), cart (store + CartLine), add-product
  entities/   product: types, constants, API + seed JSON, data hooks, data-version store, ProductCard
  shared/     fake-server helpers, useDebounce, formatters,
              ui: Button, Badge, Rating, Pagination, StatusView, QuantityStepper
```
