import "@/lib/logger";
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource-variable/inter'
import '@fontsource/noto-sans-mono/400.css'
import '@fontsource/noto-sans-devanagari/400.css'
import '@fontsource/noto-sans-gurmukhi/400.css'
import '@fontsource/noto-sans-arabic/400.css'
import '@fontsource/noto-sans-gujarati/400.css'
import '@fontsource/noto-sans-tamil/400.css'
import '@fontsource/noto-sans-kannada/400.css'
import '@fontsource/noto-sans-malayalam/400.css'
import '@fontsource/noto-sans-bengali/400.css'
import '@fontsource/noto-sans-telugu/400.css'
import '@fontsource/noto-sans-oriya/400.css'
import './index.css'
import { TRPCProvider } from "@/providers/trpc"
import { I18nProvider } from "@/i18n/I18nProvider"
import { CookieBanner } from "@/components/CookieBanner"
import App from './App.tsx'

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js"));
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <TRPCProvider>
        <I18nProvider>
          <App />
          <CookieBanner />
        </I18nProvider>
      </TRPCProvider>
    </BrowserRouter>
  </StrictMode>,
)
