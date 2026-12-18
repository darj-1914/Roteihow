import type { Destino } from '../tipos'

interface PropsLanding {
  destinos: Destino[]
  aoCriar: () => void
  aoEscolherDestino: (id: string) => void
}

const PASSOS = [
  {
    numero: '01',
    titulo: 'Escolha o destino',
    texto: 'Pode ser uma cidade ou várias na mesma viagem. Cada destino tem uma base curada de pontos.'
  },
  {
    numero: '02',
    titulo: 'Conte como você viaja',
    texto: 'Dias, pessoas, orçamento, ritmo e o que você gosta. Leva menos de 1 minuto.'
  },
  {
    numero: '03',
    titulo: 'Receba o roteiro pronto',
    texto: 'Dia a dia com horários, distâncias em km, deslocamentos, refeições e custos estimados.'
  }
]

const RECURSOS = [
  { icone: '🕒', titulo: 'Cronograma com horários', texto: 'Cada atração com hora de início, fim e tempo médio de visita.' },
  { icone: '📏', titulo: 'Distâncias em km', texto: 'A quilometragem entre cada ponto, somada no fim de cada dia.' },
  { icone: '🗺️', titulo: 'Mapa interativo', texto: 'Todos os pontos numerados no mapa, com a rota de cada dia traçada.' },
  { icone: '💸', titulo: 'Estimativa de custos', texto: 'Alimentação, atrações, transporte e hospedagem por pessoa e por grupo.' },
  { icone: '🍽️', titulo: 'Refeições sugeridas', texto: 'Café, almoço e jantar com restaurantes reais e faixa de preço.' },
  { icone: '📄', titulo: 'Exportar em PDF', texto: 'Leve o roteiro tabulado impresso ou no celular durante a viagem.' }
]

export function Landing({ destinos, aoCriar, aoEscolherDestino }: PropsLanding) {
  return (
    <main>
      <section className="container hero">
        <div>
          <span className="hero__selo">📏 Cada km, horário e custo no lugar</span>
          <h1>
            Seu roteiro de viagem <em>completo</em>, pronto em minutos.
          </h1>
          <p className="hero__subtitulo">
            O Roteihow organiza cada detalhe da sua viagem: o que ver em cada dia, em que horário, quantos km entre os
            pontos, quanto custa e onde comer. Tudo pensado para o seu perfil e o seu orçamento.
          </p>
          <div className="hero__acoes">
            <button className="botao botao--primario botao--grande" onClick={aoCriar}>
              Criar meu roteiro
            </button>
            <a className="botao botao--claro botao--grande" href="#destinos">
              Ver destinos
            </a>
          </div>
          <div className="hero__metricas">
            <div>
              <div className="metrica__valor">{destinos.length} destinos</div>
              <div className="metrica__rotulo">base curada com pontos reais</div>
            </div>
            <div>
              <div className="metrica__valor">{'< 1 min'}</div>
              <div className="metrica__rotulo">para preencher o perfil</div>
            </div>
            <div>
              <div className="metrica__valor">PDF</div>
              <div className="metrica__rotulo">para levar na viagem</div>
            </div>
          </div>
        </div>

        <div className="hero__cartao">
          <div className="hero__cartao-titulo">Exemplo · Dia 1 em Lisboa</div>
          <div className="linha-dia">
            <span className="linha-dia__hora">09:30</span>
            <span className="linha-dia__texto">Castelo de São Jorge</span>
            <span className="linha-dia__tag">2h</span>
          </div>
          <div className="linha-dia">
            <span className="linha-dia__hora">12:15</span>
            <span className="linha-dia__texto">O Velho Eurico · almoço</span>
            <span className="linha-dia__tag">1h</span>
          </div>
          <div className="linha-dia">
            <span className="linha-dia__hora">13:30</span>
            <span className="linha-dia__texto">Miradouro de Santa Luzia</span>
            <span className="linha-dia__tag">0,4 km</span>
          </div>
          <div className="linha-dia">
            <span className="linha-dia__hora">15:40</span>
            <span className="linha-dia__texto">Bairro de Alfama</span>
            <span className="linha-dia__tag">1,1 km</span>
          </div>
          <div className="linha-dia">
            <span className="linha-dia__hora">20:30</span>
            <span className="linha-dia__texto">Clube de Fado · jantar</span>
            <span className="linha-dia__tag">2h</span>
          </div>
        </div>
      </section>

      <section className="container secao">
        <h2 className="secao__titulo">Como o Roteihow planeja por você</h2>
        <p className="secao__descricao">Três passos entre o desejo de viajar e um roteiro completo na mão.</p>
        <div className="grade-recursos">
          {PASSOS.map((passo) => (
            <div className="cartao-recurso" key={passo.numero}>
              <div className="cartao-recurso__icone">{passo.numero}</div>
              <h3>{passo.titulo}</h3>
              <p>{passo.texto}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container secao">
        <h2 className="secao__titulo">Tudo o que seu roteiro inclui</h2>
        <p className="secao__descricao">Cada roteiro é completo, com o nível de detalhe que você leva para o destino.</p>
        <div className="grade-recursos">
          {RECURSOS.map((recurso) => (
            <div className="cartao-recurso" key={recurso.titulo}>
              <div className="cartao-recurso__icone">{recurso.icone}</div>
              <h3>{recurso.titulo}</h3>
              <p>{recurso.texto}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container secao" id="destinos">
        <h2 className="secao__titulo">Destinos em destaque</h2>
        <p className="secao__descricao">
          Curadoria de destinos muito procurados por viajantes brasileiros. Clique em um para começar o roteiro por ele.
        </p>
        <div className="grade-destinos">
          {destinos.map((destino) => (
            <button key={destino.id} className="cartao-destino" onClick={() => aoEscolherDestino(destino.id)}>
              <div className="cartao-destino__emoji">{destino.emoji}</div>
              <h3>{destino.nome}</h3>
              <div className="cartao-destino__pais">
                {destino.pais} · {destino.continente}
              </div>
              <p>{destino.descricao}</p>
              <div className="cartao-destino__marcador">
                <span>{destino.pontos.length} pontos curados</span>
                <span>Planejar →</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="container secao">
        <div className="cartao-recurso" style={{ textAlign: 'center', padding: '44px 24px' }}>
          <h2 className="secao__titulo">Pronto para sua próxima viagem?</h2>
          <p className="secao__descricao" style={{ margin: '10px auto 26px' }}>
            Conte para onde vai e receba um roteiro completo, dia a dia, com horários, km e custos.
          </p>
          <button className="botao botao--primario botao--grande" onClick={aoCriar}>
            Criar roteiro agora
          </button>
        </div>
      </section>
    </main>
  )
}
