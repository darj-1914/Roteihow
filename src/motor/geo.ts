import type { Coordenada } from '../tipos'

const RAIO_TERRA_KM = 6371

function grausParaRad(graus: number): number {
  return (graus * Math.PI) / 180
}

export function distanciaKm(origem: Coordenada, destino: Coordenada): number {
  const deltaLat = grausParaRad(destino.lat - origem.lat)
  const deltaLng = grausParaRad(destino.lng - origem.lng)
  const latOrigem = grausParaRad(origem.lat)
  const latDestino = grausParaRad(destino.lat)
  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(latOrigem) * Math.cos(latDestino) * Math.sin(deltaLng / 2) ** 2
  const c = 2 * Math.asin(Math.min(1, Math.sqrt(a)))

  return RAIO_TERRA_KM * c
}

export function distanciaMinimaAosPontos(ponto: Coordenada, pontos: Coordenada[]): number {
  if (pontos.length === 0) {
    return Number.POSITIVE_INFINITY
  }

  return pontos.reduce((menor, atual) => Math.min(menor, distanciaKm(ponto, atual)), Number.POSITIVE_INFINITY)
}
