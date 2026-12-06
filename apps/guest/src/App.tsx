import { Navigate, Route, Routes } from 'react-router-dom'
import { FeedbackPage } from './pages/FeedbackPage'
import { MenuPage } from './pages/MenuPage'

export function App() {
  return (
    <Routes>
      <Route path="/m/:slug" element={<MenuPage />} />
      <Route path="/m/:slug/feedback" element={<FeedbackPage />} />
      <Route path="*" element={<Navigate to="/m/demo" replace />} />
    </Routes>
  )
}
