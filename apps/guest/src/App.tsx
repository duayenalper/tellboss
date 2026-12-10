import { GuestBrandingLayout } from './components/GuestBranding'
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
      <Route path="/m/:slug" element={<GuestBrandingLayout />}>
        <Route index element={<MenuPage />} />
        <Route path="portal" element={<PortalPage />} />
        <Route path="request" element={<RequestPage />} />
        <Route path="room-service" element={<RoomServicePage />} />
        <Route path="feedback" element={<FeedbackPage />} />
        <Route path="sadakat" element={<LoyaltyPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/m/demo" replace />} />
    </Routes>
  )
}
