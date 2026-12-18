import type {
  Coordenada,
  CustoDia,
  Destino,
  DiaRoteiro,
  EstiloViagem,
  ModoDeslocamento,
  Parada,
  PontoTuristico,
  PreferenciasViagem,
  Refeicao,
  ResumoCusto,
  Ritmo,
  Roteiro
} from '../tipos'
import { distanciaKm, distanciaMinimaAosPontos } from './geo'
import { minutosParaHora, somarDias } from './formato'

const PARADAS_POR_DIA: Record<Ritmo, number> = {
  tranquilo: 3,
  moderado: 5,
  intenso: 7
}

const HORA_INICIO_MIN: Record<Ritmo, number> = {
  tranquilo: 600,
  moderado: 540,
  intenso: 510
}

const VELOCIDADE_CAMINHADA_KMH = 4.5
const TARIFA_TRANSPORTE_PESSOA = 6
const CUSTO_CARRO_POR_KM = 2.8
const MINIMO_CARRO_PESSOA = 10
const LIMITE_CAMINHADA_KM = 1.5
const LIMITE_TRANSPORTE_KM = 12

const ALIMENTACAO_DIA: Record<EstiloViagem, number> = {
  mochilao: 90,
  economico: 170,
  conforto: 320,
  luxo: 650
}

const HOSPEDAGEM_NOITE: Record<EstiloViagem, number> = {
  mochilao: 80,
  economico: 180,
  conforto: 420,
  luxo: 950
}

const ESTILOS_CONFORTO: EstiloViagem[] = ['conforto', 'luxo']

const HORA_CAFE_MIN = 570
const HORA_ALMOCO_MIN = 750
const HORA_JANTAR_MIN = 1110

interface ContextoDia {
  relogio: number
  distanciaTotal: number
  posicao: Coordenada
}

export function gerarRoteiro(preferencias: PreferenciasViagem, destinosSelecionados: Destino[]): Roteiro {
  const distribuicao = distribuirDias(preferencias, destinosSelecionados)
  const dias: DiaRoteiro[] = []
  let numeroDia = 1

  distribuicao.forEach((item) => {
    const grupos = agruparAtracoes(item.destino, item.dias, preferencias)

    grupos.forEach((grupo) => {
      const dia = planejarDia(item.destino, grupo, numeroDia, preferencias)
      dias.push(dia)
      numeroDia += 1
    })
  })

  const resumoPessoa = somarCustos(dias)
  const resumoGrupo = multiplicarCustos(resumoPessoa, preferencias.numPessoas)
  const distanciaTotalKm = dias.reduce((total, dia) => total + dia.distanciaKm, 0)
  const totalParadas = dias.reduce((total, dia) => total + dia.paradas.length, 0)

  return {
    preferencias,
    destinos: destinosSelecionados,
    dias,
    resumoPessoa,
    resumoGrupo,
    distanciaTotalKm,
    totalParadas
  }
}

interface ItemDistribuicao {
  destino: Destino
  dias: number
}

function distribuirDias(preferencias: PreferenciasViagem, destinos: Destino[]): ItemDistribuicao[] {
  if (destinos.length === 0) {
    return []
  }

  if (destinos.length === 1) {
    return [{ destino: destinos[0], dias: preferencias.numDias }]
  }

  const pesos = destinos.map((destino) => contarAtracoes(destino))
  const pesoTotal = pesos.reduce((total, peso) => total + peso, 0)
  const distribuicao: ItemDistribuicao[] = []
  let diasRestantes = preferencias.numDias

  destinos.forEach((destino, indice) => {
    const dias = Math.max(1, Math.round((preferencias.numDias * pesos[indice]) / pesoTotal))
    distribuicao.push({ destino, dias })
    diasRestantes -= dias
  })

  let indiceAjuste = 0
  while (diasRestantes > 0) {
    distribuicao[indiceAjuste % distribuicao.length].dias += 1
    diasRestantes -= 1
    indiceAjuste += 1
  }

  while (diasRestantes < 0) {
    const alvo = distribuicao.find((item) => item.dias > 1)
    if (!alvo) {
      break
    }
    alvo.dias -= 1
    diasRestantes += 1
  }

  return distribuicao
}

function contarAtracoes(destino: Destino): number {
  return destino.pontos.filter((ponto) => ponto.tipo === 'atracao').length
}

