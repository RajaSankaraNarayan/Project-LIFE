import { useRef, useState, useCallback } from 'react'

export default function CameraCapture({ onCapture, onCancel }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const [state, setState] = useState('idle') // 'idle' | 'streaming' | 'captured' | 'error'
  const [capturedImage, setCapturedImage] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  const startCamera = useCallback(async () => {
    try {
      setState('streaming')
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play()
      }
    } catch (err) {
      setState('error')
      if (err.name === 'NotAllowedError') {
        setErrorMsg('Camera permission denied. Please allow camera access in your browser.')
      } else if (err.name === 'NotFoundError') {
        setErrorMsg('No camera found. Using simulation mode.')
      } else {
        setErrorMsg(`Camera error: ${err.message}`)
      }
    }
  }, [])

  const capturePhoto = useCallback(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    canvas.getContext('2d').drawImage(video, 0, 0)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8)
    setCapturedImage(dataUrl)
    setState('captured')
    // Stop camera stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
    }
  }, [])

  const retake = useCallback(() => {
    setCapturedImage(null)
    setState('idle')
  }, [])

  const confirmCapture = () => {
    if (capturedImage) {
      const base64 = capturedImage.split(',')[1]
      onCapture(base64)
    }
  }

  // Cleanup on unmount
  const stopStream = () => {
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop())
  }

  return (
    <div className="space-y-4">
      <canvas ref={canvasRef} className="hidden" />

      {/* IDLE */}
      {state === 'idle' && (
        <div
          className="rounded-2xl border-2 border-dashed border-accent/30 bg-accent/5 flex flex-col items-center justify-center py-12 cursor-pointer hover:bg-accent/8 transition-colors"
          onClick={startCamera}
        >
          <div className="text-5xl mb-3">📷</div>
          <div className="font-semibold text-white mb-1">Click to open camera</div>
          <div className="text-xs text-white/40">Show gym equipment + raise your fist ✊</div>
        </div>
      )}

      {/* STREAMING */}
      {state === 'streaming' && (
        <div className="relative rounded-2xl overflow-hidden bg-black" style={{ aspectRatio: '4/3' }}>
          <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
          {/* Corner brackets overlay */}
          <div className="absolute inset-0 pointer-events-none" style={{
            background: 'linear-gradient(to right, rgba(0,229,204,0.3) 2px, transparent 2px) 0 0, linear-gradient(to right, rgba(0,229,204,0.3) 2px, transparent 2px) 0 100%, linear-gradient(to left, rgba(0,229,204,0.3) 2px, transparent 2px) 100% 0, linear-gradient(to left, rgba(0,229,204,0.3) 2px, transparent 2px) 100% 100%, linear-gradient(to bottom, rgba(0,229,204,0.3) 2px, transparent 2px) 0 0, linear-gradient(to bottom, rgba(0,229,204,0.3) 2px, transparent 2px) 100% 0, linear-gradient(to top, rgba(0,229,204,0.3) 2px, transparent 2px) 0 100%, linear-gradient(to top, rgba(0,229,204,0.3) 2px, transparent 2px) 100% 100%',
            backgroundRepeat: 'no-repeat',
            backgroundSize: '20px 20px'
          }} />
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3">
            <button className="btn-primary" onClick={capturePhoto}>📸 Capture</button>
            <button className="btn-outline" onClick={() => { stopStream(); setState('idle') }}>Cancel</button>
          </div>
        </div>
      )}

      {/* CAPTURED */}
      {state === 'captured' && capturedImage && (
        <div className="space-y-3">
          <div className="relative rounded-2xl overflow-hidden" style={{ aspectRatio: '4/3' }}>
            <img src={capturedImage} alt="captured" className="w-full h-full object-cover" />
            <div className="absolute top-3 right-3 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
              ✓ Photo Ready
            </div>
          </div>
          <div className="flex gap-3">
            <button className="btn-primary flex-1 justify-center" onClick={confirmCapture}>🤖 Analyze with AI</button>
            <button className="btn-outline" onClick={retake}>Retake</button>
          </div>
        </div>
      )}

      {/* ERROR */}
      {state === 'error' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-red-500/10 border border-red-500/25 p-4 text-red-400 text-sm">{errorMsg}</div>
          <div
            className="rounded-2xl border-2 border-dashed border-yellow-500/30 bg-yellow-500/5 flex flex-col items-center justify-center py-12 cursor-pointer hover:bg-yellow-500/8 transition-colors"
            onClick={() => {
              // Simulate capture for demo
              setState('captured')
              setCapturedImage('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQwIiBoZWlnaHQ9IjQ4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMWExYTJlIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iODAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj7wn4+7PC90ZXh0Pjwvc3ZnPg==')
            }}
          >
            <div className="text-5xl mb-3">🏋️</div>
            <div className="font-semibold text-white mb-1">Simulation Mode</div>
            <div className="text-xs text-white/40">Click to simulate gym photo capture</div>
          </div>
        </div>
      )}
    </div>
  )
}
