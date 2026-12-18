export type Categoria =
  | 'monumento'
  | 'museu'
  | 'igreja'
  | 'parque'
  | 'miradouro'
  | 'bairro'
  | 'praia'
  | 'mercado'
  | 'compras'
  | 'vida-noturna'
  | 'experiencia'
  | 'gastronomia'

export type Interesse =
  | 'cultura'
  | 'historia'
  | 'arte'
  | 'natureza'
  | 'gastronomia'
  | 'aventura'
  | 'vida-noturna'
  | 'compras'
  | 'familia'
  | 'romantico'
  | 'religioso'
  | 'relaxamento'
  | 'esporte'

export type Refeicao = 'cafe' | 'almoco' | 'jantar'

export type TipoPonto = 'atracao' | 'restaurante'

export interface PontoTuristico {
  id: string
  nome: string
  categoria: Categoria
  interesses: Interesse[]
  tipo: TipoPonto
  lat: number
  lng: number
  duracaoMin: number
  custoPessoa: number
  horario: string
  rating: number
  descricao: string
  refeicao?: Refeicao
}

export interface Destino {
  id: string
  nome: string
  pais: string
  continente: string
  emoji: string
  descricao: string
  centro: Coordenada
  pontos: PontoTuristico[]
}

export interface Coordenada {
  lat: number
  lng: number
}

export type Ritmo = 'tranquilo' | 'moderado' | 'intenso'

export type Tela = 'landing' | 'planejar' | 'roteiro'

export type EstiloViagem = 'mochilao' | 'economico' | 'conforto' | 'luxo'

export interface PreferenciasViagem {
  destinoIds: string[]
  dataInicio: string
  numDias: number
  numPessoas: number
  ritmo: Ritmo
  estilo: EstiloViagem
  orcamentoPessoa: number
  interesses: Interesse[]
  incluirRefeicoes: boolean
  incluirHospedagem: boolean
}

export type ModoDeslocamento = 'a-pe' | 'transporte' | 'carro'

export interface Parada {
  ponto: PontoTuristico
  ordem: number
  inicio: string
  fim: string
  duracaoMin: number
  distanciaAnteriorKm: number
  tempoDeslocamentoMin: number
  modoDeslocamento: ModoDeslocamento | null
  custoDeslocamentoPessoa: number
  custoPontoPessoa: number
}

export interface CustoDia {
  alimentacao: number
  atracoes: number
  transporte: number
  hospedagem: number
}

export interface DiaRoteiro {
  numero: number
  data: string
  destino: Destino
  paradas: Parada[]
  distanciaKm: number
  duracaoTotalMin: number
  custoPessoa: CustoDia
}

export interface ResumoCusto {
  alimentacao: number
  atracoes: number
  transporte: number
  hospedagem: number
  total: number
}

export interface Roteiro {
  preferencias: PreferenciasViagem
  destinos: Destino[]
  dias: DiaRoteiro[]
  resumoPessoa: ResumoCusto
  resumoGrupo: ResumoCusto
  distanciaTotalKm: number
  totalParadas: number
}
