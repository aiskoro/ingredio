import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'
import toast, { Toaster } from 'react-hot-toast'
import '../styles/Admin.css'

const ADMIN_USER = 'alex'
const ADMIN_PASS = 'qqQQ22@@'

function Admin() {
  const navigate = useNavigate()
  const [logat, setLogat] = useState(false)
  const [username, setUsername] = useState('')
  const [parola, setParola] = useState('')
  const [tab, setTab] = useState('retete')

  // Retete
  const [retete, setRetete] = useState([])
  const [ingredienteDB, setIngredienteDB] = useState([])
  const [editReteta, setEditReteta] = useState(null)
  const [showFormReteta, setShowFormReteta] = useState(false)

  // Form reteta
  const [formReteta, setFormReteta] = useState({
    nume: '', descriere: '', mod_preparare: '', varsta_minima_luni: 6,
    sursa: '', timp_preparare_minute: 15, masa_zilei: 'pranz'
  })
  const [ingredienteSelectate, setIngredienteSelectate] = useState([])
  const [ingredientNou, setIngredientNou] = useState({ id: '', cantitate: '' })

  // Ingrediente
  const [numeIngredientNou, setNumeIngredientNou] = useState('')

  useEffect(() => {
    if (logat) {
      fetchRetete()
      fetchIngrediente()
    }
  }, [logat])

  async function fetchRetete() {
    const { data } = await supabase.from('retete').select('*').order('nume')
    if (data) setRetete(data)
  }

  async function fetchIngrediente() {
    const { data } = await supabase.from('ingrediente').select('*').order('nume')
    if (data) setIngredienteDB(data)
  }

  function login() {
    if (username === ADMIN_USER && parola === ADMIN_PASS) {
      setLogat(true)
    } else {
      toast.error('Username sau parola incorecta!')
    }
  }

  function resetFormReteta() {
    setFormReteta({
      nume: '', descriere: '', mod_preparare: '', varsta_minima_luni: 6,
      sursa: '', timp_preparare_minute: 15, masa_zilei: 'pranz'
    })
    setIngredienteSelectate([])
    setEditReteta(null)
    setShowFormReteta(false)
  }

  async function salveazaReteta() {
    if (!formReteta.nume.trim()) { toast.error('Numele retetei este obligatoriu!'); return }
    if (ingredienteSelectate.length === 0) { toast.error('Adauga cel putin un ingredient!'); return }

    let retetaId

    if (editReteta) {
      const { error } = await supabase.from('retete').update(formReteta).eq('id', editReteta)
      if (error) { toast.error('Eroare la salvare!'); return }
      retetaId = editReteta
      await supabase.from('retete_ingrediente').delete().eq('reteta_id', retetaId)
    } else {
      const { data, error } = await supabase.from('retete').insert(formReteta).select().single()
      if (error) { toast.error('Eroare la salvare!'); return }
      retetaId = data.id
    }

    for (const ing of ingredienteSelectate) {
      await supabase.from('retete_ingrediente').insert({
        reteta_id: retetaId,
        ingredient_id: ing.id,
        cantitate: ing.cantitate
      })
    }

    toast.success(editReteta ? 'Reteta actualizata!' : 'Reteta adaugata!')
    resetFormReteta()
    fetchRetete()
  }

  async function incarcaEditReteta(reteta) {
    setFormReteta({
      nume: reteta.nume,
      descriere: reteta.descriere || '',
      mod_preparare: reteta.mod_preparare || '',
      varsta_minima_luni: reteta.varsta_minima_luni,
      sursa: reteta.sursa || '',
      timp_preparare_minute: reteta.timp_preparare_minute,
      masa_zilei: reteta.masa_zilei
    })
    setEditReteta(reteta.id)

    const { data } = await supabase
      .from('retete_ingrediente')
      .select('cantitate, ingredient_id, ingrediente(nume)')
      .eq('reteta_id', reteta.id)

    if (data) {
      setIngredienteSelectate(data.map(d => ({
        id: d.ingredient_id,
        nume: d.ingrediente.nume,
        cantitate: d.cantitate || ''
      })))
    }
    setShowFormReteta(true)
    window.scrollTo(0, 0)
  }

  async function stergeReteta(id) {
    if (!window.confirm('Sigur vrei sa stergi aceasta reteta?')) return
    await supabase.from('retete_ingrediente').delete().eq('reteta_id', id)
    await supabase.from('retete').delete().eq('id', id)
    toast.success('Reteta stearsa!')
    fetchRetete()
  }

  function adaugaIngredientLaReteta() {
    if (!ingredientNou.id) { toast.error('Selecteaza un ingredient!'); return }
    const ing = ingredienteDB.find(i => i.id === ingredientNou.id)
    if (ingredienteSelectate.find(i => i.id === ingredientNou.id)) {
      toast.error('Ingredientul e deja adaugat!')
      return
    }
    setIngredienteSelectate(prev => [...prev, { id: ing.id, nume: ing.nume, cantitate: ingredientNou.cantitate }])
    setIngredientNou({ id: '', cantitate: '' })
  }

  function stergeIngredientDinReteta(id) {
    setIngredienteSelectate(prev => prev.filter(i => i.id !== id))
  }

  async function adaugaIngredientNou() {
    if (!numeIngredientNou.trim()) { toast.error('Numele este obligatoriu!'); return }
    const { error } = await supabase.from('ingrediente').insert({
      nume: numeIngredientNou.toLowerCase().trim(),
      este_de_baza: false
    })
    if (error) { toast.error('Eroare sau ingredient duplicat!'); return }
    toast.success('Ingredient adaugat!')
    setNumeIngredientNou('')
    fetchIngrediente()
  }

  async function stergeIngredient(id) {
    if (!window.confirm('Sigur vrei sa stergi acest ingredient?')) return
    await supabase.from('ingrediente').delete().eq('id', id)
    toast.success('Ingredient sters!')
    fetchIngrediente()
  }

  // LOGIN SCREEN
  if (!logat) return (
    <div className="admin-login">
      <Toaster />
      <div className="login-box">
        <h1>Admin <span>Ingredio</span></h1>
        <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
        <input placeholder="Parola" type="password" value={parola} onChange={e => setParola(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && login()} />
        <button onClick={login}>Intra in Admin</button>
      </div>
    </div>
  )

  return (
    <div className="admin-page">
      <Toaster />

      <div className="admin-header">
        <h1>Admin <span>Ingredio</span></h1>
        <button className="back-admin" onClick={() => navigate('/')}>← Inapoi la site</button>
      </div>

      <div className="admin-tabs">
        <button className={tab === 'retete' ? 'activ' : ''} onClick={() => setTab('retete')}>
          Retete ({retete.length})
        </button>
        <button className={tab === 'ingrediente' ? 'activ' : ''} onClick={() => setTab('ingrediente')}>
          Ingrediente ({ingredienteDB.length})
        </button>
      </div>

      {tab === 'retete' && (
        <div className="admin-section">

          {!showFormReteta ? (
            <button className="btn-primary" onClick={() => setShowFormReteta(true)}>
              + Adauga reteta noua
            </button>
          ) : (
            <div className="form-reteta">
              <h2>{editReteta ? 'Editeaza reteta' : 'Reteta noua'}</h2>

              <div className="form-grid">
                <div className="form-group full">
                  <label>Nume reteta *</label>
                  <input value={formReteta.nume} onChange={e => setFormReteta({...formReteta, nume: e.target.value})} placeholder="ex: Piure de morcov cu pui" />
                </div>

                <div className="form-group">
                  <label>Varsta minima (luni)</label>
                  <select value={formReteta.varsta_minima_luni} onChange={e => setFormReteta({...formReteta, varsta_minima_luni: parseInt(e.target.value)})}>
                    {[6,7,8,9,10,11,12,18,24].map(v => <option key={v} value={v}>{v} luni</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label>Masa zilei</label>
                  <select value={formReteta.masa_zilei} onChange={e => setFormReteta({...formReteta, masa_zilei: e.target.value})}>
                    <option value="mic dejun">Mic dejun</option>
                    <option value="pranz">Pranz</option>
                    <option value="cina">Cina</option>
                    <option value="gustare">Gustare</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Timp preparare (minute)</label>
                  <input type="number" value={formReteta.timp_preparare_minute} onChange={e => setFormReteta({...formReteta, timp_preparare_minute: parseInt(e.target.value)})} />
                </div>

                <div className="form-group">
                  <label>Sursa (URL)</label>
                  <input value={formReteta.sursa} onChange={e => setFormReteta({...formReteta, sursa: e.target.value})} placeholder="https://..." />
                </div>

                <div className="form-group full">
                  <label>Descriere scurta</label>
                  <textarea rows={2} value={formReteta.descriere} onChange={e => setFormReteta({...formReteta, descriere: e.target.value})} placeholder="O descriere scurta a retetei..." />
                </div>

                <div className="form-group full">
                  <label>Mod de preparare</label>
                  <textarea rows={6} value={formReteta.mod_preparare} onChange={e => setFormReteta({...formReteta, mod_preparare: e.target.value})} placeholder="1. Pasul 1&#10;2. Pasul 2&#10;3. Pasul 3" />
                </div>
              </div>

              <div className="ingrediente-adauga">
                <h3>Ingrediente reteta</h3>
                <div className="ingrediente-selectate">
                  {ingredienteSelectate.map(ing => (
                    <div key={ing.id} className="ing-tag">
                      <span>{ing.nume}</span>
                      {ing.cantitate && <span className="ing-cant">— {ing.cantitate}</span>}
                      <button onClick={() => stergeIngredientDinReteta(ing.id)}>✕</button>
                    </div>
                  ))}
                </div>
                <div className="ing-adauga-row">
                  <select value={ingredientNou.id} onChange={e => setIngredientNou({...ingredientNou, id: e.target.value})}>
                    <option value="">Selecteaza ingredient...</option>
                    {ingredienteDB.map(i => <option key={i.id} value={i.id}>{i.nume}</option>)}
                  </select>
                  <input placeholder="Cantitate (ex: 2 bucati)" value={ingredientNou.cantitate}
                    onChange={e => setIngredientNou({...ingredientNou, cantitate: e.target.value})} />
                  <button className="btn-secondary" onClick={adaugaIngredientLaReteta}>Adauga</button>
                </div>
              </div>

              <div className="form-actiuni">
                <button className="btn-primary" onClick={salveazaReteta}>
                  {editReteta ? 'Salveaza modificarile' : 'Adauga reteta'}
                </button>
                <button className="btn-ghost" onClick={resetFormReteta}>Anuleaza</button>
              </div>
            </div>
          )}

          <div className="retete-lista">
            {retete.map(r => (
              <div key={r.id} className="reteta-row">
                <div className="reteta-row-info">
                  <span className="reteta-row-nume">{r.nume}</span>
                  <div className="reteta-row-meta">
                    <span className="tag-small masa">{r.masa_zilei}</span>
                    <span className="tag-small">👶 {r.varsta_minima_luni}+ luni</span>
                    <span className="tag-small">⏱ {r.timp_preparare_minute} min</span>
                  </div>
                </div>
                <div className="reteta-row-actiuni">
                  <button className="btn-edit" onClick={() => incarcaEditReteta(r)}>Editeaza</button>
                  <button className="btn-delete" onClick={() => stergeReteta(r.id)}>Sterge</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'ingrediente' && (
        <div className="admin-section">
          <div className="ing-nou-row">
            <input
              placeholder="Nume ingredient nou (ex: broccoli)"
              value={numeIngredientNou}
              onChange={e => setNumeIngredientNou(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && adaugaIngredientNou()}
            />
            <button className="btn-primary" onClick={adaugaIngredientNou}>+ Adauga</button>
          </div>

          <div className="ingrediente-lista-admin">
            {ingredienteDB.map(i => (
              <div key={i.id} className="ingredient-row">
                <span>{i.nume}</span>
                <button className="btn-delete" onClick={() => stergeIngredient(i.id)}>Sterge</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Admin