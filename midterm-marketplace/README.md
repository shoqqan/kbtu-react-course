# Midterm — Bazaar marketplace

A React single-page marketplace for new and second-hand goods. You can browse 120 listings,
search, filter, sort and paginate them, open a product, add it to the cart, place an order and
publish your own listing. Built with **React 19 + TypeScript + Vite**, no UI or state libraries.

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
| Effect cleanup | `AbortController` in `useProducts`/`useProduct`, `clearTimeout` in `useDebounce`, `removeEventListener` in `useHashRoute` |
| Race conditions | an aborted (old) request never writes its result; `useProduct` also uses an `ignore` flag |
| Stable keys | `product.id` / `item.productId`; skeleton placeholders use the index (static list, no data) |
| State reset via key | `<ProductPage key={id}>` and `<main key={dataVersion}>` |
| No direct DOM manipulation | only React state; `window` is used just for `hashchange` and scrolling |

## Component tree and where state lives

```
App                         route (useHashRoute), catalog filters, cart, dataVersion
├─ Header                   props: route, cartCount
├─ <main key={dataVersion}>
│  ├─ CatalogPage           debounced values; filtersOpen (mobile); fetch state in useProducts
│  │  ├─ SearchBar          controlled by props
│  │  ├─ FiltersPanel       controlled by props, owns nothing
│  │  ├─ ProductGrid → ProductCard ×12   key = product.id
│  │  ├─ Pagination
│  │  └─ StatusView         error / empty
│  ├─ ProductPage key={id}  fetch state (useProduct)
│  │  └─ ProductDetails     quantity, justAdded → QuantityStepper, Rating, Badge
│  ├─ SellPage
│  │  └─ AddProductForm     form draft, submitAttempted, submitting, serverError
│  └─ CartPage              checkout status → CartLine ×N → QuantityStepper
└─ Footer                   confirming (two-step reset)
```

**Why state is placed where it is**

- **Filters live in `App`** (`useCatalogFilters`), because `CatalogPage` unmounts when you open
  a product, and the filters must still be there when you come back.
- **The cart lives in `App`** (`useCart`), because the header badge, the product page and the cart page all read it.
  It is synced to `localStorage` in an effect.
- **The form draft lives in `AddProductForm`.** Nobody else needs half-typed values; the parent
  only gets the created product through `onCreated`.
- **Quantity and "Added ✓" live in `ProductDetails`.** Because App renders `ProductPage` with
  `key={id}`, opening another product gives a fresh component and this state resets.
- **Derived values are never stored**: validation errors, "Showing 13–24 of 87", cart count and
  total, the active filter count and the loading status (`result.key !== requestKey`).

## How API data reaches the UI

1. A filter change calls `catalog.update(patch)`, which sets the filter **and** `page: 1` in one
   immutable update (React batches it into one render).
2. `CatalogPage` re-renders. Text fields go through `useDebounce`, so the request waits until typing stops.
3. `useProducts` gets new primitive dependencies, so its effect re-runs. The cleanup aborts the previous request first.
4. `getProducts` resolves. `setResult` stores the data together with the key of the request it answers.
5. While a newer request is pending, the old page stays on screen (dimmed), so nothing flickers.

## Project structure (Feature-Sliced Design)

```
src/
  app/        App shell, entry point, global styles
  pages/      catalog, product, sell, cart
  widgets/    header, footer, product-grid
  features/   catalog-filters, cart, add-product
  entities/   product: types, constants, API + seed JSON, data hooks, ProductCard
  shared/     fake-server helpers, router, useDebounce, formatters,
              ui: Button, Badge, Rating, Pagination, StatusView, QuantityStepper
```

Routing is hash-based (`#/`, `#/product/12`, `#/sell`, `#/cart`), so the app works on GitHub
Pages without server configuration.
