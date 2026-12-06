import { createRoot } from 'react-dom/client'
import SbarRoutes from './app/SbarRoutes'
import ErrorBoundary from './app/layout/ErrorBoundary'
import './app/styles/global.css'
import { registerSW } from 'virtual:pwa-register'

registerSW({
  immediate: true
});

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <SbarRoutes />
  </ErrorBoundary>
)
