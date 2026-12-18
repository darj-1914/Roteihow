import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { PontoTuristico, Roteiro } from '../tipos'
import { formatarData, formatarDuracao, formatarMoeda } from './formato'
import { ROTULOS_MODO } from '../dados/paleta'

interface DocumentoComTabela extends jsPDF {
  lastAutoTable?: { finalY: number }
}

function descricaoDeslocamento(modo: string | null, minutos: number): string {
  if (!modo) {
    return '—'
  }

  if (minutos <= 0) {
    return 'No local'
  }

  return `${ROTULOS_MODO[modo]} ${minutos}min`
}

function nomeComTipo(ponto: PontoTuristico): string {
  return ponto.tipo === 'restaurante' ? `${ponto.nome} (refeição)` : ponto.nome
}

export function exportarRoteiroPdf(roteiro: Roteiro): void {
  const documento = new jsPDF({ unit: 'pt', format: 'a4' }) as DocumentoComTabela
  const larguraPagina = documento.internal.pageSize.getWidth()
  let posicaoY = 56

  documento.setFont('helvetica', 'bold')
  documento.setFontSize(20)
  documento.setTextColor(15, 118, 110)
  documento.text('Roteihow', 40, posicaoY)
  posicaoY += 22

  documento.setTextColor(15, 23, 42)
  documento.setFontSize(13)
  documento.text('Roteiro de viagem personalizado', 40, posicaoY)
  posicaoY += 22

  documento.setFont('helvetica', 'normal')
  documento.setFontSize(10)
  documento.setTextColor(91, 107, 130)

  const destinosTexto = roteiro.destinos.map((destino) => destino.nome).join(' + ')
  const ultimoDia = roteiro.dias[roteiro.dias.length - 1]
  const periodoTexto = `${formatarData(roteiro.preferencias.dataInicio)} a ${formatarData(
    ultimoDia ? ultimoDia.data : roteiro.preferencias.dataInicio
  )}`
  const pessoasTexto = `${roteiro.preferencias.numPessoas} ${roteiro.preferencias.numPessoas === 1 ? 'pessoa' : 'pessoas'}`

  documento.text(`${destinosTexto}  ·  ${periodoTexto}  ·  ${pessoasTexto}`, 40, posicaoY)
  posicaoY += 15
  documento.text(
    `Distância total: ${roteiro.distanciaTotalKm.toFixed(1)} km  ·  Paradas: ${roteiro.totalParadas}  ·  Dias: ${roteiro.dias.length}`,
    40,
    posicaoY
  )
  posicaoY += 15
  documento.text(
    `Custo por pessoa: ${formatarMoeda(roteiro.resumoPessoa.total)}  ·  Total do grupo: ${formatarMoeda(
      roteiro.resumoGrupo.total
    )}`,
    40,
    posicaoY
  )
  posicaoY += 15
  documento.text(
    `Alimentação ${formatarMoeda(roteiro.resumoPessoa.alimentacao)}  ·  Atrações ${formatarMoeda(
      roteiro.resumoPessoa.atracoes
    )}  ·  Transporte ${formatarMoeda(roteiro.resumoPessoa.transporte)}  ·  Hospedagem ${formatarMoeda(
      roteiro.resumoPessoa.hospedagem
    )}`,
    40,
    posicaoY
  )
  posicaoY += 24

  roteiro.dias.forEach((dia) => {
    if (posicaoY > 730) {
      documento.addPage()
      posicaoY = 56
    }

    documento.setFont('helvetica', 'bold')
    documento.setFontSize(12)
    documento.setTextColor(15, 23, 42)
    documento.text(`Dia ${dia.numero} · ${formatarData(dia.data)} · ${dia.destino.nome}`, 40, posicaoY)
    posicaoY += 6

    autoTable(documento, {
      startY: posicaoY + 6,
      head: [['Horário', 'Local', 'Duração', 'Deslocamento', 'Km', 'Custo']],
      body: dia.paradas.map((parada) => [
        `${parada.inicio}-${parada.fim}`,
        nomeComTipo(parada.ponto),
        formatarDuracao(parada.duracaoMin),
        descricaoDeslocamento(parada.modoDeslocamento, parada.tempoDeslocamentoMin),
        parada.ordem === 1 ? '—' : parada.distanciaAnteriorKm.toFixed(1),
        parada.custoPontoPessoa > 0 ? formatarMoeda(parada.custoPontoPessoa) : 'Grátis'
      ]),
      styles: { fontSize: 8, cellPadding: 4, textColor: [15, 23, 42] },
      headStyles: { fillColor: [15, 118, 110], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [244, 247, 251] },
      columnStyles: {
        0: { cellWidth: 62 },
        2: { cellWidth: 46 },
        3: { cellWidth: 90 },
        4: { cellWidth: 36 },
        5: { cellWidth: 58 }
      },
      margin: { left: 40, right: 40 },
      theme: 'grid'
    })

    posicaoY = documento.lastAutoTable ? documento.lastAutoTable.finalY : posicaoY
    posicaoY += 16

    documento.setFont('helvetica', 'normal')
    documento.setFontSize(8)
    documento.setTextColor(91, 107, 130)
    documento.text(
      `Total do dia: ${dia.distanciaKm.toFixed(1)} km  ·  ${formatarDuracao(dia.duracaoTotalMin)}  ·  ${formatarMoeda(
        dia.custoPessoa.alimentacao + dia.custoPessoa.atracoes + dia.custoPessoa.transporte
      )} por pessoa`,
      40,
      posicaoY
    )
    posicaoY += 22
  })

  documento.setFontSize(8)
  documento.setTextColor(148, 163, 184)
  documento.text('Valores estimados em reais, sujeitos a variação.', 40, documento.internal.pageSize.getHeight() - 30)
  documento.text('Gerado por Roteihow', larguraPagina - 40, documento.internal.pageSize.getHeight() - 30, {
    align: 'right'
  })

  documento.save('roteiro-roteihow.pdf')
}
