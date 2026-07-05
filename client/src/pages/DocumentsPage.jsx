import { useState, useEffect } from 'react'
import { FileText, Upload, Search, FolderOpen, Filter, Loader2 } from 'lucide-react'
import api from '../api/axios'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

const CATEGORIES = {
  drawing: { label: 'Чертёж', cls: 'bg-blue-100 text-blue-700' },
  estimate: { label: 'Смета', cls: 'bg-violet-100 text-violet-700' },
  contract: { label: 'Договор', cls: 'bg-emerald-100 text-emerald-700' },
  act: { label: 'Акт КС-2/КС-3', cls: 'bg-amber-100 text-amber-700' },
  other: { label: 'Прочее', cls: 'bg-gray-100 text-gray-600' }
}

export default function DocumentsPage() {
  const [projects, setProjects] = useState([])
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterProject, setFilterProject] = useState('ALL')
  const [filterCat, setFilterCat] = useState('ALL')
  const [uploading, setUploading] = useState(false)
  const [uploadProjectId, setUploadProjectId] = useState('')
  const [uploadCategory, setUploadCategory] = useState('other')

  useEffect(() => {
    api.get('/projects').then(async res => {
      setProjects(res.data)
      const all = await Promise.all(res.data.map(p => api.get(`/projects/${p.id}/documents`)))
      setDocuments(all.flatMap((r, i) => r.data.map(d => ({ ...d, projectName: res.data[i].name }))))
    }).finally(() => setLoading(false))
  }, [])

  const filtered = documents.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase())
    const matchProject = filterProject === 'ALL' || d.projectId === filterProject
    const matchCat = filterCat === 'ALL' || d.category === filterCat
    return matchSearch && matchProject && matchCat
  })

  const handleUpload = async e => {
    const file = e.target.files[0]
    if (!file || !uploadProjectId) return
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('name', file.name)
    fd.append('category', uploadCategory)
    try {
      const res = await api.post(`/projects/${uploadProjectId}/documents`, fd)
      const project = projects.find(p => p.id === uploadProjectId)
      setDocuments(prev => [{ ...res.data, projectName: project?.name }, ...prev])
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const getFileIcon = (filename) => {
    const ext = filename?.split('.').pop()?.toLowerCase()
    if (['pdf'].includes(ext)) return '📄'
    if (['doc', 'docx'].includes(ext)) return '📝'
    if (['xls', 'xlsx'].includes(ext)) return '📊'
    if (['dwg', 'dxf'].includes(ext)) return '📐'
    if (['png', 'jpg', 'jpeg'].includes(ext)) return '🖼️'
    return '📁'
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  )

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Документация</h1>
          <p className="text-gray-500 text-sm mt-0.5">{documents.length} документов</p>
        </div>
      </div>

      <div className="card p-4 flex flex-wrap gap-3 items-end">
        <div>
          <label className="label">Проект для загрузки</label>
          <select
            value={uploadProjectId}
            onChange={e => setUploadProjectId(e.target.value)}
            className="input w-60"
          >
            <option value="">— выберите проект —</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Категория</label>
          <select value={uploadCategory} onChange={e => setUploadCategory(e.target.value)} className="input w-40">
            {Object.entries(CATEGORIES).map(([v, { label }]) => (
              <option key={v} value={v}>{label}</option>
            ))}
          </select>
        </div>
        <label className={`btn-primary cursor-pointer ${!uploadProjectId || uploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          Загрузить файл
          <input type="file" className="hidden" onChange={handleUpload} disabled={!uploadProjectId || uploading} />
        </label>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск документов..." className="input pl-9" />
        </div>
        <select value={filterProject} onChange={e => setFilterProject(e.target.value)} className="input w-48">
          <option value="ALL">Все проекты</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)} className="input w-40">
          <option value="ALL">Все категории</option>
          {Object.entries(CATEGORIES).map(([v, { label }]) => <option key={v} value={v}>{label}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <FolderOpen className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="font-medium">Документы не найдены</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(d => {
            const cat = CATEGORIES[d.category] || CATEGORIES.other
            return (
              <a
                key={d.id}
                href={`http://localhost:5000${d.url}`}
                target="_blank"
                rel="noreferrer"
                className="card p-4 hover:shadow-md transition-all group"
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl flex-shrink-0">{getFileIcon(d.filename)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm text-gray-800 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug">{d.name}</p>
                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                      <span className={`badge text-xs ${cat.cls}`}>{cat.label}</span>
                      <span className="text-xs text-gray-400">v{d.version}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1.5 truncate">{d.projectName}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {d.uploader?.name} · {format(new Date(d.createdAt), 'd MMM yyyy', { locale: ru })}
                    </p>
                  </div>
                </div>
              </a>
            )
          })}
        </div>
      )}
    </div>
  )
}
