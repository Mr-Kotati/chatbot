import { useState } from 'react'
import preventionsData from '../data/preventions.json'
import { IoChevronBackOutline } from 'react-icons/io5'
import { useNavigate } from 'react-router-dom'

export default function More() {
  const [selectedPrev, setSelectedPrev] = useState(null)
  const navigate = useNavigate()

  const handleCardClick = (prevention) => {
    setSelectedPrev(selectedPrev?.id === prevention.id ? null : prevention)
  }

  return (
    <div className="min-h-screen bg-amber-50 p-6">
      <div className="max-w-6xl mx-auto">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-teal-600 mb-6 hover:text-teal-700"
        >
          <IoChevronBackOutline className="w-5 h-5" />
          Retour
        </button>

        <h1 className="text-3xl font-bold text-gray-800 mb-8">Conseils de Prévention</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {preventionsData.preventions.map((prevention) => (
            <div 
              key={prevention.id}
              onClick={() => handleCardClick(prevention)}
              className={`
                bg-white rounded-xl shadow-lg p-6 cursor-pointer
                transform transition-all duration-300 hover:-translate-y-1
                ${selectedPrev?.id === prevention.id ? 'ring-2 ring-teal-500' : ''}
              `}
            >
              <h2 className="text-xl font-semibold text-gray-800 mb-3">{prevention.title}</h2>
              
              {selectedPrev?.id === prevention.id ? (
                <p className="text-gray-600 leading-relaxed">{prevention.fullDesc}</p>
              ) : (
                <p className="text-gray-500">{prevention.shortDesc}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}