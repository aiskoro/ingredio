import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from './supabase'
import './styles/App.css'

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
  const navigate = useNavigate()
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
    .filter(r => r.lipsesc <= 3)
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
            <p>De la ingrediente la farfurie.</p>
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

    {retete.length === 0 ? (
      <div className="no-results-box">
        <p className="no-results-icon">🔍</p>
        <p className="no-results-title">Nicio reteta gasita</p>
        <p className="no-results-desc">Incearca sa selectezi mai multe ingrediente sau schimba varsta.</p>
      </div>
    ) : (
      <>
        {[0, 1, 2, 3].map(nivel => {
          const grupRetete = retete.filter(r => r.lipsesc === nivel)
          if (grupRetete.length === 0) return null

          const titluGrup = nivel === 0
            ? '✓ Potrivire perfecta'
            : nivel === 1
            ? 'Iti mai lipseste 1 ingredient'
            : `Iti mai lipsesc ${nivel} ingrediente`

          const culoareGrup = nivel === 0 ? 'perfect' : nivel === 1 ? 'aproape' : 'partial'

          return (
            <div key={nivel} className={`grup-retete grup-${culoareGrup}`}>
              <div className="grup-header">
                <span className="grup-titlu">{titluGrup}</span>
                <span className="grup-count">{grupRetete.length} retete</span>
              </div>
              <div className="retete-grid">
                {grupRetete.map((reteta, i) => (
                  <div
                    key={reteta.id}
                    className="reteta-card"
                    onClick={() => navigate(`/reteta/${reteta.id}`)}
                    style={{ animationDelay: `${i * 80}ms`, cursor: 'pointer' }}
                  >
                    <div className="card-top">
                      <span className="masa-tag">{reteta.masa_zilei}</span>
                      <span className="varsta-tag">👶 {reteta.varsta_minima_luni}+ luni</span>
                    </div>
                    <h3>{reteta.nume}</h3>
                    <p className="descriere">{reteta.descriere}</p>
                    <div className="reteta-meta">
                      <span>⏱ {reteta.timp_preparare_minute} min</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </>
    )}
  </section>
)}
      </main>
    </div>
  )
}

export default App