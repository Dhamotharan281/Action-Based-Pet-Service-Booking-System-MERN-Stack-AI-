import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import GestureCamera from '../components/GestureCamera';

const STEPS = [
  { id: 'type', label: 'Pet Type', instruction: 'Show ✌️ (2 fingers) for CAT or 🤟 (3 fingers) for DOG', gestures: ['CAT', 'DOG'] },
  { id: 'age', label: 'Pet Age', instruction: 'Show finger count for age (1-5 years), or type manually below', gestures: ['BOOK', 'CAT', 'DOG', 'TOMORROW'] },
  { id: 'priority', label: 'Health Priority', instruction: 'Show ✊ Fist for EMERGENCY, or 🖐️ Open Palm for NORMAL', gestures: ['TOMORROW', 'EMERGENCY'] },
];

const AddPet = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [petData, setPetData] = useState({ name: '', age: 1, type: '', breed: '', notes: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [inputMode, setInputMode] = useState('manual'); // 'gesture' or 'manual'

  const handleGestureDetected = (gesture, confidence, fingers) => {
    const currentStep = STEPS[step];

    if (currentStep.id === 'type') {
      if (gesture === 'CAT') {
        setPetData(p => ({ ...p, type: 'CAT' }));
        setSuccess('✅ Detected: CAT');
        setTimeout(() => { setSuccess(''); setStep(1); }, 1500);
      } else if (gesture === 'DOG') {
        setPetData(p => ({ ...p, type: 'DOG' }));
        setSuccess('✅ Detected: DOG');
        setTimeout(() => { setSuccess(''); setStep(1); }, 1500);
      }
    } else if (currentStep.id === 'age') {
      if (fingers >= 1 && fingers <= 10) {
        setPetData(p => ({ ...p, age: fingers }));
        setSuccess(`✅ Age set to: ${fingers}`);
        setTimeout(() => { setSuccess(''); setStep(2); }, 1500);
      }
    } else if (currentStep.id === 'priority') {
      const priority = gesture === 'EMERGENCY' ? 'EMERGENCY' : 'NORMAL';
      setPetData(p => ({ ...p, notes: priority === 'EMERGENCY' ? 'EMERGENCY case' : '' }));
      setSuccess(`✅ Priority: ${priority}`);
      setTimeout(() => { setSuccess(''); submitPet(); }, 1500);
    }
  };

  const submitPet = async () => {
    setLoading(true);
    setError('');
    try {
      await axios.post('/api/pets', {
        name: petData.name || 'My Pet',
        age: petData.age,
        type: petData.type || 'OTHER',
        breed: petData.breed || 'Unknown',
        notes: petData.notes,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add pet');
    } finally {
      setLoading(false);
    }
  };

  const currentStep = STEPS[step];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">🐾 Add New Pet</h1>
        <p className="text-gray-500 mt-1">Use hand gestures or type to add your pet</p>
      </div>

      {/* Progress */}
      <div className="flex gap-2 mb-8">
        {['Pet Details', 'Type & Age', 'Priority'].map((label, i) => (
          <div key={i} className={`flex-1 h-2 rounded-full ${i <= step ? 'bg-green-500' : 'bg-gray-200'}`}></div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Manual input - always visible */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">📝 Pet Information</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pet Name *</label>
              <input type="text" className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-green-400 outline-none"
                placeholder="e.g. Buddy, Luna..." value={petData.name}
                onChange={e => setPetData({ ...petData, name: e.target.value })} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pet Type</label>
              <div className="flex gap-3">
                {['CAT', 'DOG', 'OTHER'].map(type => (
                  <button key={type} onClick={() => setPetData({ ...petData, type })}
                    className={`flex-1 py-2 rounded-xl border-2 font-medium text-sm transition-all ${
                      petData.type === type ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-600 hover:border-green-300'
                    }`}>
                    {type === 'CAT' ? '🐱 Cat' : type === 'DOG' ? '🐶 Dog' : '🐾 Other'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age (years)</label>
              <input type="number" min="0" max="25" className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-green-400 outline-none"
                value={petData.age} onChange={e => setPetData({ ...petData, age: parseInt(e.target.value) || 1 })} />
              {petData.age > 20 && <p className="text-yellow-600 text-xs mt-1">⚠️ Unusually high age, please verify</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Breed (optional)</label>
              <input type="text" className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-green-400 outline-none"
                placeholder="e.g. Labrador, Persian..." value={petData.breed}
                onChange={e => setPetData({ ...petData, breed: e.target.value })} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
              <textarea rows={2} className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-green-400 outline-none resize-none"
                placeholder="Any health notes..." value={petData.notes}
                onChange={e => setPetData({ ...petData, notes: e.target.value })} />
            </div>

            {error && <div className="bg-red-50 text-red-600 rounded-xl p-3 text-sm">{error}</div>}
            {success && <div className="bg-green-50 text-green-700 rounded-xl p-3 text-sm">{success}</div>}

            <button onClick={submitPet} disabled={loading || !petData.name || !petData.type}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-semibold transition-colors disabled:opacity-50">
              {loading ? 'Adding Pet...' : '🐾 Add Pet'}
            </button>
          </div>
        </div>

        {/* Gesture input */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-gray-800">🤚 Gesture Input</h2>
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">AI Powered</span>
          </div>

          <div className="bg-blue-50 rounded-xl p-3 mb-4">
            <p className="text-sm font-medium text-blue-700">Step {step + 1}: {currentStep.label}</p>
            <p className="text-sm text-blue-600 mt-1">{currentStep.instruction}</p>
          </div>

          <GestureCamera
            onGestureDetected={handleGestureDetected}
            activeGestures={currentStep.gestures}
            mode="pet"
          />
        </div>
      </div>
    </div>
  );
};

export default AddPet;
