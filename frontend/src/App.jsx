import './App.css'
import Header from './components/header/header'
import LandingPage from './components/landingPage/landingPage'
import Footer from './components/footer/footer'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useState } from 'react'

const App = () => {

  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header onSearch={setSearchQuery} />
      <LandingPage searchQuery={searchQuery} />
      <ToastContainer />
      <Footer />
    </div>
  )
}

export default App
