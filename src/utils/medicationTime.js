export const minutesUntilDose = (item, nowMs = Date.now()) => {
  const doseMs = new Date(item?.nextDoseDateTime).getTime()

  if (Number.isNaN(doseMs)) {
    const fallback = Number(item?.minutesRemaining)

    return Number.isFinite(fallback) ? fallback : null
  }

  const diff = (doseMs - nowMs) / 60_000

  if (diff > 0)
    return Math.ceil(diff)
  if (diff > -1)
    return 0

  return -Math.floor(-diff)
}

const formatDuration = totalMinutes => {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (hours > 0 && minutes > 0)
    return `${hours}h ${String(minutes).padStart(2, '0')}min`
  if (hours > 0)
    return `${hours}h`

  return `${minutes} min`
}

export const formatRemaining = minutes => {
  if (minutes === null || minutes === undefined)
    return 'Não informado'
  if (minutes === 0)
    return 'Agora'
  if (minutes < 0)
    return `Atrasado ${formatDuration(Math.abs(minutes))}`

  return `Em ${formatDuration(minutes)}`
}
