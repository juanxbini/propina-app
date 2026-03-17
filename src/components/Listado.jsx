import { useState, useEffect, useCallback } from 'react'
import { useApi } from '../hooks/useApi'
import { formatDate, formatCurrency, getMonthRange, MONTHS } from '../utils/dates'

export default function Listado({ onEdit }) {
  const { loading, error, getPropinas, deletePropina } = useApi()

  const now = new Date()
  const [month, setMonth] = useState(now.getMonth())
  const [year, setYear] = useState(now.getFullYear())
  const [propinas, setPropinas] = useState([])
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    const { desde, hasta } = getMonthRange(year, month)
    try {
      const data = await getPropinas(desde, hasta)
      setPropinas(Array.isArray(data) ? data : [])
    } catch {
      setPropinas([])
    }
  }, [year, month, getPropinas])

  useEffect(() => { load() }, [load])

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      await deletePropina(deleteId)
      setDeleteId(null)
      load()
    } catch {
      // error shown via hook
    } finally {
      setDeleting(false)
    }
  }

  const diasTrabajados = propinas.filter((p) => p.trabajo).length
  const total = propinas.reduce((acc, p) => acc + (p.monto || 0), 0)
  const promedio = diasTrabajados > 0 ? total / diasTrabajados : 0

  const years = Array.from({ length: 3 }, (_, i) => now.getFullYear() - i)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-xl font-semibold text-white">Listado</h2>
        <div className="flex gap-2">
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-1.5 text-sm
                       focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            {MONTHS.map((m, i) => (
              <option key={i} value={i}>{m}</option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-1.5 text-sm
                       focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <button
            onClick={load}
            className="bg-gray-800 border border-gray-700 text-gray-300 hover:text-white rounded-lg px-3 py-1.5 text-sm transition-colors"
          >
            ↻
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-900/40 border border-red-700 text-red-300 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-500">
          <div className="inline-block w-6 h-6 border-2 border-gray-600 border-t-violet-500 rounded-full animate-spin mb-3" />
          <p className="text-sm">Cargando...</p>
        </div>
      ) : propinas.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-4xl mb-3">📭</p>
          <p className="text-sm">Sin registros para este período</p>
        </div>
      ) : (
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 text-left">
                  <th className="px-4 py-3 font-medium">Fecha</th>
                  <th className="px-4 py-3 font-medium">Monto</th>
                  <th className="px-4 py-3 font-medium text-center">Trabajó</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">Notas</th>
                  <th className="px-4 py-3 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {propinas.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-gray-800/50 hover:bg-gray-800/40 transition-colors"
                  >
                    <td className="px-4 py-3 text-gray-200 whitespace-nowrap">{formatDate(p.fecha)}</td>
                    <td className="px-4 py-3 font-mono text-white">
                      {p.trabajo ? formatCurrency(p.monto) : <span className="text-gray-500">—</span>}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {p.trabajo ? (
                        <span className="text-green-400" title="Trabajó">✓</span>
                      ) : (
                        <span className="text-gray-600" title="No trabajó">✗</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-400 hidden md:table-cell max-w-xs truncate">
                      {p.notas || <span className="text-gray-600">—</span>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => onEdit(p)}
                          className="text-violet-400 hover:text-violet-300 text-xs px-2 py-1 rounded hover:bg-violet-900/30 transition-colors"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => setDeleteId(p.id)}
                          className="text-red-400 hover:text-red-300 text-xs px-2 py-1 rounded hover:bg-red-900/30 transition-colors"
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Resumen */}
          <div className="border-t border-gray-800 px-4 py-3 bg-gray-800/30 grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Total del mes</p>
              <p className="font-mono font-semibold text-white">{formatCurrency(total)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Días trabajados</p>
              <p className="font-semibold text-white">{diasTrabajados}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Promedio diario</p>
              <p className="font-mono font-semibold text-white">{formatCurrency(promedio)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Modal confirmación borrar */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-white font-semibold mb-2">¿Eliminar registro?</h3>
            <p className="text-gray-400 text-sm mb-5">Esta acción no se puede deshacer.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 rounded-lg text-sm transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white py-2 rounded-lg text-sm transition-colors"
              >
                {deleting ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
