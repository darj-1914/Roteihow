import type { DiaRoteiro, Parada } from '../tipos'
import { formatarData, formatarDuracao, formatarMoeda } from '../motor/formato'
import { corDoDia, ROTULOS_MODO } from '../dados/paleta'

interface PropsCartaoDia {
  dia: DiaRoteiro
}

function rotuloCategoria(categoria: string): string {
  return categoria.replace('-', ' ')
}

function tempoDeslocamento(parada: Parada): string {
  if (!parada.modoDeslocamento) {
    return '—'
  }

  if (parada.tempoDeslocamentoMin <= 0) {
    return 'No local'
  }

  return `${ROTULOS_MODO[parada.modoDeslocamento]} · ${parada.tempoDeslocamentoMin} min`
}

export function CartaoDia({ dia }: PropsCartaoDia) {
  const cor = corDoDia(dia.numero)

  return (
    <article className="dia-roteiro">
      <header className="dia-roteiro__cabecalho">
        <div className="dia-roteiro__titulo">
          <span className="dia-roteiro__numero" style={{ background: cor }}>
            DIA
            <br />
            {dia.numero}
          </span>
          <div>
            <h3>
              {dia.destino.emoji} {dia.destino.nome}
            </h3>
            <span className="bloco__dica">
              {formatarData(dia.data)} · {dia.paradas.length} paradas planejadas
            </span>
          </div>
        </div>
        <div className="dia-roteiro__meta">
          <span>
            <strong>{dia.distanciaKm.toFixed(1)} km</strong> no dia
          </span>
          <span>
            <strong>{formatarDuracao(dia.duracaoTotalMin)}</strong> de roteiro
          </span>
          <span>
            <strong>{formatarMoeda(dia.custoPessoa.alimentacao + dia.custoPessoa.atracoes + dia.custoPessoa.transporte)}</strong> por pessoa
          </span>
        </div>
      </header>

      <div className="tabela-wrapper">
        <table className="tabela">
          <thead>
            <tr>
              <th>Horário</th>
              <th>Local</th>
              <th>Duração</th>
              <th>Deslocamento anterior</th>
              <th>Distância</th>
              <th>Custo</th>
            </tr>
          </thead>
          <tbody>
            {dia.paradas.map((parada) => {
              const ehRefeicao = parada.ponto.tipo === 'restaurante'

              return (
                <tr key={`${dia.numero}-${parada.ordem}-${parada.ponto.id}`}>
                  <td className="horario">
                    {parada.inicio}
                    <span className="horario__fim">até {parada.fim}</span>
                  </td>
                  <td>
                    <div className="local">
                      <span className="local__indice" style={{ background: `${cor}22`, color: cor }}>
                        {parada.ordem}
                      </span>
                      <div>
                        <div className="local__nome">
                          {parada.ponto.nome}{' '}
                          <span className={ehRefeicao ? 'etiqueta etiqueta--refeicao' : 'etiqueta etiqueta--atracao'}>
                            {ehRefeicao ? 'Refeição' : rotuloCategoria(parada.ponto.categoria)}
                          </span>
                        </div>
                        <div className="local__detalhe">{parada.ponto.descricao}</div>
                      </div>
                    </div>
                  </td>
                  <td>{formatarDuracao(parada.duracaoMin)}</td>
                  <td className="deslocamento">{tempoDeslocamento(parada)}</td>
                  <td className="km">
                    {parada.ordem === 1 ? '—' : `${parada.distanciaAnteriorKm.toFixed(1)} km`}
                  </td>
                  <td className={parada.custoPontoPessoa > 0 ? 'custo-celula' : 'custo-celula custo-celula--zero'}>
                    {parada.custoPontoPessoa > 0 ? formatarMoeda(parada.custoPontoPessoa) : 'Grátis'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <footer className="dia-roteiro__rodape">
        <span>
          🕒 Início às <strong>{dia.paradas[0]?.inicio ?? '—'}</strong>
        </span>
        <span>
          🏁 Término às <strong>{dia.paradas[dia.paradas.length - 1]?.fim ?? '—'}</strong>
        </span>
        <span>
          📏 <strong>{dia.distanciaKm.toFixed(1)} km</strong> percorridos
        </span>
        <span>
          💸 Alimentação {formatarMoeda(dia.custoPessoa.alimentacao)} · Atrações {formatarMoeda(dia.custoPessoa.atracoes)} ·
          Transporte {formatarMoeda(dia.custoPessoa.transporte)}
          {dia.custoPessoa.hospedagem > 0 ? ` · Hospedagem ${formatarMoeda(dia.custoPessoa.hospedagem)}` : ''}
        </span>
      </footer>
    </article>
  )
}
