import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subMonths } from 'date-fns'
import { es } from 'date-fns/locale'

export const today = () => format(new Date(), 'yyyy-MM-dd')

export const formatDate = (dateStr) =>
  format(new Date(dateStr + 'T00:00:00'), 'dd/MM/yyyy', { locale: es })

export const formatDateLong = (dateStr) =>
  format(new Date(dateStr + 'T00:00:00'), "EEEE d 'de' MMMM", { locale: es })

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(amount)

export const getMonthRange = (year, month) => {
  const date = new Date(year, month, 1)
  return {
    desde: format(startOfMonth(date), 'yyyy-MM-dd'),
    hasta: format(endOfMonth(date), 'yyyy-MM-dd'),
  }
}

export const getCurrentWeekRange = () => ({
  desde: format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd'),
  hasta: format(endOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd'),
})

export const getCurrentMonthRange = () => ({
  desde: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
  hasta: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
})

export const getPreviousMonthRange = () => {
  const prev = subMonths(new Date(), 1)
  return {
    desde: format(startOfMonth(prev), 'yyyy-MM-dd'),
    hasta: format(endOfMonth(prev), 'yyyy-MM-dd'),
  }
}

export const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]
