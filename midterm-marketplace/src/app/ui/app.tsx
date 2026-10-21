import { useState } from 'react'
import { resetProducts, type Category, type Product } from '@entities/product'
import { useCart } from '@features/cart'
import { useCatalogFilters } from '@features/catalog-filters'
import { CartPage } from '@pages/cart'
import { CatalogPage } from '@pages/catalog'
import { ProductPage } from '@pages/product'
import { SellPage } from '@pages/sell'
import { Footer } from '@widgets/footer'
import { Header } from '@widgets/header'
import { navigate, paths, useHashRoute } from '@shared/lib/router'
import { ButtonLink } from '@shared/ui/button'
import { StatusView } from '@shared/ui/status-view'
import styles from './app.module.css'

export function App() {
  const route = useHashRoute()
  // Only state that several pages share lives here; everything else is local to its page.
  const catalog = useCatalogFilters()
  const cart = useCart()
  // Changing this key remounts the current page, so it refetches after a data reset.
  const [dataVersion, setDataVersion] = useState(0)

  function handleCreated(product: Product) {
    navigate(paths.product(product.id))
  }

  function handleBrowseCategory(category: Category) {
    catalog.reset()
    catalog.update({ category })
    navigate(paths.catalog)
  }

  function handleResetData() {
    resetProducts()
    cart.clear()
    catalog.reset()
    setDataVersion((v) => v + 1)
  }

  function renderPage() {
    switch (route.name) {
      case 'catalog':
        return <CatalogPage catalog={catalog} />
      case 'product':
        // key={id}: going from product 5 to product 9 gives a fresh page
        // (quantity, "added" message and loading state all reset).
        return <ProductPage key={route.id} id={route.id} cart={cart} onBrowseCategory={handleBrowseCategory} />
      case 'sell':
        return <SellPage onCreated={handleCreated} />
      case 'cart':
        return <CartPage cart={cart} />
      case 'not-found':
        return (
          <StatusView icon="🧭" title="Page not found" message="This address doesn’t exist on Bazaar.">
            <ButtonLink href={paths.catalog} variant="primary">
              Go to catalog
            </ButtonLink>
          </StatusView>
        )
    }
  }

  return (
    <div className={styles.app}>
      <Header route={route} cartCount={cart.count} />
      <main key={dataVersion} className={styles.main}>
        {renderPage()}
      </main>
      <Footer onResetData={handleResetData} />
    </div>
  )
}
