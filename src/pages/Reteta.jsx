import '../styles/Reteta.css'
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'


function Reteta() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [reteta, setReteta] = useState(null)
  const [ingrediente, setIngrediente] = useState([])
  const [loading, setLoading] = useState(true)
  const [linkCopiat, setLinkCopiat] = useState(false)

  useEffect(() => {
    fetchReteta()
    fetchIngrediente()
  }, [id])

  async function fetchReteta() {
    const { data } = await supabase
      .from('retete')
      .select('*')
      .eq('id', id)
      .single()
    if (data) setReteta(data)
    setLoading(false)
  }

  async function fetchIngrediente() {
    const { data } = await supabase
      .from('retete_ingrediente')
      .select('cantitate, ingrediente(nume)')
      .eq('reteta_id', id)
    if (data) setIngrediente(data)
  }

  function parseazaPasi(modPreparare) {
    return modPreparare
      .split(/\d+\./)
      .map(s => s.trim())
      .filter(s => s.length > 0)
  }

  function shareWhatsApp() {
    const url = window.location.href
    const text = `Reteta: ${reteta.nume} — gasita pe Ingredio!`
    window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`, '_blank')
  }

  function shareFacebook() {
    const url = window.location.href
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank')
  }

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href)
    setLinkCopiat(true)
    setTimeout(() => setLinkCopiat(false), 2500)
  }

  function shareInstagram() {
    navigator.clipboard.writeText(window.location.href)
    setLinkCopiat(true)
    setTimeout(() => setLinkCopiat(false), 2500)
  }

  if (loading) return <div className="reteta-loading">Se incarca...</div>
  if (!reteta) return <div className="reteta-loading">Reteta nu a fost gasita.</div>

  const pasi = parseazaPasi(reteta.mod_preparare)

  return (
    <div className="reteta-page">
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Inapoi la retete
      </button>

      <article className="reteta-article">

        <div className="reteta-hero">
          <div className="reteta-taguri">
            <span className="tag masa">{reteta.masa_zilei}</span>
            <span className="tag varsta">👶 {reteta.varsta_minima_luni}+ luni</span>
            <span className="tag timp">⏱ {reteta.timp_preparare_minute} min</span>
          </div>
          <h1>{reteta.nume}</h1>
          <p className="reteta-descriere">{reteta.descriere}</p>
        </div>

        <div className="reteta-body">

          <div className="reteta-ingrediente-box">
            <h2>Ingrediente</h2>
            <ul className="ingrediente-lista">
              {ingrediente.map((item, i) => (
                <li key={i}>
                  <span className="ing-dot">•</span>
                  <span className="ing-name">{item.ingrediente.nume}</span>
                  {item.cantitate && (
                    <span className="ing-cantitate">{item.cantitate}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="reteta-preparare-box">
            <h2>Mod de preparare</h2>
            <ol className="pasi-lista">
              {pasi.map((pas, i) => (
                <li key={i}>
                  <span className="pas-nr">{i + 1}</span>
                  <span className="pas-text">{pas}</span>
                </li>
              ))}
            </ol>
          </div>

        </div>

        <div className="reteta-footer">
          <div className="share-section">
            <span className="share-label">Distribuie reteta:</span>
            <div className="share-btns">

              <button className="share-btn whatsapp" onClick={shareWhatsApp}>
                <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                  <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.554 4.118 1.522 5.855L.057 23.882l6.19-1.624A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.894a9.877 9.877 0 01-5.031-1.378l-.361-.214-3.732.979 1.001-3.648-.235-.374A9.865 9.865 0 012.106 12C2.106 6.58 6.58 2.106 12 2.106S21.894 6.58 21.894 12 17.42 21.894 12 21.894z"/>
                </svg>
                WhatsApp
              </button>

              <button className="share-btn facebook" onClick={shareFacebook}>
                <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                Facebook
              </button>

              <button className="share-btn link" onClick={copyLink}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                  <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/>
                  <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/>
                </svg>
                {linkCopiat ? 'Copiat!' : 'Copiaza link'}
              </button>

            </div>
            {linkCopiat && (
              <p className="share-instagram-hint">
                Link copiat! Lipeste-l in Instagram.
              </p>
            )}
          </div>

          <a href={reteta.sursa} target="_blank" rel="noreferrer" className="sursa-btn">
            Vezi reteta originala →
          </a>
        </div>

      </article>
    </div>
  )
}

export default Reteta