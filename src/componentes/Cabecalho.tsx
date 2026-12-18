import type { Tela } from '../tipos'

interface PropsCabecalho {
  telaAtual: Tela
  aoNavegar: (tela: Tela) => void
}

export function Cabecalho({ telaAtual, aoNavegar }: PropsCabecalho) {
  return (
    <header className="cabecalho">
      <div className="container cabecalho__conteudo">
        <button className="marca" onClick={() => aoNavegar('landing')}>
          <span className="marca__simbolo">🗺️</span>
          Roteihow
        </button>
        <nav className="cabecalho__nav">
          <button
            className={telaAtual === 'landing' ? 'botao botao--fantasma' : 'botao botao--claro'}
            onClick={() => aoNavegar('landing')}
          >
            Início
          </button>
          <button className="botao botao--primario" onClick={() => aoNavegar('planejar')}>
            Criar roteiro
          </button>
        </nav>
      </div>
    </header>
  )
}
