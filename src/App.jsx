import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Chat from './pages/Chat.jsx'
import More from './pages/More.jsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/chat" element={<Chat onClose={() => window.history.back()} />} />
      <Route path="/more" element={<More />} />
    </Routes>
  )
}

export default App