function agruparAtracoes(destino: Destino, dias: number, preferencias: PreferenciasViagem): PontoTuristico[][] {
  const paradasPorDia = PARADAS_POR_DIA[preferencias.ritmo]
  const candidatos = ordenarPorPerfil(destino.pontos.filter((ponto) => ponto.tipo === 'atracao'), preferencias)
  const necessarios = dias * paradasPorDia
  const selecionados = candidatos.slice(0, Math.min(candidatos.length, necessarios))

  if (selecionados.length === 0) {
    return []
  }

  const totalDias = Math.min(dias, selecionados.length)
  const sementes = escolherSementes(selecionados, totalDias)
  const grupos: PontoTuristico[][] = sementes.map((semente) => [semente])
  const usados = new Set<string>(sementes.map((semente) => semente.id))
  const excedentes: PontoTuristico[] = []

  selecionados.forEach((ponto) => {
    if (usados.has(ponto.id)) {
      return
    }

    let indiceGrupo = 0
    let menorDistancia = Number.POSITIVE_INFINITY

    sementes.forEach((semente, indice) => {
      if (grupos[indice].length >= paradasPorDia) {
        return
      }
      const distancia = distanciaKm(semente, ponto)
      if (distancia < menorDistancia) {
        menorDistancia = distancia
        indiceGrupo = indice
      }
    })

    if (menorDistancia === Number.POSITIVE_INFINITY) {
      excedentes.push(ponto)
      return
    }

    grupos[indiceGrupo].push(ponto)
    usados.add(ponto.id)
  })

  excedentes.forEach((ponto) => {
    const grupoDisponivel = grupos
      .map((grupo, indice) => ({ grupo, indice }))
      .filter((item) => item.grupo.length < paradasPorDia)
      .sort((a, b) => grupoDistancia(a.grupo, ponto) - grupoDistancia(b.grupo, ponto))[0]

    if (grupoDisponivel) {
      grupoDisponivel.grupo.push(ponto)
    }
  })

  return grupos.filter((grupo) => grupo.length > 0)
}

function grupoDistancia(grupo: PontoTuristico[], ponto: PontoTuristico): number {
  return distanciaMinimaAosPontos(ponto, grupo)
}

function escolherSementes(pontos: PontoTuristico[], quantidade: number): PontoTuristico[] {
  const sementes: PontoTuristico[] = []
  const ordenadosPorNota = [...pontos].sort((a, b) => b.rating - a.rating)

  while (sementes.length < quantidade && sementes.length < pontos.length) {
    if (sementes.length === 0) {
      sementes.push(ordenadosPorNota[0])
      continue
    }

    const proxima = pontos
      .filter((ponto) => !sementes.some((semente) => semente.id === ponto.id))
      .reduce((melhor, ponto) => {
        const distancia = distanciaMinimaAosPontos(ponto, sementes)
        const melhorDistancia = distanciaMinimaAosPontos(melhor, sementes)

        return distancia > melhorDistancia ? ponto : melhor
      })

    sementes.push(proxima)
  }

  return sementes
}

function ordenarPorPerfil(pontos: PontoTuristico[], preferencias: PreferenciasViagem): PontoTuristico[] {
  return [...pontos].sort((a, b) => pontuarPonto(b, preferencias) - pontuarPonto(a, preferencias))
}

function pontuarPonto(ponto: PontoTuristico, preferencias: PreferenciasViagem): number {
  const afinidade = preferencias.interesses.filter((interesse) => ponto.interesses.includes(interesse)).length
  const bonusImperdivel = ponto.rating >= 9.2 ? 1.5 : 0
  const penalidadeOrcamento =
    preferencias.orcamentoPessoa > 0 && ponto.custoPessoa > preferencias.orcamentoPessoa * 0.2 ? 0.6 : 0

  return ponto.rating + afinidade * 1.4 + bonusImperdivel - penalidadeOrcamento
}

