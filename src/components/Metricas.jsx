import { useState, useEffect, useCallback } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { useApi } from '../hooks/useApi'
import {
  formatCurrency, formatDate,
  getCurrentWeekRange, getCurrentMonthRange, getPreviousMonthRange,
} from '../utils/dates'

const PERIODOS = [
  { id: 'semana', label: 'Esta semana', fn: getCurrentWeekRange },
  { id: 'mes', label: 'Este mes', fn: getCurrentMonthRange },
  { id: 'anterior', label: 'Mes anterior', fn: getPreviousMonthRange },
  { id: 'custom', label: 'Personalizado', fn: null },
]

function StatCard({ label, value, sub, color = 'violet' }) {
  const colors = {
    violet: 'border-violet-500/30 bg-violet-900/10',
    green: 'border-green-500/30 bg-green-900/10',
    amber: 'border-amber-500/30 bg-amber-900/10',
    blue: 'border-blue-500/30 bg-blue-900/10',
  }
  return (
    <div className={`rounded-xl border p-4 ${colors[color]}`}>
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-xl font-semibold text-white">{value}</p>
      {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm shadow-xl">
      <p className="text-gray-300 mb-1">{label}</p>
      <p className="text-violet-300 font-mono">{formatCurrency(payload[0].value)}</p>
    </div>
  )
}

export default function Metricas() {
  const { loading, error, getMetricas } = useApi()

  const [periodo, setPeriodo] = useState('mes')
  const [customDesde, setCustomDesde] = useState('')
  const [customHasta, setCustomHasta] = useState('')
  const [metricas, setMetricas] = useState(null)

  const getRange = useCallback(() => {
    if (periodo === 'custom') return { desde: customDesde, hasta: customHasta }
    const fn = PERIODOS.find((p) => p.id === periodo)?.fn
    return fn ? fn() : getCurrentMonthRange()
  }, [periodo, customDesde, customHasta])

  const load = useCallback(async () => {
    const { desde, hasta } = getRange()
    if (!desde || !hasta) return
    try {
      const data = await getMetricas(desde, hasta)
      setMetricas(data)
    } catch {
      setMetricas(null)
    }
  }, [getRange, getMetricas])

  useEffect(() => {
    if (periodo !== 'custom') load()
  }, [periodo, load])

  const dias = metricas?.dias ?? []
  const total = metricas?.total ?? dias.reduce((s, d) => s + (d.monto || 0), 0)
  const diasTrabajados = metricas?.dias_trabajados ?? dias.filter((d) => d.trabajo).length
  const diasNoTrabajados = metricas?.dias_no_trabajados ?? (dias.length - diasTrabajados)
  const promedio = diasTrabajados > 0 ? total / diasTrabajados : 0
  const totalAnterior = metricas?.total_anterior ?? null
  const diffMonto = totalAnterior != null ? total - totalAnterior : null
  const diffPct = totalAnterior != null && totalAnterior !== 0
    ? ((total - totalAnterior) / totalAnterior) * 100
    : null

  const chartData = dias.map((d) => ({
    name: formatDate(d.fecha),
    monto: d.monto || 0,
  }))

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-white">Métricas</h2>

      {/* Selector de período */}
      <div className="flex flex-wrap gap-2">
        {PERIODOS.map((p) => (
          <button
            key={p.id}
            onClick={() => setPeriodo(p.id)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              periodo === p.id
                ? 'bg-violet-600 text-white'
                : 'bg-gray-800 border border-gray-700 text-gray-400 hover:text-white'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Rango personalizado */}
      {periodo === 'custom' && (
        <div className="flex gap-3 items-end flex-wrap">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Desde</label>
            <input
              type="date"
              value={customDesde}
              onChange={(e) => setCustomDesde(e.target.value)}
              className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Hasta</label>
            <input
              type="date"
              value={customHasta}
              onChange={(e) => setCustomHasta(e.target.value)}
              className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <button
            onClick={load}
            disabled={!customDesde || !customHasta}
            className="bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm transition-colors"
          >
            Consultar
          </button>
        </div>
      )}

      {error && (
        <div className="bg-red-900/40 border border-red-700 text-red-300 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block w-6 h-6 border-2 border-gray-600 border-t-violet-500 rounded-full animate-spin mb-3" />
          <p className="text-sm text-gray-500">Cargando métricas...</p>
        </div>
      ) : (
        <>
          {/* Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="Total del período" value={formatCurrency(total)} color="violet" />
            <StatCard label="Promedio por día trabajado" value={formatCurrency(promedio)} color="blue" />
            <StatCard label="Días trabajados" value={diasTrabajados} color="green" />
            <StatCard label="Días no trabajados" value={diasNoTrabajados} color="amber" />
          </div>

          {/* Comparación con período anterior */}
          {diffMonto !== null && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 flex items-center gap-3">
              <span className="text-2xl">{diffMonto >= 0 ? '📈' : '📉'}</span>
              <div>
                <p className="text-sm text-gray-300">
                  Comparado con el período anterior:{' '}
                  <span className={`font-semibold ${diffMonto >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {diffMonto >= 0 ? '+' : ''}{formatCurrency(diffMonto)}
                  </span>
                  {diffPct !== null && (
                    <span className={`ml-2 text-xs ${diffMonto >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      ({diffPct >= 0 ? '+' : ''}{diffPct.toFixed(1)}%)
                    </span>
                  )}
                </p>
                <p className="text-xs text-gray-500">Total anterior: {formatCurrency(totalAnterior)}</p>
              </div>
            </div>
          )}

          {/* Gráfico */}
          {chartData.length > 0 ? (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
              <h3 className="text-sm font-medium text-gray-400 mb-4">Propinas por día</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 20, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#6B7280', fontSize: 11 }}
                    angle={-45}
                    textAnchor="end"
                    interval={Math.ceil(chartData.length / 10) - 1}
                  />
                  <YAxis
                    tick={{ fill: '#6B7280', fontSize: 11 }}
                    tickFormatter={(v) => `$${v}`}
                    width={60}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(139, 92, 246, 0.1)' }} />
                  <Bar dataKey="monto" fill="#7C3AED" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p className="text-4xl mb-3">📊</p>
              <p className="text-sm">Sin datos para graficar</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
