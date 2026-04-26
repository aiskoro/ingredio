import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import './App.css'

const VARSTE = [
  { label: 'Toate varstele', value: null },
  { label: '6 luni+', value: 6 },
  { label: '7 luni+', value: 7 },
  { label: '8 luni+', value: 8 },
  { label: '9 luni+', value: 9 },
  { label: '10 luni+', value: 10 },
  { label: '12 luni+', value: 12 },
]

function App() {
  const [ingrediente, setIngrediente] = useState([])
  const [ingredienteFiltrate, setIngredienteFiltrate] = useState([])
  const [selectate, setSelectate] = useState([])
  const [retete, setRetete] = useState([])
  const [toleranta, setTolerantata] = useState(0)
  const [varstaSelectata, setVarstaSelectata] = useState(null)
  const [cautareIngredient, setCautareIngredient] = useState('')
  const [cautat, setCautat] = useState(false)
  const [loading, setLoading] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    fetchIngrediente()
    setTimeout(() => setVisible(true), 100)
  }, [])

  useEffect(() => {
    if (cautareIngredient.trim() === '') {
      setIngredienteFiltrate(ingrediente)
    } else {
      setIngredienteFiltrate(
        ingrediente.filter(i =>
          i.nume.toLowerCase().includes(cautareIngredient.toLowerCase())
        )
      )
    }
  }, [cautareIngredient, ingrediente])

  async function fetchIngrediente() {
    const { data } = await supabase
      .from('ingrediente')
      .select('*')
      .eq('este_de_baza', false)
      .order('nume')
    if (data) {
      setIngrediente(data)
      setIngredienteFiltrate(data)
    }
  }

  function toggleIngredient(id) {
    setSelectate(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  async function cautaRetete() {
    if (selectate.length === 0) return
    setLoading(true)
    setCautat(false)

    const { data: legaturi } = await supabase
      .from('retete_ingrediente')
      .select('reteta_id, ingredient_id')

    let query = supabase.from('retete').select('*')
    if (varstaSelectata !== null) {
      query = query.lte('varsta_minima_luni', varstaSelectata)
    }
    const { data: toateRetetele } = await query

    const rezultate = toateRetetele
      .map(reteta => {
        const ingredienteReteta = legaturi
          .filter(ri => ri.reteta_id === reteta.id)
          .map(ri => ri.ingredient_id)
        const lipsesc = ingredienteReteta.filter(id => !selectate.includes(id))
        return { ...reteta, lipsesc: lipsesc.length, totalIngrediente: ingredienteReteta.length }
      })
      .filter(r => r.lipsesc <= toleranta)
      .sort((a, b) => a.lipsesc - b.lipsesc)

    setRetete(rezultate)
    setLoading(false)
    setTimeout(() => setCautat(true), 100)
  }

  function resetAll() {
    setSelectate([])
    setRetete([])
    setCautat(false)
    setTolerantata(0)
    setVarstaSelectata(null)
    setCautareIngredient('')
  }

  return (
    <div className={`app ${visible ? 'fade-in' : ''}`}>

      <header className="hero">
        <div className="hero-content">
          <img src="/logo.png" alt="Ingredio" className="hero-logo" />
          <div className="hero-text">
            <h1>INGRE<span>DIO</span></h1>
            <p>De la ingrediente la farfurie</p>
          </div>
        </div>
        <div className="hero-wave">
          <svg viewBox="0 0 1200 80" preserveAspectRatio="none">
            <path d="M0,40 C300,80 900,0 1200,40 L1200,80 L0,80 Z" fill="#f0f4f8"/>
          </svg>
        </div>
      </header>

      <main>

        <section className="card-section">
          <div className="section-label">
            <span className="label-icon">👶</span>
            <span>Varsta bebelusului</span>
          </div>
          <div className="varste-btns">
            {VARSTE.map(v => (
              <button
                key={v.value}
                className={`varsta-btn ${varstaSelectata === v.value ? 'activ' : ''}`}
                onClick={() => setVarstaSelectata(v.value)}
              >
                {v.label}
              </button>
            ))}
          </div>
        </section>

        <section className="card-section">
          <div className="section-label">
            <span className="label-icon">🛒</span>
            <span>Ce ai in frigider?</span>
            {selectate.length > 0 && (
              <span className="selectate-count">{selectate.length} selectate</span>
            )}
          </div>
          <div className="search-box-wrapper">
            <input
              type="text"
              className="search-box"
              placeholder="Cauta un ingredient..."
              value={cautareIngredient}
              onChange={e => setCautareIngredient(e.target.value)}
            />
            {cautareIngredient && (
              <button className="search-clear" onClick={() => setCautareIngredient('')}>✕</button>
            )}
          </div>
          <div className="ingrediente-grid">
            {ingredienteFiltrate.length === 0 ? (
              <p className="no-ingredient">Niciun ingredient gasit.</p>
            ) : (
              ingredienteFiltrate.map((ing, i) => (
                <button
                  key={ing.id}
                  className={`ingredient-btn ${selectate.includes(ing.id) ? 'selectat' : ''}`}
                  onClick={() => toggleIngredient(ing.id)}
                  style={{ animationDelay: `${i * 20}ms` }}
                >
                  {ing.nume}
                </button>
              ))
            )}
          </div>
        </section>

        <section className="card-section">
          <div className="section-label">
            <span className="label-icon">🎯</span>
            <span>Tip potrivire</span>
          </div>
          <div className="toleranta-btns">
            {[
              { val: 0, label: 'Potrivire exacta', desc: 'Am toate ingredientele' },
              { val: 1, label: 'Fara 1 ingredient', desc: 'Imi lipseste un ingredient' },
              { val: 2, label: 'Fara 2 ingrediente', desc: 'Imi lipsesc doua' },
              { val: 3, label: 'Fara 3 ingrediente', desc: 'Imi lipsesc trei' },
            ].map(opt => (
              <button
                key={opt.val}
                className={`toleranta-btn ${toleranta === opt.val ? 'activ' : ''}`}
                onClick={() => setTolerantata(opt.val)}
              >
                <span className="tol-label">{opt.label}</span>
                <span className="tol-desc">{opt.desc}</span>
              </button>
            ))}
          </div>
        </section>

        <div className="actions-row">
          {(selectate.length > 0 || varstaSelectata !== null) && (
            <button className="reset-btn" onClick={resetAll}>
              Reseteaza
            </button>
          )}
          <button
            className={`cauta-btn ${selectate.length > 0 ? 'activ' : ''}`}
            onClick={cautaRetete}
            disabled={selectate.length === 0 || loading}
          >
            {loading ? <span>Se cauta...</span> : <>🔍 Cauta retete</>}
          </button>
        </div>

        {cautat && (
          <section className="rezultate-section slide-up">
            <div className="rezultate-header">
              <h2>{retete.length === 0 ? 'Nicio reteta gasita' : `${retete.length} retete gasite`}</h2>
              {retete.length === 0 && (
                <p className="no-results">Incearca sa maresti toleranta sau selecteaza mai multe ingrediente.</p>
              )}
            </div>
            <div className="retete-grid">
              {retete.map((reteta, i) => (
                <div
                  key={reteta.id}
                  className="reteta-card"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="card-top">
                    <span className="masa-tag">{reteta.masa_zilei}</span>
                    <span className="varsta-tag">👶 {reteta.varsta_minima_luni}+ luni</span>
                    {reteta.lipsesc === 0 && <span className="perfect-tag">✓ Complet</span>}
                    {reteta.lipsesc > 0 && (
                      <span className="lipsesc-tag">-{reteta.lipsesc} ingredient{reteta.lipsesc > 1 ? 'e' : ''}</span>
                    )}
                  </div>
                  <h3>{reteta.nume}</h3>
                  <p className="descriere">{reteta.descriere}</p>
                  <div className="reteta-meta">
                    <span>⏱ {reteta.timp_preparare_minute} min</span>
                  </div>
                  <details>
                    <summary>Mod de preparare</summary>
                    <p className="preparare">{reteta.mod_preparare}</p>
                  </details>
                  <a href={reteta.sursa} target="_blank" rel="noreferrer" className="sursa-link">
                    Vezi sursa originala →
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default App