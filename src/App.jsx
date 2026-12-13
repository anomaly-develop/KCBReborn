import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Prediksi from './pages/Prediksi'
import Banding from './pages/Banding'
import Tentang from './pages/Tentang'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Prediksi />} />
        <Route path="/banding" element={<Banding />} />
        <Route path="/tentang" element={<Tentang />} />
        <Route path="*" element={<Prediksi />} />
      </Routes>
    </Layout>
  )
}
