// "Index", an original mascot: an index card that goes looking for things.
export default function Illustration({ lost = false }: { lost?: boolean }) {
  return (
    <svg className="mascot" viewBox="0 0 220 240" role="img" aria-label={lost ? 'Index the card, looking puzzled' : 'Index the card, holding a magnifying glass'}>
      <g className="line">
        <path d="M88 168 C 84 190, 66 192, 74 214" />
        <path d="M132 168 C 138 188, 156 192, 146 214" />
        <path d="M54 112 C 26 110, 20 140, 34 158" />
        <path d="M166 122 C 188 128, 198 118, 192 104" />
      </g>
      <g className="solid">
        <path d="M74 210 C 52 206, 40 224, 58 226 L 80 226 C 86 220, 82 212, 74 210Z" />
        <path d="M146 210 C 168 206, 180 224, 162 226 L 140 226 C 134 220, 138 212, 146 210Z" />
      </g>
      <g className="paper">
        <path d="M54 34 L 144 30 L 170 56 L 166 170 L 56 174 Z" />
        <path d="M144 30 L 143 57 L 170 56" />
        <circle cx="34" cy="163" r="10" />
        <circle cx="192" cy="55" r="23" />
        <circle cx="192" cy="101" r="10" />
      </g>
      <path className="thin" d="M70 142 L 152 139 M70 156 L 130 154" />
      <path className="thin" d="M180 48 Q 184 40 194 39" />
      <path className="line" d="M192 79 L 192 91" />
      <g className="paper">
        <ellipse cx="92" cy="82" rx="14" ry="19" />
        <ellipse cx="128" cy="81" rx="14" ry="19" />
      </g>
      <g className="solid">
        <circle cx={lost ? 88 : 97} cy={lost ? 76 : 88} r="7" />
        <circle cx={lost ? 134 : 133} cy={lost ? 88 : 87} r="7" />
      </g>
      {lost ? (
        <path className="line" d="M92 120 q 9 -9 18 0 t 18 0" />
      ) : (
        <path className="solid" d="M86 110 Q 110 118 136 108 Q 128 136 111 136 Q 92 135 86 110Z" />
      )}
    </svg>
  )
}
