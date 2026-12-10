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
