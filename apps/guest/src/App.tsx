import { Navigate, Route, Routes } from 'react-router-dom'
import { MenuPage } from './pages/MenuPage'

export function App() {
  return (
    <Routes>
      <Route path="/m/:slug" element={<MenuPage />} />
      <Route path="*" element={<Navigate to="/m/demo" replace />} />
    </Routes>
  )
}
