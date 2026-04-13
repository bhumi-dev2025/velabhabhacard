import { useRef, useState, useEffect } from 'react'
import './App.css'

export default function App() {
  const canvasRef = useRef(null)
  const templateRef = useRef(null)
  const [name, setName] = useState('')
  const [photo, setPhoto] = useState(null)
  const [photoFileName, setPhotoFileName] = useState('')
  const [generated, setGenerated] = useState(false)
  const [loading, setLoading] = useState(false)

  // App load થાય ત્યારે જ template preload — fast card generation
  useEffect(() => {
    const img = new Image()
    img.src = '/templates.jpeg'
    img.onload = () => { templateRef.current = img }
  }, [])

  const handlePhoto = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setPhotoFileName(file.name)
    const reader = new FileReader()
    reader.onload = (ev) => {
      const img = new Image()
      img.onload = () => setPhoto(img)
      img.src = ev.target.result
    }
    reader.readAsDataURL(file)
  }

  const generateCard = () => {
    if (!templateRef.current) return
    setLoading(true)
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const template = templateRef.current
    const W = template.width
    const H = template.height
    canvas.width = W
    canvas.height = H

    ctx.clearRect(0, 0, W, H)
    ctx.drawImage(template, 0, 0, W, H)

    if (photo) {
      const px = 1218, py = 393, pw = 272, ph = 311
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(px, py, pw, ph, 40)
      ctx.clip()
      const scale = Math.max(pw / photo.width, ph / photo.height)
      const sw = pw / scale, sh = ph / scale
      const sx = (photo.width - sw) / 2
      const sy = (photo.height - sh) / 2
      ctx.drawImage(photo, sx, sy, sw, sh, px, py, pw, ph)
      ctx.restore()
    }

    if (name) {
      ctx.font = 'bold 30px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillStyle = '#6B1414'
      ctx.fillText(name, 1355, 750)
    }

    setGenerated(true)
    setLoading(false)
  }

  const downloadCard = () => {
    const canvas = canvasRef.current
    const link = document.createElement('a')
    link.download = `${name || 'velabhabha-card'}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <div className="app">
      <div className="topbar">
        <span className="topbar-icon">🙏</span>
        <div className="topbar-center">
          <div className="topbar-title">વેલાભાભા પરિવાર તમારુ હાર્દિક સ્વાગત કરે છે.</div>
          <div className="topbar-sub">૨૧ કુંડી મહાયજ્ઞ</div>
        </div>
        <span className="topbar-icon">🙏</span>
      </div>

      <div className="card">
        <div className="card-label"><span>📷</span> ફોટો અપલોડ કરો</div>
        <div className="divider" />
        <div className="upload-area" onClick={() => document.getElementById('fi').click()}>
          <div className="upload-icon">🖼️</div>
          <div className="upload-text">ફોટો પસંદ કરવા tap/click કરો</div>
          <div className="upload-sub">JPG, PNG — કોઈ પણ size</div>
          {photoFileName && <div className="upload-done">✅ {photoFileName}</div>}
        </div>
        <input id="fi" type="file" accept="image/*" onChange={handlePhoto} style={{ display: 'none' }} />
      </div>

      <div className="card">
        <div className="card-label"><span>✍️</span> નામ લખો</div>
        <div className="divider" />
        <input
          className="name-input"
          type="text"
          placeholder="દા.ત. કેયુર પીપલીયા"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="btn-row">
        <button className="btn-generate" onClick={generateCard} disabled={!photo && !name}>
          {loading ? '⏳ બનાવી રહ્યા છે...' : '✨ Card બનાવો'}
        </button>
        {generated && (
          <button className="btn-download" onClick={downloadCard}>
            ⬇️ Download
          </button>
        )}
      </div>

      <div className="preview-wrap">
        <div className="preview-header">
          <div className="preview-dot" style={{ background: '#f5c87a' }} />
          <div className="preview-dot" style={{ background: '#f5c87a', opacity: 0.5 }} />
          <span className="preview-label">Card Preview</span>
        </div>
        <canvas ref={canvasRef} style={{ display: generated ? 'block' : 'none', width: '100%', height: 'auto' }} />
        {!generated && <div className="empty-msg">ઉપર ફોટો અને નામ નાખ્યા પછી<br />Card બનાવો દબાવો</div>}
      </div>
    </div>
  )
}
