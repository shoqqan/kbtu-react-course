import {
  createHashHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  notFound,
  redirect,
  type ParsedLocation,
} from '@tanstack/react-router'
import { selectIsAuthenticated } from '@entities/session'
import { CartPage } from '@pages/cart'
import { CatalogPage } from '@pages/catalog'
import { LoginPage } from '@pages/login'
import { ProductRoute } from '@pages/product'
import { ProfilePage } from '@pages/profile'
import { RegisterPage } from '@pages/register'
import { SellPage } from '@pages/sell'
import { store, type AppStore } from '../store'
import { NotFoundPage, RootLayout } from '../ui/root-layout'

/** What every route's beforeLoad receives: the Redux store, to read the session. */
interface RouterContext {
  store: AppStore
}

/** `?redirect=/sell` on the login and register pages. */
interface AuthSearch {
  redirect?: string
}

function validateAuthSearch(search: Record<string, unknown>): AuthSearch {
  // Only in-app paths: never send the user to another site after logging in.
  const value = search.redirect
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? { redirect: value } : {}
}

/** Guard for private pages: guests go to /login and come back here after logging in. */
function requireAuth({ context, location }: { context: RouterContext; location: ParsedLocation }) {
  if (!selectIsAuthenticated(context.store.getState())) {
    throw redirect({ to: '/login', search: { redirect: location.href } })
  }
}

/** Guard for /login and /register: a logged-in user has nothing to do there. */
function guestOnly({ context, search }: { context: RouterContext; search: AuthSearch }) {
  if (selectIsAuthenticated(context.store.getState())) {
    throw redirect({ href: search.redirect ?? '/' })
  }
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: NotFoundPage,
})

const catalogRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: CatalogPage,
})

const productRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/product/$productId',
  // The URL gives a string; the page works with a number. "/product/abc" is a 404.
  params: {
    parse: ({ productId }) => {
      const id = Number(productId)
      if (!Number.isInteger(id) || id < 1) throw notFound()
      return { productId: id }
    },
    stringify: ({ productId }) => ({ productId: String(productId) }),
  },
  component: ProductRoute,
})

const sellRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/sell',
  beforeLoad: requireAuth,
  component: SellPage,
})

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/cart',
  component: CartPage,
})

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/profile',
  beforeLoad: requireAuth,
  component: ProfilePage,
})

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  validateSearch: validateAuthSearch,
  beforeLoad: guestOnly,
  component: LoginPage,
})

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  validateSearch: validateAuthSearch,
  beforeLoad: guestOnly,
  component: RegisterPage,
})

const routeTree = rootRoute.addChildren([
  catalogRoute,
  productRoute,
  sellRoute,
  cartRoute,
  profileRoute,
  loginRoute,
  registerRoute,
])

export const router = createRouter({
  routeTree,
  context: { store },
  // Hash URLs (#/product/12) work on GitHub Pages without any server config.
  history: createHashHistory(),
  scrollRestoration: true,
})

// Makes <Link to="..."> and navigate() type-checked against the routes above.
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
