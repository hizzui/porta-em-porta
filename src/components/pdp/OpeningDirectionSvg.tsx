import { OPENING_DIRECTION_LABELS } from '../../data/products';
import { OpeningDirection } from '../../types/product';

interface Props {
  direction: OpeningDirection;
}

export function OpeningDirectionSvg({ direction }: Props) {
  const isRightHinge =
    direction === 'RIGHT_IN' || direction === 'RIGHT_OUT' || direction === 'PIVOT_RIGHT';
  const isOutward = direction === 'RIGHT_OUT' || direction === 'LEFT_OUT';
  const isPivot = direction === 'PIVOT_RIGHT' || direction === 'PIVOT_LEFT';

  return (
    <div className="flex flex-col items-center rounded-xl border border-stone-200 bg-[#F7F6F3] p-4">
      <span className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
        Vista Superior · Planta Baixa
      </span>

      <svg
        viewBox="0 0 180 120"
        className="h-28 w-44"
        role="img"
        aria-label={`Diagrama de sentido de abertura: ${OPENING_DIRECTION_LABELS[direction]}`}
      >
        {/* Paredes / Batente */}
        <rect x="10" y="54" width="35" height="12" fill="#27272A" rx="2" />
        <rect x="135" y="54" width="35" height="12" fill="#27272A" rx="2" />

        {/* Rótulos Externo / Interno */}
        <text
          x="90"
          y="14"
          textAnchor="middle"
          className="fill-zinc-400 text-[8.5px] font-semibold"
        >
          AMBIENTE INTERNO (ENTRA)
        </text>
        <text
          x="90"
          y="114"
          textAnchor="middle"
          className="fill-zinc-400 text-[8.5px] font-semibold"
        >
          LADO EXTERNO (OBSERVADOR)
        </text>

        {/* Folha da porta + Arco */}
        {!isPivot && !isOutward && isRightHinge && (
          <>
            <path
              d="M 45 54 A 85 85 0 0 1 130 22"
              fill="none"
              stroke="#92400E"
              strokeDasharray="4 3"
              strokeWidth="1.5"
            />
            <line
              x1="135"
              y1="54"
              x2="88"
              y2="20"
              stroke="#9C6B3B"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="135" cy="54" r="4" fill="#92400E" />
          </>
        )}

        {!isPivot && !isOutward && !isRightHinge && (
          <>
            <path
              d="M 135 54 A 85 85 0 0 0 50 22"
              fill="none"
              stroke="#92400E"
              strokeDasharray="4 3"
              strokeWidth="1.5"
            />
            <line
              x1="45"
              y1="54"
              x2="92"
              y2="20"
              stroke="#9C6B3B"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="45" cy="54" r="4" fill="#92400E" />
          </>
        )}

        {!isPivot && isOutward && isRightHinge && (
          <>
            <path
              d="M 45 66 A 85 85 0 0 0 130 98"
              fill="none"
              stroke="#92400E"
              strokeDasharray="4 3"
              strokeWidth="1.5"
            />
            <line
              x1="135"
              y1="66"
              x2="88"
              y2="100"
              stroke="#9C6B3B"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="135" cy="66" r="4" fill="#92400E" />
          </>
        )}

        {!isPivot && isOutward && !isRightHinge && (
          <>
            <path
              d="M 135 66 A 85 85 0 0 1 50 98"
              fill="none"
              stroke="#92400E"
              strokeDasharray="4 3"
              strokeWidth="1.5"
            />
            <line
              x1="45"
              y1="66"
              x2="92"
              y2="100"
              stroke="#9C6B3B"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="45" cy="66" r="4" fill="#92400E" />
          </>
        )}

        {isPivot && isRightHinge && (
          <>
            <line
              x1="122"
              y1="22"
              x2="112"
              y2="85"
              stroke="#9C6B3B"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="117" cy="60" r="4" fill="#92400E" />
          </>
        )}

        {isPivot && !isRightHinge && (
          <>
            <line
              x1="58"
              y1="22"
              x2="68"
              y2="85"
              stroke="#9C6B3B"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="63" cy="60" r="4" fill="#92400E" />
          </>
        )}
      </svg>

      <p className="mt-1 text-center text-xs font-medium text-zinc-700">
        {isPivot
          ? `Pivô deslocado 12 cm à ${isRightHinge ? 'Direita' : 'Esquerda'}`
          : `Dobradiças à ${isRightHinge ? 'Direita' : 'Esquerda'} · Abre para ${
              isOutward ? 'Fora' : 'Dentro'
            }`}
      </p>
    </div>
  );
}
