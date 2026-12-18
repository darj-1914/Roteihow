import type { Roteiro } from '../tipos'
import { formatarMoeda } from '../motor/formato'

interface PropsResumo {
  roteiro: Roteiro
}

export function ResumoCustos({ roteiro }: PropsResumo) {
  const { resumoPessoa, resumoGrupo, distanciaTotalKm, totalParadas, preferencias } = roteiro

  const categorias = [
    { rotulo: '🍽️ Alimentação', valor: resumoPessoa.alimentacao },
    { rotulo: '🎟️ Atrações', valor: resumoPessoa.atracoes },
    { rotulo: '🚇 Transporte', valor: resumoPessoa.transporte },
    { rotulo: '🛏️ Hospedagem', valor: resumoPessoa.hospedagem }
  ]

  return (
    <section>
      <div className="legenda-total">
        <div className="legenda-total__item">
          Total por pessoa
          <strong>{formatarMoeda(resumoPessoa.total)}</strong>
        </div>
        <div className="legenda-total__item">
          Total do grupo ({preferencias.numPessoas} {preferencias.numPessoas === 1 ? 'pessoa' : 'pessoas'})
          <strong>{formatarMoeda(resumoGrupo.total)}</strong>
        </div>
        <div className="legenda-total__item">
          Distância total
          <strong>{distanciaTotalKm.toFixed(1)} km</strong>
        </div>
        <div className="legenda-total__item">
          Paradas no roteiro
          <strong>{totalParadas}</strong>
        </div>
      </div>

      <div className="grade-custos">
        {categorias.map((categoria) => (
          <div className="cartao-custo" key={categoria.rotulo}>
            <div className="cartao-custo__rotulo">{categoria.rotulo}</div>
            <div className="cartao-custo__valor">{formatarMoeda(categoria.valor)}</div>
            <div className="cartao-custo__nota">
              grupo: {formatarMoeda(categoria.valor * preferencias.numPessoas)}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