function planejarDia(
  destino: Destino,
  pontosDoDia: PontoTuristico[],
  numeroDia: number,
  preferencias: PreferenciasViagem
): DiaRoteiro {
  const restaurantes = destino.pontos.filter((ponto) => ponto.tipo === 'restaurante')
  const restaurantesUsados = new Set<string>()
  const paradas: Parada[] = []
  const contexto: ContextoDia = {
    relogio: HORA_INICIO_MIN[preferencias.ritmo],
    distanciaTotal: 0,
    posicao: destino.centro
  }
  const rota = ordenarPorProximidade(pontosDoDia)

  if (preferencias.incluirRefeicoes && contexto.relogio <= HORA_CAFE_MIN) {
    const cafe = escolherRestaurante(restaurantes, 'cafe', contexto.posicao, restaurantesUsados)
    if (cafe) {
      paradas.push(criarParada(cafe, contexto, preferencias, paradas.length + 1))
    }
  }

  let almocoFeito = false

  rota.forEach((ponto) => {
    if (preferencias.incluirRefeicoes && !almocoFeito && contexto.relogio >= HORA_ALMOCO_MIN) {
      const almoco = escolherRestaurante(restaurantes, 'almoco', contexto.posicao, restaurantesUsados)
      if (almoco) {
        paradas.push(criarParada(almoco, contexto, preferencias, paradas.length + 1))
      }
      almocoFeito = true
    }

    paradas.push(criarParada(ponto, contexto, preferencias, paradas.length + 1))
  })

  if (preferencias.incluirRefeicoes && contexto.relogio >= HORA_JANTAR_MIN) {
    const jantar = escolherRestaurante(restaurantes, 'jantar', contexto.posicao, restaurantesUsados)
    if (jantar) {
      paradas.push(criarParada(jantar, contexto, preferencias, paradas.length + 1))
    }
  }

  return {
    numero: numeroDia,
    data: somarDias(preferencias.dataInicio, numeroDia - 1),
    destino,
    paradas,
    distanciaKm: arredondar(contexto.distanciaTotal, 1),
    duracaoTotalMin: calcularDuracao(paradas),
    custoPessoa: calcularCustoDia(paradas, preferencias, destino, numeroDia)
  }
}

function criarParada(
  ponto: PontoTuristico,
  contexto: ContextoDia,
  preferencias: PreferenciasViagem,
  ordem: number
): Parada {
  const distancia = arredondar(distanciaKm(contexto.posicao, ponto), 1)
  const modo = definirModo(distancia, preferencias.estilo)
  const tempoDeslocamento = calcularTempoDeslocamento(distancia, modo)
  const custoDeslocamento = calcularCustoDeslocamento(distancia, modo, preferencias.numPessoas)
  const inicio = contexto.relogio + tempoDeslocamento

  contexto.relogio = inicio + ponto.duracaoMin
  contexto.distanciaTotal += distancia
  contexto.posicao = ponto

  return {
    ponto,
    ordem,
    inicio: minutosParaHora(inicio),
    fim: minutosParaHora(contexto.relogio),
    duracaoMin: ponto.duracaoMin,
    distanciaAnteriorKm: distancia,
    tempoDeslocamentoMin: tempoDeslocamento,
    modoDeslocamento: modo,
    custoDeslocamentoPessoa: custoDeslocamento,
    custoPontoPessoa: ponto.custoPessoa
  }
}

function ordenarPorProximidade(pontos: PontoTuristico[]): PontoTuristico[] {
  if (pontos.length <= 2) {
    return [...pontos]
  }

  const restantes = [...pontos]
  const ordenados: PontoTuristico[] = []
  const primeiro = restantes.reduce((melhor, ponto) => (ponto.rating > melhor.rating ? ponto : melhor))
  ordenados.push(primeiro)
  restantes.splice(restantes.indexOf(primeiro), 1)

  while (restantes.length > 0) {
    const atual = ordenados[ordenados.length - 1]
    let indiceMelhor = 0
    let menorDistancia = Number.POSITIVE_INFINITY

    restantes.forEach((ponto, indice) => {
      const distancia = distanciaKm(atual, ponto)
      if (distancia < menorDistancia) {
        menorDistancia = distancia
        indiceMelhor = indice
      }
    })

    ordenados.push(restantes[indiceMelhor])
    restantes.splice(indiceMelhor, 1)
  }

  return ordenados
}

function escolherRestaurante(
  restaurantes: PontoTuristico[],
  refeicao: Refeicao,
  referencia: Coordenada,
  usados: Set<string>
): PontoTuristico | null {
  const candidatos = restaurantes.filter((ponto) => ponto.refeicao === refeicao && !usados.has(ponto.id))

  if (candidatos.length === 0) {
    return null
  }

  const escolhido = candidatos.sort(
    (a, b) => distanciaKm(referencia, a) - distanciaKm(referencia, b) || b.rating - a.rating
  )[0]
  usados.add(escolhido.id)

  return escolhido
}

