export function formatarMoeda(valor: number): string {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0
  })
}

export function formatarDuracao(minutos: number): string {
  const totalMinutos = Math.max(0, Math.round(minutos))
  const horas = Math.floor(totalMinutos / 60)
  const restantes = totalMinutos % 60

  if (horas === 0) {
    return `${restantes}min`
  }

  if (restantes === 0) {
    return `${horas}h`
  }

  return `${horas}h${String(restantes).padStart(2, '0')}`
}

export function minutosParaHora(minutos: number): string {
  const hora = Math.floor(minutos / 60) % 24
  const minuto = Math.round(minutos % 60)

  return `${String(hora).padStart(2, '0')}:${String(minuto).padStart(2, '0')}`
}

export function formatarData(iso: string): string {
  const data = new Date(`${iso}T12:00:00`)
  const formatada = data.toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short'
  })

  return formatada.charAt(0).toUpperCase() + formatada.slice(1)
}

export function somarDias(iso: string, dias: number): string {
  const data = new Date(`${iso}T12:00:00`)
  data.setDate(data.getDate() + dias)

  return data.toISOString().slice(0, 10)
}
