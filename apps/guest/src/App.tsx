import { Navigate, Route, Routes } from 'react-router-dom'
import { FeedbackPage } from './pages/FeedbackPage'
import { LoyaltyPage } from './pages/LoyaltyPage'
import { MenuPage } from './pages/MenuPage'
import { PortalPage } from './pages/PortalPage'
import { RequestPage } from './pages/RequestPage'
import { RoomServicePage } from './pages/RoomServicePage'

export function App() {
  return (
    <Routes>
      <Route path="/m/:slug" element={<MenuPage />} />
      <Route path="/m/:slug/portal" element={<PortalPage />} />
      <Route path="/m/:slug/request" element={<RequestPage />} />
      <Route path="/m/:slug/room-service" element={<RoomServicePage />} />
      <Route path="/m/:slug/feedback" element={<FeedbackPage />} />
      <Route path="/m/:slug/sadakat" element={<LoyaltyPage />} />
      <Route path="*" element={<Navigate to="/m/demo" replace />} />
    </Routes>
  )
}