function definirModo(distancia: number, estilo: EstiloViagem): ModoDeslocamento {
  if (distancia <= LIMITE_CAMINHADA_KM) {
    return 'a-pe'
  }

  const prefereConforto = ESTILOS_CONFORTO.includes(estilo)
  if (prefereConforto && distancia <= LIMITE_TRANSPORTE_KM) {
    return 'carro'
  }

  return distancia <= LIMITE_TRANSPORTE_KM ? 'transporte' : 'carro'
}

function calcularTempoDeslocamento(distancia: number, modo: ModoDeslocamento): number {
  if (distancia <= 0) {
    return 0
  }

  if (modo === 'a-pe') {
    return Math.round((distancia / VELOCIDADE_CAMINHADA_KMH) * 60)
  }

  if (modo === 'transporte') {
    return Math.round(5 + distancia * 3)
  }

  return Math.round(3 + distancia * 2.2)
}

function calcularCustoDeslocamento(distancia: number, modo: ModoDeslocamento, numPessoas: number): number {
  if (modo === 'a-pe' || distancia <= 0) {
    return 0
  }

  if (modo === 'transporte') {
    return TARIFA_TRANSPORTE_PESSOA
  }

  return Math.max(MINIMO_CARRO_PESSOA, arredondar((distancia * CUSTO_CARRO_POR_KM) / numPessoas, 0))
}

function calcularDuracao(paradas: Parada[]): number {
  if (paradas.length === 0) {
    return 0
  }

  const primeira = converterHora(paradas[0].inicio)
  const ultima = converterHora(paradas[paradas.length - 1].fim)

  return ultima - primeira
}

function converterHora(horario: string): number {
  const [hora, minuto] = horario.split(':').map(Number)

  return hora * 60 + minuto
}

function calcularCustoDia(
  paradas: Parada[],
  preferencias: PreferenciasViagem,
  destino: Destino,
  numeroDia: number
): CustoDia {
  const atracoes = paradas
    .filter((parada) => parada.ponto.tipo === 'atracao')
    .reduce((total, parada) => total + parada.custoPontoPessoa, 0)
  const transporte = paradas.reduce((total, parada) => total + parada.custoDeslocamentoPessoa, 0)
  const alimentacao = preferencias.incluirRefeicoes
    ? paradas
        .filter((parada) => parada.ponto.tipo === 'restaurante')
        .reduce((total, parada) => total + parada.custoPontoPessoa, 0)
    : ALIMENTACAO_DIA[preferencias.estilo]
  const hospedagem =
    preferencias.incluirHospedagem && numeroDia < preferencias.numDias && destino.pontos.length > 0
      ? HOSPEDAGEM_NOITE[preferencias.estilo]
      : 0

  return {
    alimentacao: arredondar(alimentacao, 0),
    atracoes: arredondar(atracoes, 0),
    transporte: arredondar(transporte, 0),
    hospedagem: arredondar(hospedagem, 0)
  }
}

function somarCustos(dias: DiaRoteiro[]): ResumoCusto {
  const resumo = dias.reduce(
    (total, dia) => ({
      alimentacao: total.alimentacao + dia.custoPessoa.alimentacao,
      atracoes: total.atracoes + dia.custoPessoa.atracoes,
      transporte: total.transporte + dia.custoPessoa.transporte,
      hospedagem: total.hospedagem + dia.custoPessoa.hospedagem,
      total: 0
    }),
    { alimentacao: 0, atracoes: 0, transporte: 0, hospedagem: 0, total: 0 }
  )

  return {
    ...resumo,
    total: resumo.alimentacao + resumo.atracoes + resumo.transporte + resumo.hospedagem
  }
}

function multiplicarCustos(resumo: ResumoCusto, numPessoas: number): ResumoCusto {
  return {
    alimentacao: resumo.alimentacao * numPessoas,
    atracoes: resumo.atracoes * numPessoas,
    transporte: resumo.transporte * numPessoas,
    hospedagem: resumo.hospedagem * numPessoas,
    total: resumo.total * numPessoas
  }
}

function arredondar(valor: number, casas: number): number {
  const fator = 10 ** casas

  return Math.round(valor * fator) / fator
}
