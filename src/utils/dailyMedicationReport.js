export const getToday = () => {
  const now = new Date()
  const pad = value => String(value).padStart(2, '0')

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export const formatDate = value => {
  if (!value)
    return '-'

  const [year, month, day] = value.split('-')

  return `${day}/${month}/${year}`
}

export const formatTime = (value, fallback) => {
  const date = value ? new Date(value) : null

  if (date && !Number.isNaN(date.getTime()))
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

  return typeof fallback === 'string' ? fallback.substring(0, 5) : '-'
}

export const NOT_GIVEN_STATUSES = ['Não administrado', 'Cancelado']

export const getStatusColor = status => {
  if (status === 'Administrado') return 'success'
  if (status === 'Atrasado') return 'error'
  if (NOT_GIVEN_STATUSES.includes(status)) return 'warning'

  return 'secondary'
}

export const getReportList = response => {
  const value = response?.data?.data ?? response?.data

  if (Array.isArray(value))
    return value

  return value?.$values ?? value?.items ?? []
}

export const summarizeByStatus = items => items.reduce(
  (acc, item) => {
    if (NOT_GIVEN_STATUSES.includes(item.status))
      acc.NaoAdministrado++
    else if (item.status in acc)
      acc[item.status]++

    return acc
  },
  { Administrado: 0, Atrasado: 0, Pendente: 0, NaoAdministrado: 0 },
)

export const groupByPatient = items => {
  const groups = new Map()

  items.forEach(item => {
    if (!groups.has(item.patientId))
      groups.set(item.patientId, { patientId: item.patientId, patientName: item.patientName, items: [] })

    groups.get(item.patientId).items.push(item)
  })

  return [...groups.values()]
}
