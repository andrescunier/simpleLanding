import { useLang } from '../i18n'
import { LogoMark } from './BrandLogo'

/**
 * Circuito Agentes ● / APIs ■.
 * Izquierda: sistemas (cuadrados). Centro: Simple. Derecha: agentes (círculos con foto real).
 */
export default function HeroCircuit() {
  const { t } = useLang()
  const g = t.hero.graph
  const actors = g.agents
    .map((id) => t.actors.list.find((a) => a.id === id))
    .filter(Boolean)

  // Coordenadas en un lienzo 560x520
  const W = 560
  const H = 520
  const hub = { x: 280, y: 260 }
  const apiX = 70
  const agentX = 490
  const spread = (n, i) => 70 + (i * (H - 140)) / Math.max(1, n - 1)

  const apiPts = g.apis.map((_, i) => ({ x: apiX, y: spread(g.apis.length, i) }))
  const agentPts = actors.map((_, i) => ({ x: agentX, y: spread(actors.length, i) }))

  const curve = (a, b) => {
    const mx = (a.x + b.x) / 2
    return `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`
  }

  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full overflow-visible"
        role="img"
        aria-label={g.aria}
      >
        <defs>
          <linearGradient id="hc-in" x1="0" x2="1">
            <stop offset="0" stopColor="#f4f5f0" stopOpacity="0.15" />
            <stop offset="1" stopColor="#1ec98a" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="hc-out" x1="0" x2="1">
            <stop offset="0" stopColor="#1ec98a" stopOpacity="0.9" />
            <stop offset="1" stopColor="#f4f5f0" stopOpacity="0.15" />
          </linearGradient>
          {actors.map((a) => (
            <clipPath key={a.id} id={`hc-clip-${a.id}`}>
              <circle cx="0" cy="0" r="30" />
            </clipPath>
          ))}
        </defs>

        {/* líneas API → hub */}
        {apiPts.map((p, i) => (
          <g key={`in-${i}`}>
            <path d={curve({ x: p.x + 34, y: p.y }, { x: hub.x - 52, y: hub.y })} stroke="url(#hc-in)" strokeWidth="1.5" fill="none" />
            <circle r="3.5" fill="#1ec98a" className="hc-dot">
              <animateMotion
                dur={`${3.2 + i * 0.35}s`}
                repeatCount="indefinite"
                begin={`${i * 0.5}s`}
                path={curve({ x: p.x + 34, y: p.y }, { x: hub.x - 52, y: hub.y })}
              />
            </circle>
          </g>
        ))}

        {/* líneas hub → agentes */}
        {agentPts.map((p, i) => (
          <g key={`out-${i}`}>
            <path d={curve({ x: hub.x + 52, y: hub.y }, { x: p.x - 34, y: p.y })} stroke="url(#hc-out)" strokeWidth="1.5" fill="none" />
            <circle r="3.5" fill="#1ec98a">
              <animateMotion
                dur={`${3.4 + i * 0.3}s`}
                repeatCount="indefinite"
                begin={`${0.8 + i * 0.45}s`}
                path={curve({ x: hub.x + 52, y: hub.y }, { x: p.x - 34, y: p.y })}
              />
            </circle>
          </g>
        ))}

        {/* APIs: cuadrados */}
        {apiPts.map((p, i) => (
          <g key={`api-${i}`} transform={`translate(${p.x} ${p.y})`}>
            <rect x="-34" y="-26" width="68" height="52" rx="8" fill="#f4f5f0" />
            <text
              x="0"
              y="4"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#10131a"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              {g.apis[i]}
            </text>
          </g>
        ))}

        {/* Hub */}
        <g transform={`translate(${hub.x} ${hub.y})`}>
          <circle r="86" fill="#1ec98a" fillOpacity="0.08" />
          <circle r="60" fill="#161a22" stroke="#f4f5f0" strokeOpacity="0.12" />
          <g transform="translate(-26 -26)">
            <rect x="3" y="9" width="30" height="30" rx="5" fill="#f4f5f0" />
            <circle cx="33" cy="24" r="13" fill="#1ec98a" />
            <path d="M20 24a13 13 0 0 1 13-13v26a13 13 0 0 1-13-13z" fill="#0f9f6c" />
          </g>
          <text
            x="0"
            y="46"
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill="#f4f5f0"
            fillOpacity="0.7"
            letterSpacing="1.5"
            style={{ fontFamily: 'var(--font-sans)' }}
          >
            {g.hub}
          </text>
        </g>

        {/* Agentes: círculos con foto */}
        {agentPts.map((p, i) => {
          const a = actors[i]
          const name = a.name.split(' · ')[0]
          return (
            <g key={a.id} transform={`translate(${p.x} ${p.y})`}>
              <circle r="33" fill="#1ec98a" />
              <image
                href={`/${a.id}.jpg`}
                x="-30"
                y="-30"
                width="60"
                height="60"
                clipPath={`url(#hc-clip-${a.id})`}
                preserveAspectRatio="xMidYMin slice"
              />
              <text
                x="0"
                y="52"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="#f4f5f0"
                style={{ fontFamily: 'var(--font-sans)' }}
              >
                {name}
              </text>
            </g>
          )
        })}

        {/* Leyendas */}
        <g style={{ fontFamily: 'var(--font-sans)' }} fontSize="11" fontWeight="600" letterSpacing="1.6">
          <rect x={apiX - 34} y={12} width="10" height="10" rx="2" fill="#f4f5f0" />
          <text x={apiX - 18} y={21} fill="#f4f5f0" fillOpacity="0.7">
            {g.legendApis}
          </text>
          <circle cx={agentX - 28} cy={17} r="5" fill="#1ec98a" />
          <text x={agentX - 18} y={21} fill="#f4f5f0" fillOpacity="0.7">
            {g.legendAgents}
          </text>
        </g>
      </svg>
    </div>
  )
}
