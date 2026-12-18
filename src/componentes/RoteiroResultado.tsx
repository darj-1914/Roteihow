import type { Roteiro } from '../tipos'
import { formatarData } from '../motor/formato'
import { exportarRoteiroPdf } from '../motor/pdf'
import { INTERESSES_ROTULOS } from '../dados/destinos'
import { ROTULOS_ESTILO, ROTULOS_RITMO } from '../dados/paleta'
import { ResumoCustos } from './ResumoCustos'
import { MapaRoteiro } from './MapaRoteiro'
import { CartaoDia } from './CartaoDia'

interface PropsResultado {
  roteiro: Roteiro
  aoAjustar: () => void
}

export function RoteiroResultado({ roteiro, aoAjustar }: PropsResultado) {
  const primeiroDia = roteiro.dias[0]
  const ultimoDia = roteiro.dias[roteiro.dias.length - 1]
  const nomes = roteiro.destinos.map((destino) => destino.nome).join(' + ')
  const pessoas = roteiro.preferencias.numPessoas

  return (
    <main className="container resultado">
      <div className="resultado__topo">
        <div>
          <button className="botao botao--claro" style={{ marginBottom: '14px' }} onClick={aoAjustar}>
            ← Ajustar roteiro
          </button>
          <h1 className="resultado__titulo">Seu roteiro para {nomes}</h1>
          <p className="resultado__subtitulo">
            {formatarData(primeiroDia.data)} a {formatarData(ultimoDia.data)} · {roteiro.dias.length} dias · {pessoas}{' '}
            {pessoas === 1 ? 'pessoa' : 'pessoas'} · {ROTULOS_ESTILO[roteiro.preferencias.estilo]} · ritmo{' '}
            {ROTULOS_RITMO[roteiro.preferencias.ritmo].toLowerCase()}
          </p>
          <div className="pilulas">
            <span className="pilula pilula--destaque">{roteiro.totalParadas} paradas</span>
            <span className="pilula pilula--destaque">{roteiro.distanciaTotalKm.toFixed(1)} km no total</span>
            {roteiro.preferencias.interesses.map((interesse) => (
              <span className="pilula" key={interesse}>
                {INTERESSES_ROTULOS[interesse]}
              </span>
            ))}
          </div>
        </div>
        <div className="resultado__acoes">
          <button className="botao botao--primario botao--grande" onClick={() => exportarRoteiroPdf(roteiro)}>
            📄 Exportar PDF
          </button>
        </div>
      </div>

      <ResumoCustos roteiro={roteiro} />

      <MapaRoteiro roteiro={roteiro} />

      <h2 className="secao__titulo" style={{ marginBottom: '18px' }}>
        Dia a dia
      </h2>

      {roteiro.dias.map((dia) => (
        <CartaoDia key={dia.numero} dia={dia} />
      ))}

      <p className="bloco__dica" style={{ marginTop: '8px' }}>
        Distâncias calculadas em linha reta entre os pontos (fórmula de Haversine), com tempo de deslocamento estimado por
        modo de transporte. Os valores de custo são estimativas em reais por pessoa.
      </p>
    </main>
  )
}
