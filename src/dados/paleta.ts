export const CORES_DIA: string[] = [
  '#0f766e',
  '#e0701a',
  '#2563eb',
  '#9333ea',
  '#db2777',
  '#0891b2',
  '#65a30d',
  '#dc2626',
  '#7c3aed',
  '#ca8a04',
  '#0d9488',
  '#be185d',
  '#1d4ed8',
  '#4d7c0f'
]

export function corDoDia(numeroDia: number): string {
  return CORES_DIA[(numeroDia - 1) % CORES_DIA.length]
}

export const ROTULOS_MODO: Record<string, string> = {
  'a-pe': 'A pé',
  transporte: 'Transporte público',
  carro: 'Carro ou Uber'
}

export const ROTULOS_RITMO = {
  tranquilo: 'Tranquilo',
  moderado: 'Moderado',
  intenso: 'Intenso'
}

export const ROTULOS_ESTILO = {
  mochilao: 'Mochilão',
  economico: 'Econômico',
  conforto: 'Conforto',
  luxo: 'Luxo'
}

export const DESCRICAO_RITMO = {
  tranquilo: '3 atrações por dia, com tempo livre',
  moderado: '5 atrações por dia, ritmo equilibrado',
  intenso: '7 atrações por dia, o máximo por perto'
}

export const DESCRICAO_ESTILO = {
  mochilao: 'Hostels e comida simples',
  economico: 'Hotéis simples e bons preços',
  conforto: 'Hotéis confortáveis e mobilidade',
  luxo: 'Hotéis 5 estrelas e alta gastronomia'
}
