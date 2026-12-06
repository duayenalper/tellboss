import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Ozellikler } from './pages/Ozellikler'
import { Fiyatlandirma } from './pages/Fiyatlandirma'
import { Demo } from './pages/Demo'
import { Hakkimizda } from './pages/Hakkimizda'
import { Iletisim } from './pages/Iletisim'
import { Guncellemeler } from './pages/Guncellemeler'
import { Blog } from './pages/Blog'
import { BlogPost } from './pages/blog/BlogPost'
import { Auth } from './pages/Auth'
import { MenuAraci } from './pages/MenuAraci'
import { Karsilastirma } from './pages/Karsilastirma'
import { SolutionPage } from './pages/cozumler/SolutionPage'
import { LegalPage } from './pages/yasal/LegalPage'
import { NotFound } from './pages/NotFound'
import './App.css'

const routerBasename = import.meta.env.BASE_URL.replace(/\/$/, '') || undefined

export default function App() {
  return (
    <BrowserRouter basename={routerBasename}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="ozellikler" element={<Ozellikler />} />
          <Route path="fiyatlandirma" element={<Fiyatlandirma />} />
          <Route path="menu-araci" element={<MenuAraci />} />
          <Route path="demo" element={<Demo />} />
          <Route path="hakkimizda" element={<Hakkimizda />} />
          <Route path="iletisim" element={<Iletisim />} />
          <Route path="guncellemeler" element={<Guncellemeler />} />
          <Route path="blog" element={<Blog />} />
          <Route path="blog/:slug" element={<BlogPost />} />
          <Route path="giris" element={<Auth mode="giris" />} />
          <Route path="kayit" element={<Auth mode="kayit" />} />
          <Route path="karsilastirma/manuel" element={<Karsilastirma />} />
          <Route path="cozumler/:slug" element={<SolutionPage />} />
          <Route path="yasal/:slug" element={<LegalPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
