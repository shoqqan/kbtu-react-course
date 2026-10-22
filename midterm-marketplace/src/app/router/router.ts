import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  notFound,
} from '@tanstack/react-router'
import { CartPage } from '@pages/cart'
import { CatalogPage } from '@pages/catalog'
import { ProductRoute } from '@pages/product'
import { SellPage } from '@pages/sell'
import { NotFoundPage, RootLayout } from '../ui/root-layout'

const rootRoute = createRootRoute({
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
  component: SellPage,
})

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/cart',
  component: CartPage,
})

const routeTree = rootRoute.addChildren([catalogRoute, productRoute, sellRoute, cartRoute])

export const router = createRouter({
  routeTree,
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
