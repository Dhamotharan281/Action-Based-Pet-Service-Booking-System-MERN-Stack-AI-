import React, { useRef, useState, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import axios from 'axios';

const AI_API = process.env.REACT_APP_AI_URL || 'http://localhost:5001';

const GESTURE_INFO = {
  BOOK: { emoji: '☝️', color: 'bg-blue-100 text-blue-800', label: '1 Finger = BOOK' },
  CAT: { emoji: '✌️', color: 'bg-purple-100 text-purple-800', label: '2 Fingers = CAT' },
  DOG: { emoji: '🤟', color: 'bg-orange-100 text-orange-800', label: '3 Fingers = DOG' },
  TOMORROW: { emoji: '🖐️', color: 'bg-green-100 text-green-800', label: 'Open Palm = TOMORROW' },
  EMERGENCY: { emoji: '✊', color: 'bg-red-100 text-red-800', label: 'Fist = EMERGENCY' },
  NO_HAND: { emoji: '👁️', color: 'bg-gray-100 text-gray-600', label: 'No hand detected' },
};

export default function GestureCamera({ onGestureDetected, mode = 'gesture', label = 'Show your gesture' }) {
  const webcamRef = useRef(null);
  const [gesture, setGesture] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [letter, setLetter] = useState('');
  const [petName, setPetName] = useState('');
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(null);
  const intervalRef = useRef(null);

  const captureAndPredict = useCallback(async () => {
    if (!webcamRef.current) return;
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;

    try {
      if (mode === 'letter') {
        const res = await axios.post(`${AI_API}/predict-letter`, { image: imageSrc });
        if (res.data.letter) {
          setLetter(res.data.letter);
          setPetName(prev => prev + res.data.letter);
          onGestureDetected && onGestureDetected({ type: 'letter', letter: res.data.letter });
        }
      } else {
        const res = await axios.post(`${AI_API}/predict-gesture`, { image: imageSrc });
        const detected = res.data.gesture;
        setGesture(detected);
        if (detected && detected !== 'NO_HAND' && detected !== 'ERROR') {
          onGestureDetected && onGestureDetected({ type: 'gesture', gesture: detected });
        }
      }
      setError('');
    } catch (err) {
      setError('AI Service not connected. Make sure Python Flask is running on port 5001.');
    }
  }, [mode, onGestureDetected]);

  const startCapturing = () => {
    setIsCapturing(true);
    setGesture(null);
    setPetName('');
    // Capture every 1.5 seconds (laptop-safe)
    intervalRef.current = setInterval(() => {
      captureAndPredict();
    }, 1500);
  };

  const stopCapturing = () => {
    setIsCapturing(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const gestureInfo = gesture ? (GESTURE_INFO[gesture] || { emoji: '🤔', color: 'bg-gray-100 text-gray-700', label: gesture }) : null;

  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-teal-500 p-4 text-white">
        <h3 className="font-semibold text-lg">🎥 Gesture Camera</h3>
        <p className="text-sm text-green-100">{label}</p>
      </div>

      {/* Webcam */}
      <div className="relative bg-gray-900">
        <Webcam
          ref={webcamRef}
          screenshotFormat="image/jpeg"
          className="w-full"
          style={{ maxHeight: '280px', objectFit: 'cover' }}
          mirrored={true}
        />
        {isCapturing && (
          <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
            <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
            LIVE
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="p-4">
        <div className="flex gap-2 mb-4">
          <button onClick={startCapturing} disabled={isCapturing}
            className="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white py-2.5 rounded-xl font-medium transition text-sm">
            {isCapturing ? '🟢 Capturing...' : '▶️ Start Detection'}
          </button>
          <button onClick={stopCapturing} disabled={!isCapturing}
            className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-gray-300 text-white py-2.5 rounded-xl font-medium transition text-sm">
            ⏹️ Stop
          </button>
        </div>

        {/* Current Gesture Display */}
        {gestureInfo && (
          <div className={`p-3 rounded-xl ${gestureInfo.color} text-center mb-3`}>
            <div className="text-3xl mb-1">{gestureInfo.emoji}</div>
            <div className="font-bold text-lg">{gesture}</div>
            <div className="text-xs">{gestureInfo.label}</div>
          </div>
        )}

        {/* Pet name builder for letter mode */}
        {mode === 'letter' && petName && (
          <div className="bg-indigo-50 p-3 rounded-xl text-center">
            <p className="text-xs text-indigo-500 mb-1">Building pet name:</p>
            <p className="text-2xl font-bold text-indigo-700 tracking-widest">{petName}</p>
            <button onClick={() => setPetName(prev => prev.slice(0, -1))}
              className="mt-2 text-xs text-red-500 hover:underline">⌫ Remove last letter</button>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-2 rounded-lg mt-2">
            ⚠️ {error}
          </div>
        )}

        {/* Gesture Guide */}
        <div className="mt-4 grid grid-cols-5 gap-1">
          {Object.entries(GESTURE_INFO).filter(([k]) => k !== 'NO_HAND').map(([key, val]) => (
            <div key={key} className="text-center p-1 bg-gray-50 rounded-lg">
              <div className="text-lg">{val.emoji}</div>
              <div className="text-xs text-gray-500 leading-tight">{key}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
