import { Capacitor } from '@capacitor/core'
import { Navigate, Route, Routes } from 'react-router-dom'
import { BoardPage } from './pages/BoardPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { RequestQueuePage } from './pages/RequestQueuePage'
import { BrandingPage } from './pages/BrandingPage'
import { DealPage } from './pages/DealPage'
import { PlanPage } from './pages/PlanPage'
import { FeedbackPage } from './pages/FeedbackPage'
import { SoldOutPage } from './pages/SoldOutPage'

export function App() {
  const nativeMode = import.meta.env.MODE === 'ios-shell' || import.meta.env.MODE === 'ios-staging'
  if (nativeMode || Capacitor.isNativePlatform()) {
    const origin = import.meta.env.MODE === 'ios-staging' ? import.meta.env.VITE_API_BASE : ''
    return <main className="op op--center op-native-shell">
      <section className="op-login">
        <p className="op-brand">TellBoss</p>
        <h1>Operator</h1>
        <p className="op-sub">iOS geliştirme önizlemesi</p>
        <p>{origin ? 'HTTPS staging adresi yapılandırıldı.' : 'Çevrimdışı uygulama iskeleti hazır.'}</p>
        {origin && <p className="op-sub op-native-origin">{origin}</p>}
        <p className="op-sub">Cihazda güvenli oturum bağlantısı doğrulanana kadar giriş kapalıdır.</p>
      </section>
    </main>
  }
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/home" element={<HomePage />} />
      <Route path="/board/:venueId" element={<BoardPage />} />
      <Route path="/requests/:venueId" element={<RequestQueuePage />} />
      <Route path="/feedback/:venueId" element={<FeedbackPage />} />
      <Route path="/sold-out/:venueId" element={<SoldOutPage />} />
      <Route path="/deal/:venueId" element={<DealPage />} />
      <Route path="/branding/:venueId" element={<BrandingPage />} />
      <Route path="/plan/:venueId" element={<PlanPage />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
