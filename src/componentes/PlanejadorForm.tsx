import { useState } from 'react'
import type { Destino, EstiloViagem, Interesse, PreferenciasViagem, Ritmo } from '../tipos'
import { INTERESSES_ROTULOS, LISTA_INTERESSES } from '../dados/destinos'
import { DESCRICAO_ESTILO, DESCRICAO_RITMO, ROTULOS_ESTILO, ROTULOS_RITMO } from '../dados/paleta'

interface PropsPlanejador {
  destinos: Destino[]
  preferencias: PreferenciasViagem
  aoMudar: (preferencias: PreferenciasViagem) => void
  aoGerar: () => void
  aoVoltar: () => void
}

const RITMOS: Ritmo[] = ['tranquilo', 'moderado', 'intenso']
const ESTILOS: EstiloViagem[] = ['mochilao', 'economico', 'conforto', 'luxo']

export function PlanejadorForm({ destinos, preferencias, aoMudar, aoGerar, aoVoltar }: PropsPlanejador) {
  const [erro, setErro] = useState<string | null>(null)

  function atualizar<C extends keyof PreferenciasViagem>(campo: C, valor: PreferenciasViagem[C]): void {
    aoMudar({ ...preferencias, [campo]: valor })
  }

  function alternarDestino(id: string): void {
    const selecionados = preferencias.destinoIds.includes(id)
      ? preferencias.destinoIds.filter((item) => item !== id)
      : [...preferencias.destinoIds, id]
    atualizar('destinoIds', selecionados)
  }

  function alternarInteresse(interesse: Interesse): void {
    const selecionados = preferencias.interesses.includes(interesse)
      ? preferencias.interesses.filter((item) => item !== interesse)
      : [...preferencias.interesses, interesse]
    atualizar('interesses', selecionados)
  }

  function validar(): string | null {
    if (preferencias.destinoIds.length === 0) {
      return 'Escolha pelo menos um destino para montar o roteiro.'
    }

    if (preferencias.numDias < 1) {
      return 'Informe pelo menos 1 dia de viagem.'
    }

    if (preferencias.numPessoas < 1) {
      return 'Informe pelo menos 1 viajante.'
    }

    return null
  }

  function gerar(): void {
    const mensagem = validar()
    setErro(mensagem)

    if (!mensagem) {
      aoGerar()
    }
  }

  const destinosSelecionados = destinos.filter((destino) => preferencias.destinoIds.includes(destino.id))

  return (
    <main className="container painel-planejador">
      <div>
        <button className="botao botao--claro" style={{ marginBottom: '18px' }} onClick={aoVoltar}>
          ← Voltar
        </button>

        <div className="bloco">
          <div className="bloco__cabecalho">
            <span className="bloco__numero">1</span>
            <div>
              <h2 className="bloco__titulo">Para onde você vai?</h2>
              <p className="bloco__dica">Selecione uma ou mais cidades. Cada uma tem uma base curada de pontos.</p>
            </div>
          </div>
          <div className="grade-destinos">
            {destinos.map((destino) => {
              const selecionado = preferencias.destinoIds.includes(destino.id)

              return (
                <button
                  key={destino.id}
                  className={selecionado ? 'cartao-destino cartao-destino--selecionado' : 'cartao-destino'}
                  onClick={() => alternarDestino(destino.id)}
                >
                  <div className="cartao-destino__emoji">{destino.emoji}</div>
                  <h3>{destino.nome}</h3>
                  <div className="cartao-destino__pais">
                    {destino.pais} · {destino.continente}
                  </div>
                  <div className="cartao-destino__marcador">
                    <span>{destino.pontos.length} pontos</span>
                    <span>{selecionado ? '✓ Selecionado' : 'Selecionar'}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div className="bloco">
          <div className="bloco__cabecalho">
            <span className="bloco__numero">2</span>
            <div>
              <h2 className="bloco__titulo">Quando e por quantos dias?</h2>
              <p className="bloco__dica">Esses dados geram o calendário do roteiro, dia a dia.</p>
            </div>
          </div>
          <div className="grade-campos">
            <div className="campo">
              <label className="campo__rotulo" htmlFor="dataInicio">
                Data de início
              </label>
              <input
                id="dataInicio"
                type="date"
                className="entrada-data"
                value={preferencias.dataInicio}
                onChange={(evento) => atualizar('dataInicio', evento.target.value)}
              />
            </div>
            <div className="campo">
              <label className="campo__rotulo" htmlFor="numDias">
                Dias de viagem
              </label>
              <input
                id="numDias"
                type="number"
                min={1}
                max={30}
                className="entrada-numero"
                value={preferencias.numDias}
                onChange={(evento) => atualizar('numDias', Number(evento.target.value))}
              />
            </div>
          </div>
        </div>

        <div className="bloco">
          <div className="bloco__cabecalho">
            <span className="bloco__numero">3</span>
            <div>
              <h2 className="bloco__titulo">Quem vai e como vocês viajam?</h2>
              <p className="bloco__dica">O estilo e o ritmo mudam os custos, os horários e a quantidade de pontos por dia.</p>
            </div>
          </div>
          <div className="grade-campos">
            <div className="campo">
              <label className="campo__rotulo" htmlFor="numPessoas">
                Número de pessoas
              </label>
              <input
                id="numPessoas"
                type="number"
                min={1}
                max={20}
                className="entrada-numero"
                value={preferencias.numPessoas}
                onChange={(evento) => atualizar('numPessoas', Number(evento.target.value))}
              />
            </div>
            <div className="campo">
              <label className="campo__rotulo" htmlFor="orcamentoPessoa">
                Orçamento por pessoa <span>(R$, opcional)</span>
              </label>
              <input
                id="orcamentoPessoa"
                type="number"
                min={0}
                step={100}
                className="entrada-numero"
                value={preferencias.orcamentoPessoa}
                onChange={(evento) => atualizar('orcamentoPessoa', Number(evento.target.value))}
              />
            </div>
          </div>

          <div className="campo">
            <span className="campo__rotulo">Estilo da viagem</span>
            <div className="segmentado">
              {ESTILOS.map((estilo) => (
                <button
                  key={estilo}
                  title={DESCRICAO_ESTILO[estilo]}
                  className={
                    preferencias.estilo === estilo ? 'segmentado__opcao segmentado__opcao--ativa' : 'segmentado__opcao'
                  }
                  onClick={() => atualizar('estilo', estilo)}
                >
                  {ROTULOS_ESTILO[estilo]}
                </button>
              ))}
            </div>
          </div>

          <div className="campo">
            <span className="campo__rotulo">Ritmo</span>
            <div className="segmentado">
              {RITMOS.map((ritmo) => (
                <button
                  key={ritmo}
                  title={DESCRICAO_RITMO[ritmo]}
                  className={
                    preferencias.ritmo === ritmo ? 'segmentado__opcao segmentado__opcao--ativa' : 'segmentado__opcao'
                  }
                  onClick={() => atualizar('ritmo', ritmo)}
                >
                  {ROTULOS_RITMO[ritmo]}
                </button>
              ))}
            </div>
            <p className="bloco__dica" style={{ marginTop: '8px' }}>
              {DESCRICAO_RITMO[preferencias.ritmo]}.
            </p>
          </div>
        </div>

        <div className="bloco">
          <div className="bloco__cabecalho">
            <span className="bloco__numero">4</span>
            <div>
              <h2 className="bloco__titulo">O que vocês gostam?</h2>
              <p className="bloco__dica">Opcional. Usamos isso para priorizar os pontos que combinam com vocês.</p>
            </div>
          </div>
          <div className="chips">
            {LISTA_INTERESSES.map((interesse) => (
              <button
                key={interesse}
                className={preferencias.interesses.includes(interesse) ? 'chip chip--ativo' : 'chip'}
                onClick={() => alternarInteresse(interesse)}
              >
                {INTERESSES_ROTULOS[interesse]}
              </button>
            ))}
          </div>
        </div>

        <div className="bloco">
          <div className="bloco__cabecalho">
            <span className="bloco__numero">5</span>
            <div>
              <h2 className="bloco__titulo">O que incluir no roteiro?</h2>
              <p className="bloco__dica">Você pode desligar o que não quiser estimar.</p>
            </div>
          </div>
          <div className="interruptor">
            <div className="interruptor__texto">
              <strong>Refeições sugeridas</strong>
              <span>Café, almoço e jantar com restaurantes reais e faixa de preço.</span>
            </div>
            <button
              className={preferencias.incluirRefeicoes ? 'botao-toggle botao-toggle--ativo' : 'botao-toggle'}
              onClick={() => atualizar('incluirRefeicoes', !preferencias.incluirRefeicoes)}
              aria-label="Alternar refeições sugeridas"
            />
          </div>
          <div className="interruptor">
            <div className="interruptor__texto">
              <strong>Estimativa de hospedagem</strong>
              <span>Calcula as noites conforme o estilo escolhido.</span>
            </div>
            <button
              className={preferencias.incluirHospedagem ? 'botao-toggle botao-toggle--ativo' : 'botao-toggle'}
              onClick={() => atualizar('incluirHospedagem', !preferencias.incluirHospedagem)}
              aria-label="Alternar estimativa de hospedagem"
            />
          </div>
        </div>
      </div>

      <aside className="barra-resumo">
        <h3>Resumo da viagem</h3>
        <div className="resumo-linha">
          <span className="resumo-linha__rotulo">Destinos</span>
          <span className="resumo-linha__valor">
            {destinosSelecionados.length > 0 ? destinosSelecionados.map((destino) => destino.nome).join(', ') : '—'}
          </span>
        </div>
        <div className="resumo-linha">
          <span className="resumo-linha__rotulo">Dias</span>
          <span className="resumo-linha__valor">{preferencias.numDias}</span>
        </div>
        <div className="resumo-linha">
          <span className="resumo-linha__rotulo">Pessoas</span>
          <span className="resumo-linha__valor">{preferencias.numPessoas}</span>
        </div>
        <div className="resumo-linha">
          <span className="resumo-linha__rotulo">Estilo</span>
          <span className="resumo-linha__valor">{ROTULOS_ESTILO[preferencias.estilo]}</span>
        </div>
        <div className="resumo-linha">
          <span className="resumo-linha__rotulo">Ritmo</span>
          <span className="resumo-linha__valor">{ROTULOS_RITMO[preferencias.ritmo]}</span>
        </div>
        <div className="resumo-linha">
          <span className="resumo-linha__rotulo">Interesses</span>
          <span className="resumo-linha__valor">{preferencias.interesses.length || '—'}</span>
        </div>

        <button
          className="botao botao--primario botao--bloco botao--grande"
          style={{ marginTop: '20px' }}
          onClick={gerar}
        >
          Gerar roteiro
        </button>

        {erro && <div className="aviso-validacao">{erro}</div>}

        <div className="alerta">
          Os valores são estimativas em reais por pessoa, com base em faixas médias de mercado e no estilo escolhido.
        </div>
      </aside>
    </main>
  )
}
