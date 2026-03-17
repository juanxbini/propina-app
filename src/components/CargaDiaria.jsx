import { useState, useEffect } from 'react'
import { useApi } from '../hooks/useApi'
import { today, getMonthRange } from '../utils/dates'

export default function CargaDiaria({ editData, onEditDone }) {
  const { loading, error, getPropinas, savePropina, setError } = useApi()

  const [fecha, setFecha] = useState(editData?.fecha ?? today())
  const [monto, setMonto] = useState(editData?.monto?.toString() ?? '')
  const [noTrabajo, setNoTrabajo] = useState(editData ? !editData.trabajo : false)
  const [notas, setNotas] = useState(editData?.notas ?? '')
  const [editId, setEditId] = useState(editData?.id ?? null)
  const [success, setSuccess] = useState(false)
  const [checking, setChecking] = useState(false)

  // When date changes (and not editing externally), auto-load existing record
  useEffect(() => {
    if (editData) return
    const checkExisting = async () => {
      setChecking(true)
      setError(null)
      try {
        const data = await getPropinas(fecha, fecha)
        if (Array.isArray(data) && data.length > 0) {
          const r = data[0]
          setMonto(r.monto?.toString() ?? '')
          setNoTrabajo(!r.trabajo)
          setNotas(r.notas ?? '')
          setEditId(r.id)
        } else {
          setMonto('')
          setNoTrabajo(false)
          setNotas('')
          setEditId(null)
        }
      } catch {
        // ignore — might be 404 meaning no record
      } finally {
        setChecking(false)
      }
    }
    checkExisting()
  }, [fecha]) // eslint-disable-line react-hooks/exhaustive-deps

  // Populate from external editData
  useEffect(() => {
    if (!editData) return
    setFecha(editData.fecha)
    setMonto(editData.monto?.toString() ?? '')
    setNoTrabajo(!editData.trabajo)
    setNotas(editData.notas ?? '')
    setEditId(editData.id)
  }, [editData])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSuccess(false)
    const payload = {
      ...(editId ? { id: editId } : {}),
      fecha,
      monto: noTrabajo ? 0 : parseFloat(monto) || 0,
      trabajo: !noTrabajo,
      notas: notas.trim(),
    }
    try {
      await savePropina(payload)
      setSuccess(true)
      if (onEditDone) {
        onEditDone()
      } else {
        setMonto('')
        setNoTrabajo(false)
        setNotas('')
        setEditId(null)
        setFecha(today())
      }
      setTimeout(() => setSuccess(false), 3000)
    } catch {
      // error shown via hook
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">
          {editId ? 'Editar propina' : 'Registrar propina'}
        </h2>
        {editData && (
          <button
            onClick={onEditDone}
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            ✕ Cancelar edición
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-900/40 border border-red-700 text-red-300 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-900/40 border border-green-700 text-green-300 rounded-lg px-4 py-3 text-sm">
          ✓ Propina guardada correctamente
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-5">
        {/* Fecha */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Fecha</label>
          <div className="relative">
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              disabled={!!editData}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white
                         focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent
                         disabled:opacity-50 disabled:cursor-not-allowed"
            />
            {checking && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 animate-pulse">
                cargando...
              </span>
            )}
          </div>
          {editId && !editData && (
            <p className="text-xs text-violet-400 mt-1">↩ Editando registro existente</p>
          )}
        </div>

        {/* Toggle no trabajó */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setNoTrabajo((v) => !v)}
            className={`relative w-11 h-6 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 ${
              noTrabajo ? 'bg-amber-500' : 'bg-gray-700'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                noTrabajo ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
          <span className="text-sm text-gray-300">No trabajé este día</span>
        </div>

        {/* Monto */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">
            Monto de propina
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">$</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={noTrabajo ? '' : monto}
              onChange={(e) => setMonto(e.target.value)}
              disabled={noTrabajo}
              placeholder={noTrabajo ? '—' : '0.00'}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-7 pr-3 py-2.5 text-white
                         focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent
                         disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        {/* Notas */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">
            Notas <span className="text-gray-500 font-normal">(opcional)</span>
          </label>
          <textarea
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            rows={3}
            placeholder="Ej: jornada lenta, evento especial..."
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white
                       placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-violet-500
                       focus:border-transparent resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading || checking}
          className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed
                     text-white font-medium py-2.5 rounded-lg transition-colors"
        >
          {loading ? 'Guardando...' : editId ? 'Actualizar' : 'Guardar'}
        </button>
      </form>
    </div>
  )
}
