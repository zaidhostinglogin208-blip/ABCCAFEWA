export type Gesture = "welcome" | "present" | "point" | "wave";

/**
 * The male host of Rahat Café — a flat editorial illustration in mitti tones.
 * His right arm changes gesture with the page the guest is reading.
 */
export default function Host({ gesture = "present", className = "" }: { gesture?: Gesture; className?: string }) {
  const armClass =
    gesture === "welcome"
      ? "gesture-welcome"
      : gesture === "point"
        ? "gesture-point"
        : gesture === "wave"
          ? "gesture-wave"
          : "gesture-present";

  return (
    <svg viewBox="0 0 260 360" className={className} role="img" aria-label="The host of Rahat Café welcoming you to the menu">
      <g className="host-breathe">
        {/* legs / trousers */}
        <path d="M92 268 L88 344 L112 344 L118 286 L126 344 L152 344 L146 268 Z" fill="#5C3A26" />
        {/* shoes */}
        <path d="M84 344 L114 344 L116 354 L80 354 Q80 344 84 344Z" fill="#33241A" />
        <path d="M124 344 L156 344 L160 354 L122 354Z" fill="#33241A" />
        {/* kurta */}
        <path d="M84 118 Q120 104 156 118 L164 268 Q120 280 76 268 Z" fill="#F1E4C8" />
        <path d="M118 116 L122 116 L124 268 L116 268 Z" fill="#E3D2B4" />
        {/* buttons */}
        {[128, 146, 164, 182, 200].map((y) => (
          <circle key={y} cx={120} cy={y} r="2.4" fill="#9C4A2F" />
        ))}
        {/* vest */}
        <path d="M96 114 L118 116 L116 230 L88 224 L86 140 Z" fill="#9C4A2F" />
        <path d="M144 114 L122 116 L124 230 L152 224 L154 140 Z" fill="#9C4A2F" />
        <path d="M96 114 L120 122 L144 114 L148 128 L120 136 L92 128 Z" fill="#B4552D" />
        {/* left arm resting */}
        <path d="M88 130 Q64 170 70 214 L88 220 Q86 180 98 148 Z" fill="#F1E4C8" />
        <circle cx="80" cy="222" r="9" fill="#B07A52" />
        {/* neck + head */}
        <rect x="110" y="88" width="20" height="26" rx="7" fill="#A66B42" />
        <ellipse cx="120" cy="62" rx="30" ry="34" fill="#B07A52" />
        {/* ears */}
        <circle cx="90" cy="64" r="6" fill="#A66B42" />
        <circle cx="150" cy="64" r="6" fill="#A66B42" />
        {/* hair */}
        <path d="M90 58 Q88 24 120 22 Q152 24 150 58 Q138 40 120 42 Q102 40 90 58Z" fill="#241811" />
        {/* beard */}
        <path d="M94 66 Q96 98 120 100 Q144 98 146 66 Q140 88 120 90 Q100 88 94 66Z" fill="#33241A" />
        {/* moustache + smile */}
        <path d="M106 84 Q120 79 134 84 Q120 90 106 84Z" fill="#241811" />
        <path d="M110 90 Q120 96 130 90" stroke="#F6EDD8" strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* eyes + brows */}
        <path d="M102 60 Q109 56 115 60" stroke="#241811" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M126 60 Q133 56 139 60" stroke="#241811" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <circle cx="109" cy="66" r="2.6" fill="#241811" />
        <circle cx="132" cy="66" r="2.6" fill="#241811" />
        {/* nose */}
        <path d="M121 68 L118 78 Q121 81 125 78" stroke="#8A5A38" strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* tilak-free forehead mark: small clay dot */}
        <circle cx="120" cy="50" r="2" fill="#B4552D" opacity="0.7" />
        {/* right arm (gesturing) */}
        <g className={armClass}>
          <path d="M150 126 Q196 108 214 84 L226 94 Q206 128 162 152 Z" fill="#F1E4C8" />
          <path d="M208 78 L232 66 L240 76 L218 96 Z" fill="#F1E4C8" opacity="0.001" />
          {/* forearm skin + open hand */}
          <path d="M214 84 Q228 70 236 62 L244 70 Q234 84 222 96 Z" fill="#B07A52" />
          <circle cx="238" cy="64" r="9" fill="#B07A52" />
          <path d="M232 56 Q236 48 240 54 M240 54 Q244 48 247 56 M246 60 Q252 58 250 64" stroke="#B07A52" strokeWidth="3" fill="none" strokeLinecap="round" />
          {/* vest sleeve edge */}
          <path d="M146 122 Q166 112 178 118 L170 140 Q156 138 146 134Z" fill="#B4552D" />
        </g>
        {/* pocket square */}
        <path d="M94 160 L106 156 L104 168 L94 166Z" fill="#E8D9BE" />
      </g>
    </svg>
  );
}

export function hostLine(categoryTitle: string | null, phase: "closed" | "welcome" | "menu" | "end"): string {
  if (phase === "closed") return "Namaste, welcome to Rahat Café. Scroll a little — I shall open the menu book for you.";
  if (phase === "welcome") return "Please take your time. The book is open — every page is from our tandoor and handi.";
  if (phase === "end") return "That is our menu for today. Please ask our team for anything you would like to see.";
  if (categoryTitle) return `${categoryTitle}. Turn the page gently — I will be right here.`;
  return "Please take your time with the menu.";
}
