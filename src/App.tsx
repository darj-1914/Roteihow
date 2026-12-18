import { useEffect, useMemo, useState } from 'react'
import type { PreferenciasViagem, Roteiro, Tela } from './tipos'
import { DESTINOS } from './dados/destinos'
import { gerarRoteiro } from './motor/roteiro'
import { Cabecalho } from './componentes/Cabecalho'
import { Landing } from './componentes/Landing'
import { PlanejadorForm } from './componentes/PlanejadorForm'
import { RoteiroResultado } from './componentes/RoteiroResultado'

function hojeIso(): string {
  const agora = new Date()
  const ajusteFuso = agora.getTimezoneOffset() * 60000

  return new Date(agora.getTime() - ajusteFuso).toISOString().slice(0, 10)
}

const PREFERENCIAS_INICIAIS: PreferenciasViagem = {
  destinoIds: [],
  dataInicio: hojeIso(),
  numDias: 5,
  numPessoas: 2,
  ritmo: 'moderado',
  estilo: 'conforto',
  orcamentoPessoa: 8000,
  interesses: [],
  incluirRefeicoes: true,
  incluirHospedagem: true
}

export default function App() {
  const [tela, setTela] = useState<Tela>('landing')
  const [preferencias, setPreferencias] = useState<PreferenciasViagem>(PREFERENCIAS_INICIAIS)
  const [roteiro, setRoteiro] = useState<Roteiro | null>(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [tela])

  const destinosSelecionados = useMemo(
    () =>
      preferencias.destinoIds
        .map((id) => DESTINOS.find((destino) => destino.id === id))
        .filter((destino): destino is (typeof DESTINOS)[number] => Boolean(destino)),
    [preferencias.destinoIds]
  )

  function gerar(): void {
    const resultado = gerarRoteiro(preferencias, destinosSelecionados)
    setRoteiro(resultado)
    setTela('roteiro')
  }

  function escolherDestino(id: string): void {
    setPreferencias({ ...preferencias, destinoIds: [id] })
    setTela('planejar')
  }

  return (
    <div className="app">
      <Cabecalho telaAtual={tela} aoNavegar={setTela} />

      {tela === 'landing' && (
        <Landing destinos={DESTINOS} aoCriar={() => setTela('planejar')} aoEscolherDestino={escolherDestino} />
      )}

      {tela === 'planejar' && (
        <PlanejadorForm
          destinos={DESTINOS}
          preferencias={preferencias}
          aoMudar={setPreferencias}
          aoGerar={gerar}
          aoVoltar={() => setTela('landing')}
        />
      )}

      {tela === 'roteiro' && roteiro && (
        <RoteiroResultado roteiro={roteiro} aoAjustar={() => setTela('planejar')} />
      )}

      <footer className="container rodape">
        <span>Roteihow · roteiros de viagem sob medida com horários, km e custos.</span>
        <span>Dados curados manualmente · valores estimados em reais.</span>
      </footer>
    </div>
  )
}
