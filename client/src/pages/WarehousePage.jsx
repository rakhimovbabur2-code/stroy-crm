import { useState, useEffect } from 'react'
import { Package, Plus, ArrowDown, ArrowUp, AlertTriangle, Search, X, Loader2 } from 'lucide-react'
import api from '../api/axios'
import { useToast } from '../components/Toast'
import { format } from 'date-fns'

const fmt = n => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(n)

const TABS = [
  { id: 'balance', label: 'Остатки на складе' },
  { id: 'materials', label: 'Справочник материалов' },
  { id: 'suppliers', label: 'Поставщики' },
  { id: 'movements', label: 'Движение ТМЦ' },
]

export default function WarehousePage() {
  const [tab, setTab] = useState('balance')
  const [balance, setBalance] = useState([])
  const [materials, setMaterials] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [movements, setMovements] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const [showMatModal, setShowMatModal] = useState(false)
  const [showSupModal, setShowSupModal] = useState(false)
  const [showMoveModal, setShowMoveModal] = useState(false)
  const toast = useToast()

  useEffect(() => {
    Promise.all([
      api.get('/stock/balance'),
      api.get('/materials'),
      api.get('/suppliers'),
      api.get('/stock/movements')
    ]).then(([b, m, s, mv]) => {
      setBalance(b.data); setMaterials(m.data); setSuppliers(s.data); setMovements(mv.data)
    }).finally(() => setLoading(false))
  }, [])

  const handleAddMaterial = async (data) => {
    const res = await api.post('/materials', data)
    setMaterials(p => [...p, res.data])
    const b = await api.get('/stock/balance')
    setBalance(b.data)
    setShowMatModal(false)
    toast.show(`Материал «${res.data.name}» добавлен`)
  }

  const handleAddSupplier = async (data) => {
    const res = await api.post('/suppliers', data)
    setSuppliers(p => [...p, res.data])
    setShowSupModal(false)
    toast.show(`Поставщик «${res.data.name}» добавлен`)
  }

  const handleAddMovement = async (data) => {
    await api.post('/stock/movement', data)
    const [b, mv] = await Promise.all([api.get('/stock/balance'), api.get('/stock/movements')])
    setBalance(b.data); setMovements(mv.data)
    setShowMoveModal(false)
    toast.show(`Движение ТМЦ зафиксировано`)
  }

  const alerts = balance.filter(b => b.balance <= 10)

  const filteredBalance = balance.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    (b.category || '').toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  )

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Склад и закупки</h1>
          <p className="text-gray-500 text-sm mt-0.5">{materials.length} позиций · {suppliers.length} поставщиков</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowMoveModal(true)} className="btn-secondary">
            <ArrowUp className="w-4 h-4" /> Движение ТМЦ
          </button>
          <button onClick={() => setShowMatModal(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> Новый материал
          </button>
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-amber-800 text-sm">Заканчивается на складе:</p>
            <p className="text-amber-700 text-sm mt-0.5">
              {alerts.map(a => `${a.name} (${fmt(a.balance)} ${a.unit})`).join(' · ')}
            </p>
          </div>
        </div>
      )}

      <div className="border-b border-gray-200 flex gap-0">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              tab === t.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {(tab === 'balance' || tab === 'materials') && (
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск..." className="input pl-9" />
        </div>
      )}

      {tab === 'balance' && (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="table-th">Материал</th>
                <th className="table-th">Категория</th>
                <th className="table-th">Ед. изм.</th>
                <th className="table-th text-right">Остаток</th>
                <th className="table-th">Статус</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredBalance.map(b => (
                <tr key={b.materialId} className="hover:bg-gray-50">
                  <td className="table-td font-medium">{b.name}</td>
                  <td className="table-td text-gray-500">{b.category || '—'}</td>
                  <td className="table-td text-gray-500">{b.unit}</td>
                  <td className="table-td text-right font-mono font-medium">{fmt(b.balance)}</td>
                  <td className="table-td">
                    {b.balance <= 0 ? (
                      <span className="badge bg-red-100 text-red-700">Нет в наличии</span>
                    ) : b.balance <= 10 ? (
                      <span className="badge bg-amber-100 text-amber-700">Мало</span>
                    ) : (
                      <span className="badge bg-emerald-100 text-emerald-700">В наличии</span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredBalance.length === 0 && (
                <tr><td colSpan={5} className="text-center py-10 text-gray-400">Нет данных</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'materials' && (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="table-th">Название</th>
                <th className="table-th">Категория</th>
                <th className="table-th">Ед. изм.</th>
                <th className="table-th">Текущая цена</th>
                <th className="table-th">Описание</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {materials.filter(m =>
                m.name.toLowerCase().includes(search.toLowerCase()) ||
                (m.category || '').toLowerCase().includes(search.toLowerCase())
              ).map(m => {
                const price = m.prices?.[0]?.price
                return (
                  <tr key={m.id} className="hover:bg-gray-50">
                    <td className="table-td font-medium">{m.name}</td>
                    <td className="table-td text-gray-500">{m.category || '—'}</td>
                    <td className="table-td text-gray-500">{m.unit}</td>
                    <td className="table-td font-mono text-sm">{price ? `${fmt(price)} ₽` : '—'}</td>
                    <td className="table-td text-gray-500 text-xs">{m.description || '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'suppliers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            onClick={() => setShowSupModal(true)}
            className="card p-5 border-dashed border-2 flex items-center justify-center gap-2 text-gray-400 hover:text-blue-600 hover:border-blue-400 transition-colors h-36"
          >
            <Plus className="w-5 h-5" />
            <span className="text-sm font-medium">Добавить поставщика</span>
          </button>
          {suppliers.map(s => (
            <div key={s.id} className="card p-5">
              <p className="font-semibold text-gray-800 mb-2">{s.name}</p>
              <div className="space-y-1 text-sm text-gray-500">
                {s.phone && <p>📞 {s.phone}</p>}
                {s.email && <p>✉️ {s.email}</p>}
                {s.inn && <p>ИНН: {s.inn}</p>}
                {s.address && <p className="text-xs truncate">{s.address}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'movements' && (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="table-th">Дата</th>
                <th className="table-th">Материал</th>
                <th className="table-th">Тип</th>
                <th className="table-th text-right">Количество</th>
                <th className="table-th">Ед.</th>
                <th className="table-th">Комментарий</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {movements.map(m => (
                <tr key={m.id} className="hover:bg-gray-50">
                  <td className="table-td text-xs text-gray-500">{format(new Date(m.createdAt), 'dd.MM.yyyy HH:mm')}</td>
                  <td className="table-td font-medium">{m.material?.name}</td>
                  <td className="table-td">
                    {m.type === 'IN' ? (
                      <span className="flex items-center gap-1 text-emerald-600 text-xs font-medium">
                        <ArrowDown className="w-3.5 h-3.5" /> Приход
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-red-600 text-xs font-medium">
                        <ArrowUp className="w-3.5 h-3.5" /> Расход
                      </span>
                    )}
                  </td>
                  <td className="table-td text-right font-mono">{fmt(m.quantity)}</td>
                  <td className="table-td text-gray-500">{m.material?.unit}</td>
                  <td className="table-td text-xs text-gray-500">{m.notes || '—'}</td>
                </tr>
              ))}
              {movements.length === 0 && (
                <tr><td colSpan={6} className="text-center py-10 text-gray-400">Движений не найдено</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showMatModal && <MaterialModal onClose={() => setShowMatModal(false)} onSubmit={handleAddMaterial} />}
      {showSupModal && <SupplierModal onClose={() => setShowSupModal(false)} onSubmit={handleAddSupplier} />}
      {showMoveModal && <MovementModal materials={materials} onClose={() => setShowMoveModal(false)} onSubmit={handleAddMovement} />}
    </div>
  )
}

function MaterialModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({ name: '', unit: '', category: '', description: '' })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const handle = async e => { e.preventDefault(); setSaving(true); try { await onSubmit(form) } finally { setSaving(false) } }
  return (
    <Modal title="Новый материал" onClose={onClose}>
      <form onSubmit={handle} className="space-y-4">
        <div>
          <label className="label">Название *</label>
          <input required value={form.name} onChange={e => set('name', e.target.value)} className="input" placeholder="Цемент М400" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Ед. измерения *</label>
            <input required value={form.unit} onChange={e => set('unit', e.target.value)} className="input" placeholder="мешок, м³, шт" />
          </div>
          <div>
            <label className="label">Категория</label>
            <input value={form.category} onChange={e => set('category', e.target.value)} className="input" placeholder="Вяжущие" />
          </div>
        </div>
        <div>
          <label className="label">Описание</label>
          <input value={form.description} onChange={e => set('description', e.target.value)} className="input" />
        </div>
        <ModalFooter onClose={onClose} saving={saving} label="Добавить" />
      </form>
    </Modal>
  )
}

function SupplierModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', inn: '', notes: '' })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const handle = async e => { e.preventDefault(); setSaving(true); try { await onSubmit(form) } finally { setSaving(false) } }
  return (
    <Modal title="Новый поставщик" onClose={onClose}>
      <form onSubmit={handle} className="space-y-4">
        <div>
          <label className="label">Название *</label>
          <input required value={form.name} onChange={e => set('name', e.target.value)} className="input" placeholder="ООО «СтройМаркет»" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Телефон</label>
            <input value={form.phone} onChange={e => set('phone', e.target.value)} className="input" />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className="input" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">ИНН</label>
            <input value={form.inn} onChange={e => set('inn', e.target.value)} className="input" />
          </div>
          <div>
            <label className="label">Адрес</label>
            <input value={form.address} onChange={e => set('address', e.target.value)} className="input" />
          </div>
        </div>
        <ModalFooter onClose={onClose} saving={saving} label="Добавить" />
      </form>
    </Modal>
  )
}

function MovementModal({ materials, onClose, onSubmit }) {
  const [form, setForm] = useState({ materialId: '', type: 'IN', quantity: '', notes: '' })
  const [saving, setSaving] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const handle = async e => { e.preventDefault(); setSaving(true); try { await onSubmit(form) } finally { setSaving(false) } }
  return (
    <Modal title="Движение ТМЦ" onClose={onClose}>
      <form onSubmit={handle} className="space-y-4">
        <div>
          <label className="label">Материал *</label>
          <select required value={form.materialId} onChange={e => set('materialId', e.target.value)} className="input">
            <option value="">— выберите —</option>
            {materials.map(m => <option key={m.id} value={m.id}>{m.name} ({m.unit})</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Тип операции</label>
            <select value={form.type} onChange={e => set('type', e.target.value)} className="input">
              <option value="IN">Приход</option>
              <option value="OUT">Расход</option>
            </select>
          </div>
          <div>
            <label className="label">Количество *</label>
            <input required type="number" min="0.01" step="0.01" value={form.quantity} onChange={e => set('quantity', e.target.value)} className="input" />
          </div>
        </div>
        <div>
          <label className="label">Примечание</label>
          <input value={form.notes} onChange={e => set('notes', e.target.value)} className="input" placeholder="Списание на объект, поставка..." />
        </div>
        <ModalFooter onClose={onClose} saving={saving} label="Записать" />
      </form>
    </Modal>
  )
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="font-semibold">{title}</h2>
          <button onClick={onClose}><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

function ModalFooter({ onClose, saving, label }) {
  return (
    <div className="flex gap-3 pt-1">
      <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Отмена</button>
      <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
        {saving && <Loader2 className="w-4 h-4 animate-spin" />} {label}
      </button>
    </div>
  )
}
