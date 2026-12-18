import { Fragment, useEffect, useMemo } from 'react'
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import type { Roteiro } from '../tipos'
import { corDoDia } from '../dados/paleta'

interface PropsMapa {
  roteiro: Roteiro
}

function criarIcone(numero: number, cor: string): L.DivIcon {
  return L.divIcon({
    className: 'marcador-dia',
    html: `<div class="marcador-dia__bolha" style="background:${cor}">${numero}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -14]
  })
}

function AjustarVisao({ pontos }: { pontos: [number, number][] }) {
  const mapa = useMap()
  const assinatura = pontos.map((ponto) => ponto.join(',')).join('|')

  useEffect(() => {
    if (pontos.length > 0) {
      mapa.fitBounds(L.latLngBounds(pontos), { padding: [40, 40] })
    }
  }, [assinatura, mapa])

  return null
}

export function MapaRoteiro({ roteiro }: PropsMapa) {
  const centro = roteiro.destinos[0]?.centro ?? { lat: 0, lng: 0 }

  const pontos = useMemo<[number, number][]>(
    () => roteiro.dias.flatMap((dia) => dia.paradas.map((parada) => [parada.ponto.lat, parada.ponto.lng] as [number, number])),
    [roteiro]
  )

  return (
    <section className="painel-mapa">
      <MapContainer
        className="mapa"
        center={[centro.lat, centro.lng]}
        zoom={12}
        scrollWheelZoom={false}
        key={`${roteiro.destinos.map((d) => d.id).join('-')}-${roteiro.dias.length}`}
      >
        <TileLayer
          attribution='&copy; colaboradores do <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {roteiro.dias.map((dia) => {
          const cor = corDoDia(dia.numero)
          const traco = dia.paradas.map((parada) => [parada.ponto.lat, parada.ponto.lng] as [number, number])

          return (
            <Fragment key={dia.numero}>
              <Polyline positions={traco} pathOptions={{ color: cor, weight: 4, opacity: 0.75 }} />
              {dia.paradas.map((parada) => (
                <Marker
                  key={`${dia.numero}-${parada.ordem}-${parada.ponto.id}`}
                  position={[parada.ponto.lat, parada.ponto.lng]}
                  icon={criarIcone(parada.ordem, cor)}
                >
                  <Popup>
                    <strong>
                      Dia {dia.numero} · {parada.inicio}–{parada.fim}
                    </strong>
                    <br />
                    {parada.ponto.nome}
                    <br />
                    <span>{parada.ponto.categoria}</span>
                  </Popup>
                </Marker>
              ))}
            </Fragment>
          )
        })}
        <AjustarVisao pontos={pontos} />
      </MapContainer>
      <div className="mapa-legenda">
        {roteiro.dias.map((dia) => (
          <span className="mapa-legenda__item" key={dia.numero}>
            <span className="mapa-legenda__ponto" style={{ background: corDoDia(dia.numero) }} />
            Dia {dia.numero} · {dia.destino.nome} · {dia.distanciaKm.toFixed(1)} km
          </span>
        ))}
      </div>
    </section>
  )
}
