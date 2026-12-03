import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { RouterProvider } from '@tanstack/react-router'
import { router } from '../router/router'
import { store } from '../store'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* The store wraps the router: every page and the route guards can read it. */}
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  </StrictMode>,
)
