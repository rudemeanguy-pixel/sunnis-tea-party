import {
  useGrokTheme,
  useState,
  useRef,
  useEffect,
  Fragment,
  type PointerEvent,
  type ReactNode,
} from "grok/canvas";

type Kind = "tea" | "treat";
type Animal = "doll" | "bunny" | "kitty" | "unicorn";
type Part = "skin" | "hair" | "shirt" | "pants" | "dress" | "purse" | "head" | "glasses" | "shoes";
type Look = Record<Part, number> & {
  role: number;
  crownColor: number;
  crownPattern: number;
  jewelStyle: number;
  jewelColor: number;
  daisyCrown: number;
};
type Screen = "home" | "tea" | "dress" | "bath" | "toys" | "puzzle" | "garden" | "pets" | "dishes" | "quest" | "kitchen" | "pond" | "bedroom" | "brush" | "comb" | "sweep" | "makeup" | "craft";

interface Item {
  kind: Kind;
  id: string;
  say: string;
  color: string;
  dark: string;
}

interface Guest {
  name: string;
  animal: Animal;
  fur: string;
  inner: string;
  dress: string;
  voice: number;
  tea: string | null;
  fill: number;
  drinking: boolean;
  treat: string | null;
  treatLeft: number;
  wish: Item | null;
  nextWishAt: number;
  happyUntil: number;
  sipAt: number;
  sipFill: number;
}

interface Drag {
  item: Item;
  x: number;
  y: number;
  startX: number;
  startY: number;
  moved: boolean;
  auto: boolean;
  over: number | null;
}

interface Sound {
  ctx: AudioContext;
  pour: GainNode;
  noise: AudioBuffer;
}

const INK = "#5B3A4E";
const PARTY_STARS = 6;
const CONFETTI = ["#FF7FAE", "#FFC94D", "#7CCBF2", "#B79CF2", "#7FD8A4"];

const ITEMS: Item[] = [
  { kind: "tea", id: "berry", say: "strawberry tea", color: "#FF7FAE", dark: "#D94C82" },
  { kind: "tea", id: "honey", say: "honey tea", color: "#FFC94D", dark: "#D99416" },
  { kind: "tea", id: "cocoa", say: "hot cocoa", color: "#A8714A", dark: "#74462A" },
  { kind: "treat", id: "cupcake", say: "a cupcake", color: "#F9A8D4", dark: "#D94C82" },
  { kind: "treat", id: "cookie", say: "a cookie", color: "#E2A866", dark: "#74462A" },
  { kind: "treat", id: "strawberry", say: "a strawberry", color: "#F4505E", dark: "#4FAF62" },
  { kind: "treat", id: "donut", say: "a donut", color: "#B79CF2", dark: "#E2A866" },
];

function makeGuests(): Guest[] {
  const base = {
    tea: null,
    fill: 0,
    drinking: false,
    treat: null,
    treatLeft: 0,
    nextWishAt: 0,
    happyUntil: 0,
    sipAt: -9,
    sipFill: 0,
  };
  return [
    { ...base, name: "Doll", animal: "doll", fur: "#F6CBA8", inner: "#F6CBA8", dress: "#FF8FB8", voice: 1.4, wish: ITEMS[0] },
    { ...base, name: "Pip", animal: "bunny", fur: "#F6EDFB", inner: "#F9B4D0", dress: "#7FD8A4", voice: 1.5, wish: ITEMS[4] },
    { ...base, name: "Mochi", animal: "kitty", fur: "#FBD38A", inner: "#F9A8A8", dress: "#B79CF2", voice: 1.3, wish: ITEMS[1] },
    { ...base, name: "Starlight", animal: "unicorn", fur: "#FFFFFF", inner: "#D8C2FA", dress: "#FF9EC2", voice: 1.7, wish: ITEMS[3] },
  ];
}

function Teapot({ color, dark }: { color: string; dark: string }) {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
      <path d="M 26 -10 C 52 -18 52 20 24 14" fill="none" strokeWidth={10} />
      <path d="M 26 -10 C 52 -18 52 20 24 14" fill="none" stroke={dark} strokeWidth={5} />
      <path d="M -24 12 C -40 10 -36 -8 -48 -12 L -40 -17 C -28 -12 -30 -4 -22 -4 Z" fill={dark} />
      <ellipse cx={0} cy={4} rx={31} ry={25} fill={color} />
      <path d="M -19 -15 Q 0 -31 19 -15 Z" fill={dark} />
      <circle cx={0} cy={-27} r={5} fill="#FFFFFF" />
      <path d="M 0 14 C -14 4 -8 -6 0 1 C 8 -6 14 4 0 14 Z" fill="#FFFFFF" stroke="none" />
    </g>
  );
}

function Treat({ id }: { id: string }) {
  if (id === "cupcake") {
    return (
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
        <path d="M -17 2 L 17 2 L 12 24 L -12 24 Z" fill="#7CCBF2" />
        <path d="M -21 4 C -26 -8 -12 -10 -12 -12 C -10 -24 10 -24 12 -12 C 14 -10 26 -8 21 4 Z" fill="#F9A8D4" />
        <circle cx={0} cy={-22} r={6} fill="#F4505E" />
      </g>
    );
  }
  if (id === "cookie") {
    return (
      <g stroke={INK} strokeWidth={2.5}>
        <circle r={22} fill="#E2A866" />
        <g fill="#74462A" stroke="none">
          <circle cx={-8} cy={-9} r={4} />
          <circle cx={9} cy={-6} r={3.5} />
          <circle cx={-10} cy={7} r={3} />
          <circle cx={3} cy={4} r={4} />
          <circle cx={11} cy={10} r={3} />
        </g>
      </g>
    );
  }
  if (id === "strawberry") {
    return (
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
        <path d="M 0 25 C -24 10 -24 -12 -8 -14 L 8 -14 C 24 -12 24 10 0 25 Z" fill="#F4505E" />
        <path d="M -14 -13 L -5 -20 L 0 -25 L 5 -20 L 14 -13 L 0 -7 Z" fill="#4FAF62" />
        <g fill="#FFE9A8" stroke="none">
          <circle cx={-8} cy={0} r={1.8} />
          <circle cx={8} cy={0} r={1.8} />
          <circle cx={0} cy={7} r={1.8} />
          <circle cx={0} cy={16} r={1.8} />
        </g>
      </g>
    );
  }
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinecap="round">
      <circle r={23} fill="#E2A866" />
      <circle r={19} fill="#B79CF2" stroke="none" />
      <circle r={7} fill="#FFF6EC" />
      <path d="M -13 -6 l 4 -3 M -4 13 l 5 1" stroke="#FFC94D" strokeWidth={3} />
      <path d="M 5 -14 l 5 2 M -14 6 l 2 4" stroke="#FFFFFF" strokeWidth={3} />
      <path d="M 13 4 l 0 5" stroke="#FF7FAE" strokeWidth={3} />
    </g>
  );
}

function ItemArt({ item }: { item: Item }) {
  if (item.id === "veggiedish") return <g transform="translate(0 6) scale(0.8)"><StewPlateArt /></g>;
  if (item.id === "corn" || item.id === "tomato")
    return (
      <g transform="scale(0.95)">
        <CropArt crop={item.id} />
      </g>
    );
  if (item.id === "gardentea" || item.id === "homegrown")
    return (
      <g>
        <Teapot color={item.color} dark={item.dark} />
        <g transform="translate(0 6) scale(0.42)">
          <CropArt crop="tea" />
        </g>
      </g>
    );
  return item.kind === "tea" ? <Teapot color={item.color} dark={item.dark} /> : <Treat id={item.id} />;
}

function Ears({ guest }: { guest: Guest }) {
  const f = guest.fur;
  const n = guest.inner;
  if (guest.animal === "bunny") {
    return (
      <>
        <ellipse cx={-14} cy={-38} rx={9} ry={24} fill={f} />
        <ellipse cx={14} cy={-38} rx={9} ry={24} fill={f} />
        <ellipse cx={-14} cy={-38} rx={4} ry={16} fill={n} stroke="none" />
        <ellipse cx={14} cy={-38} rx={4} ry={16} fill={n} stroke="none" />
      </>
    );
  }
  return (
    <>
      <path d="M -34 -12 L -30 -46 L -6 -30 Z" fill={f} />
      <path d="M 34 -12 L 30 -46 L 6 -30 Z" fill={f} />
      <path d="M -28 -22 L -26 -37 L -14 -29 Z" fill={n} stroke="none" />
      <path d="M 28 -22 L 26 -37 L 14 -29 Z" fill={n} stroke="none" />
      {guest.animal === "unicorn" && <path d="M -8 -30 L 0 -60 L 8 -30 Z" fill="#FFC94D" />}
    </>
  );
}

const SKINS = ["#FBE0CC", "#F6CBA8", "#DDA173", "#A86F48", "#74482F"];
const HAIRS = ["#7A4B32", "#3B2A33", "#F5C95C", "#D9673A", "#F48FC0"];
const SHOES = ["#E8486C", "#5B7FE0", "#FFC94D", "#8E63D9"];
const CLOTH_PARTS: Part[] = ["shirt", "pants", "dress", "purse"];
const LOOK_PARTS: Part[] = ["hair", "head", "glasses", "shoes", "skin"];
const PARTS: Part[] = [...CLOTH_PARTS, ...LOOK_PARTS];
const PART_COUNT: Record<Part, number> = { skin: 5, hair: 5, shirt: 5, pants: 5, dress: 5, purse: 6, head: 4, glasses: 3, shoes: 4 };
const START_LOOK: Look = { role: 0, skin: 1, hair: 0, shirt: -1, pants: -1, dress: 0, purse: -1, head: 0, glasses: -1, shoes: 0, crownColor: 0, crownPattern: 0, jewelStyle: 0, jewelColor: 0, daisyCrown: 0 };
const CROWN_COLORS = ["#FFC94D", "#FF8FB8", "#7CCBF2", "#C7B0F5"];
const JEWEL_COLORS = ["#F4505E", "#5B7FE0", "#FF7FAE", "#4FAF62"];
const DAISY_NEED = 5;
const DAISY_SPOTS_WIDE = [
  { x: 120, y: 130 },
  { x: 260, y: 100 },
  { x: 540, y: 100 },
  { x: 680, y: 130 },
  { x: 180, y: 220 },
  { x: 620, y: 220 },
];
const DAISY_SPOTS_TALL = [
  { x: 70, y: 160 },
  { x: 200, y: 120 },
  { x: 330, y: 160 },
  { x: 78, y: 280 },
  { x: 322, y: 280 },
  { x: 200, y: 300 },
];
const SHIRT_COLORS = ["#FF8FB8", "#FFFFFF", "#FFE08A", "#C7B0F5", "#A9E3B0"];
const PANTS_COLORS = ["#5B7FE0", "#FF9EBB", "#FFC94D", "#C7B0F5", "#7FD8A4"];
const DRESS_COLORS = ["#FF8FB8", "#C7B0F5", "#9CC9F5", "#F6C48A", "#FFE08A"];
const ROLE_CLOTHES: { shirt: number; pants: number; dress: number }[] = [
  { shirt: -1, pants: -1, dress: 0 },
  { shirt: 1, pants: 0, dress: -1 },
  { shirt: -1, pants: -1, dress: 4 },
  { shirt: 2, pants: 1, dress: -1 },
  { shirt: 3, pants: 4, dress: -1 },
];
const HEART = "M 0 9 C -14 -1 -7 -11 0 -4 C 7 -11 14 -1 0 9 Z";
const STAR = "M 0 -11 L 3.4 -3.6 L 11 -3 L 5 2.2 L 7 10 L 0 5.8 L -7 10 L -5 2.2 L -11 -3 L -3.4 -3.6 Z";
const SPARK = "M 0 -12 Q 2 -2 12 0 Q 2 2 0 12 Q -2 2 -12 0 Q -2 -2 0 -12 Z";

function HairBack({ style }: { style: number }) {
  const c = HAIRS[style];
  if (style === 1) return <path d="M -42 -5 Q -44 -43 0 -43 Q 44 -43 42 -5 L 45 48 Q 34 58 22 48 L -22 48 Q -34 58 -45 48 Z" fill={c} />;
  if (style === 3) return <path d="M -42 -5 Q -44 -43 0 -43 Q 44 -43 42 -5 L 46 24 Q 30 34 0 30 Q -30 34 -46 24 Z" fill={c} />;
  if (style === 4) {
    return (
      <g fill={c}>
        {[-1, 1].map((s) => (
          <Fragment key={s}>
            <circle cx={s * 40} cy={42} r={13} />
            <circle cx={s * 44} cy={22} r={14} />
            <circle cx={s * 42} cy={0} r={14} />
            <circle cx={s * 32} cy={-22} r={14} />
          </Fragment>
        ))}
        <ellipse cx={0} cy={-8} rx={40} ry={35} />
      </g>
    );
  }
  return (
    <g fill={c}>
      {style === 0 ? (
        <>
          <circle cx={-28} cy={-34} r={14} />
          <circle cx={28} cy={-34} r={14} />
        </>
      ) : (
        <>
          <ellipse cx={-48} cy={16} rx={11} ry={25} transform="rotate(14 -48 16)" />
          <ellipse cx={48} cy={16} rx={11} ry={25} transform="rotate(-14 48 16)" />
        </>
      )}
      <ellipse cx={0} cy={-5} rx={42} ry={37} />
    </g>
  );
}

function DaisyBloom({ s }: { s?: number }) {
  return (
    <g transform={s ? "scale(" + s + ")" : undefined} stroke={INK} strokeWidth={1.6} strokeLinejoin="round">
      <g fill="#FFFFFF">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cy={-7} rx={4.2} ry={7} transform={"rotate(" + a + ")"} />
        ))}
      </g>
      <circle r={3.4} fill="#FFC94D" />
    </g>
  );
}

function Jewel({ style, color, r }: { style: number; color: string; r: number }) {
  if (style === 1) return <path d={HEART} transform={"translate(0 1) scale(" + r / 10 + ")"} fill={color} stroke={INK} strokeWidth={1.5} />;
  if (style === 2) return <path d={STAR} transform={"scale(" + r / 10 + ")"} fill={color} stroke={INK} strokeWidth={1.5} />;
  if (style === 3) {
    return <path d={"M 0 " + -r + " L " + r * 0.78 + " 0 L 0 " + r + " L " + -r * 0.78 + " 0 Z"} fill={color} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />;
  }
  return (
    <g>
      <circle r={r} fill={color} stroke={INK} strokeWidth={1.5} />
      <circle cx={-r * 0.28} cy={-r * 0.3} r={r * 0.28} fill="#FFFFFF" stroke="none" opacity={0.85} />
    </g>
  );
}

function Headwear({ kind, look }: { kind: number; look?: Look }) {
  if (kind === 0) {
    return (
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
        <path d="M 0 0 L -20 -12 L -20 12 Z M 0 0 L 20 -12 L 20 12 Z" fill="#F4505E" />
        <circle r={6} fill="#FFC94D" />
      </g>
    );
  }
  if (kind === 1) {
    const fill = CROWN_COLORS[look?.crownColor ?? 0] || CROWN_COLORS[0];
    const pattern = look?.crownPattern ?? 0;
    const jStyle = look?.jewelStyle ?? 0;
    const jColor = JEWEL_COLORS[look?.jewelColor ?? 0] || JEWEL_COLORS[0];
    return (
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
        <path d="M -24 12 L -28 -12 L -13 0 L 0 -18 L 13 0 L 28 -12 L 24 12 Z" fill={fill} />
        {pattern === 1 && (
          <g stroke="none">
            <path d={HEART} transform="translate(-12 6) scale(0.28)" fill="#FFFFFF" />
            <path d={HEART} transform="translate(12 6) scale(0.28)" fill="#FFFFFF" />
          </g>
        )}
        {pattern === 2 && (
          <g stroke="none">
            <path d={STAR} transform="translate(-12 5) scale(0.28)" fill="#FFFFFF" />
            <path d={STAR} transform="translate(12 5) scale(0.28)" fill="#FFFFFF" />
          </g>
        )}
        {pattern === 3 && (
          <g fill="#FFFFFF" stroke="none">
            <circle cx={-16} cy={7} r={1.8} />
            <circle cx={-8} cy={8} r={1.8} />
            <circle cx={8} cy={8} r={1.8} />
            <circle cx={16} cy={7} r={1.8} />
          </g>
        )}
        <g transform="translate(0 4)">
          <Jewel style={jStyle} color={jColor} r={4.2} />
        </g>
        <g transform="translate(-14 5)">
          <Jewel style={jStyle} color={jColor} r={3.1} />
        </g>
        <g transform="translate(14 5)">
          <Jewel style={jStyle} color={jColor} r={3.1} />
        </g>
      </g>
    );
  }
  if (kind === 2) {
    return (
      <g stroke={INK} strokeWidth={1.8}>
        {[-22, 0, 22].map((x, k) => (
          <g key={x} transform={`translate(${x} ${k === 1 ? -4 : 3})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx={0} cy={-6} r={5} fill={CONFETTI[k * 2 === 4 ? 3 : k * 2]} transform={`rotate(${a})`} />
            ))}
            <circle r={4} fill="#FFF3B8" />
          </g>
        ))}
      </g>
    );
  }
  if (kind === 3) {
    return (
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
        <path d="M -18 12 L 0 -26 L 18 12 Q 0 18 -18 12 Z" fill="#7CCBF2" />
        <path d="M -10 -4 L 10 -4 M -14 5 L 14 5" stroke="#FFFFFF" strokeWidth={3} />
        <circle cx={0} cy={-27} r={6} fill="#FF7FAE" />
      </g>
    );
  }
  return (
    <g>
      <ellipse rx={30} ry={11} fill="none" stroke="#4F8F3E" strokeWidth={4.5} />
      {[-24, -12, 0, 12, 24].map((x, i) => (
        <g key={x} transform={"translate(" + x + " " + (i === 2 ? -9 : i % 2 === 0 ? 1 : -3) + ")"}>
          <DaisyBloom s={0.92} />
        </g>
      ))}
    </g>
  );
}

function Glasses({ kind }: { kind: number }) {
  const c = ["#D94C82", "#8E63D9", "#2F8FC4"][kind];
  return (
    <g fill={c} fillOpacity={0.22} stroke={c} strokeWidth={3} strokeLinejoin="round">
      <path d="M -4 -4 Q 0 -8 4 -4" fill="none" />
      {[-14, 14].map((x) =>
        kind === 0 ? (
          <circle key={x} cx={x} cy={-3} r={11} />
        ) : kind === 1 ? (
          <path key={x} transform={`translate(${x} -3) scale(1.35)`} strokeWidth={2.3} d={HEART} />
        ) : (
          <path key={x} transform={`translate(${x} -3) scale(1.25)`} strokeWidth={2.4} d={STAR} />
        )
      )}
    </g>
  );
}

function Shoes({ kind }: { kind: number }) {
  return (
    <g fill={SHOES[kind]} stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <path d="M -9 150 L -9 163 L -30 163 Q -31 152 -20 150 Z" />
      <path d="M 9 150 L 9 163 L 30 163 Q 31 152 20 150 Z" />
    </g>
  );
}

const ROLE_NAMES = ["princess", "doctor", "fairy", "chef", "astronaut"];

function clothingColor(look: Look): string {
  if (look.dress >= 0) return DRESS_COLORS[look.dress] || DRESS_COLORS[0];
  if (look.shirt >= 0) return SHIRT_COLORS[look.shirt] || SHIRT_COLORS[0];
  return "#FF8FB8";
}

function outfitColor(look: Look): string {
  return clothingColor(look);
}

function Flower({ x, y, s, c }: { x: number; y: number; s: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={c} stroke="none">
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cy={-3.5} r={3} transform={`rotate(${a})`} />
      ))}
      <circle r={2} fill="#F4505E" />
    </g>
  );
}

function OutfitBack({ look }: { look: Look }) {
  if (look.role === 2) {
    return (
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" fill="#E6F6FF" fillOpacity={0.9}>
        <path d="M -6 40 C -50 10 -78 30 -66 62 C -60 78 -30 76 -6 56 Z" />
        <path d="M 6 40 C 50 10 78 30 66 62 C 60 78 30 76 6 56 Z" />
        <path d="M -8 58 C -44 62 -60 84 -46 104 C -36 114 -16 96 -8 74 Z M 8 58 C 44 62 60 84 46 104 C 36 114 16 96 8 74 Z" />
      </g>
    );
  }
  if (look.role === 4) {
    return (
      <g stroke={INK} strokeWidth={2.5}>
        <rect x={-40} y={36} width={26} height={52} rx={8} fill="#B9C6DE" />
        <rect x={-36} y={42} width={18} height={10} rx={3} fill="#8FA3C8" stroke="none" />
      </g>
    );
  }
  return null;
}

function ShirtArt({ kind }: { kind: number }) {
  const c = SHIRT_COLORS[kind] || SHIRT_COLORS[0];
  const S = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  if (kind === 0) {
    return (
      <g {...S}>
        <path d="M -16 31 Q 0 40 16 31 L 20 78 L -20 78 Z" fill={c} />
        <path d="M -12 34 Q 0 44 12 34" fill="none" stroke="#FFFFFF" strokeWidth={3} />
        <path d={HEART} transform="translate(0 56) scale(0.55)" fill="#FFFFFF" stroke="none" />
      </g>
    );
  }
  if (kind === 1) {
    return (
      <g {...S}>
        <path d="M -16 31 L 16 31 L 20 78 L -20 78 Z" fill={c} />
        <path d="M -17 31 L 0 50 L 17 31 L 12 31 L 0 43 L -12 31 Z" fill="#7CCBF2" />
        <path d="M -20 72 L 20 72" stroke="#7CCBF2" strokeWidth={5} />
      </g>
    );
  }
  if (kind === 2) {
    return (
      <g {...S}>
        <path d="M -16 31 L 16 31 L 20 78 L -20 78 Z" fill={c} />
        <circle cx={0} cy={54} r={5} fill="#FF9EBB" />
        <path d={STAR} transform="translate(0 68) scale(0.45)" fill="#FFFFFF" stroke="none" />
      </g>
    );
  }
  if (kind === 3) {
    return (
      <g {...S}>
        <path d="M -17 31 L 17 31 L 20 80 L -20 80 Z" fill={c} />
        <path d="M -17 31 Q 0 40 17 31" fill="none" stroke="#FFFFFF" strokeWidth={4} />
        {[-10, 0, 10].map((x) => (
          <circle key={x} cx={x} cy={58} r={2.4} fill="#FFFFFF" stroke="none" />
        ))}
      </g>
    );
  }
  return (
    <g {...S}>
      <path d="M -16 31 L 16 31 L 20 78 L -20 78 Z" fill={c} />
      <path d="M -18 46 L 18 46 M -18 58 L 18 58 M -18 70 L 18 70" stroke="#FFFFFF" strokeWidth={3} />
    </g>
  );
}

function PantsArt({ kind }: { kind: number }) {
  const c = PANTS_COLORS[kind] || PANTS_COLORS[0];
  const S = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  if (kind === 1) {
    return (
      <g {...S}>
        <path d="M -20 74 L -22 148 L -4 148 L 0 96 L 4 148 L 22 148 L 20 74 Z" fill={c} />
        <path d="M -16 74 L -14 48 L -6 48 L -6 74 M 16 74 L 14 48 L 6 48 L 6 74" fill={c} />
        <path d="M -20 78 Q 0 84 20 78" fill="none" stroke="#FFE27A" strokeWidth={4} />
        <path d="M -6 80 L 0 86 L 6 80 L 0 90 Z" fill="#FF8FB8" />
        <rect x={-20} y={92} width={10} height={12} rx={3} fill="#FFD3E3" />
        <rect x={10} y={92} width={10} height={12} rx={3} fill="#FFD3E3" />
      </g>
    );
  }
  if (kind === 2) {
    return (
      <g {...S}>
        <path d="M -20 74 L -24 118 L -4 118 L 0 92 L 4 118 L 24 118 L 20 74 Z" fill={c} />
        <path d="M -20 74 Q 0 80 20 74" fill="none" stroke="#FFFFFF" strokeWidth={3} />
      </g>
    );
  }
  if (kind === 3) {
    return (
      <g {...S}>
        <path d="M -16 74 L -18 150 L -6 150 L 0 92 L 6 150 L 18 150 L 16 74 Z" fill={c} />
      </g>
    );
  }
  if (kind === 4) {
    return (
      <g {...S}>
        <path d="M -20 74 L -22 136 L -5 136 L 0 96 L 5 136 L 22 136 L 20 74 Z" fill={c} />
        <Flower x={-10} y={108} s={1.1} c="#FF9EBB" />
      </g>
    );
  }
  return (
    <g {...S}>
      <path d="M -20 74 L -23 150 L -5 150 L 0 96 L 5 150 L 23 150 L 20 74 Z" fill={c} />
      <path d="M -20 74 Q 0 80 20 74" fill="none" stroke="#FFC94D" strokeWidth={3} />
      <path d="M -8 78 L -8 92 M 8 78 L 8 92" stroke="#3E5BB8" strokeWidth={2} />
    </g>
  );
}

function DressArt({ kind }: { kind: number }) {
  const c = DRESS_COLORS[kind] || DRESS_COLORS[0];
  const S = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  if (kind === 4) {
    return (
      <g {...S}>
        <path d="M -16 31 Q 0 40 16 31 L 20 70 L 42 128 Q 0 140 -42 128 L -20 70 Z" fill={c} />
        <path d="M -20 70 Q 0 76 20 70" fill="none" stroke="#FFFFFF" strokeWidth={4} />
        <Flower x={0} y={54} s={1.5} c="#FFFFFF" />
        <Flower x={-18} y={100} s={1.2} c="#FF9EBB" />
        <Flower x={16} y={108} s={1.2} c="#FF9EBB" />
      </g>
    );
  }
  const trim = kind === 2 ? "#FFFFFF" : kind === 3 ? "#FFF3B8" : "#FFE27A";
  return (
    <g {...S}>
      <path d="M -16 31 Q 0 42 16 31 L 20 68 L 52 128 Q 36 142 22 132 Q 10 144 0 134 Q -10 144 -22 132 Q -36 142 -52 128 L -20 68 Z" fill={c} />
      <path d="M -18 34 Q 0 48 18 34 L 16 46 Q 0 58 -16 46 Z" fill="#FFFFFF" />
      <path d="M -8 50 L 0 56 L 8 50 L 0 64 Z" fill={trim} />
      <path d="M -22 68 Q 0 76 22 68" fill="none" stroke={trim} strokeWidth={5} />
      <path d="M -40 118 Q 0 130 40 118" fill="none" stroke={trim} strokeWidth={5} />
      {[[0, 86], [-22, 100], [22, 102], [-8, 118], [14, 116]].map(([x, y]) => (
        <path key={x + "-" + y} d={SPARK} transform={"translate(" + x + " " + y + ") scale(0.38)"} fill="#FFFFFF" stroke="none" />
      ))}
      {[[-30, 92], [28, 90], [4, 108]].map(([x, y]) => (
        <path key={"s" + x} d={STAR} transform={"translate(" + x + " " + y + ") scale(0.42)"} fill={trim} stroke="none" />
      ))}
    </g>
  );
}

function PurseArt({ kind }: { kind: number }) {
  if (kind < 0 || kind === 5) {
    return (
      <g stroke={INK} strokeWidth={2.5} fill="none">
        <circle r={16} stroke="#E0AC72" />
        <path d="M -8 0 L 8 0" stroke="#E0AC72" strokeWidth={3} strokeLinecap="round" />
      </g>
    );
  }
  const S = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  if (kind === 0) {
    return (
      <g {...S}>
        <path d="M -10 -16 Q 0 -28 10 -16" fill="none" />
        <path d={HEART} transform="translate(0 4) scale(1.55)" fill="#FF7FAE" />
      </g>
    );
  }
  if (kind === 1) {
    return (
      <g {...S}>
        <path d="M -8 -14 Q 0 -26 8 -14" fill="none" />
        <rect x={-16} y={-12} width={32} height={26} rx={8} fill="#FF9EBB" />
        <path d="M -16 -2 L 16 -2 M -6 -12 L -6 14 M 6 -12 L 6 14" stroke="#F27AA4" strokeWidth={1.8} />
        <path d="M 0 -12 L -8 -20 L -2 -12 L 0 -18 L 2 -12 L 8 -20 Z" fill="#FFC94D" />
      </g>
    );
  }
  if (kind === 2) {
    return (
      <g {...S}>
        <path d="M -12 -10 L -16 -24 M 12 -10 L 16 -24" fill="none" />
        <path d="M -18 -10 L 18 -10 L 16 18 L -16 18 Z" fill="#FFF4DC" />
        <Flower x={0} y={4} s={1.5} c="#FFE08A" />
      </g>
    );
  }
  if (kind === 3) {
    return (
      <g {...S}>
        <path d="M -14 -8 Q 0 -22 14 -8" fill="none" />
        <path d="M -16 -8 L 16 -8 L 18 16 L -18 16 Z" fill="#C7B0F5" />
        <path d={STAR} transform="translate(0 4) scale(0.7)" fill="#FFC94D" stroke="none" />
      </g>
    );
  }
  return (
    <g {...S}>
      <path d="M -12 -6 Q 0 -16 12 -6" fill="none" />
      <ellipse cy={6} rx={18} ry={12} fill="#F6C48A" />
      <path d={SPARK} transform="translate(-6 4) scale(0.35)" fill="#FFFFFF" stroke="none" />
      <path d={SPARK} transform="translate(7 8) scale(0.28)" fill="#FFF3B8" stroke="none" />
    </g>
  );
}

function DollPurse({ look, seated }: { look: Look; seated?: boolean }) {
  if (look.purse < 0 || look.purse === 5) return null;
  if (seated) {
    return (
      <g transform="translate(-46 78) scale(0.42)" pointerEvents="none">
        <PurseArt kind={look.purse} />
      </g>
    );
  }
  return null;
}

function sleeveStyle(look: Look): { color: string | null; long: boolean; puff: boolean } {
  if (look.dress >= 0) return { color: DRESS_COLORS[look.dress] || DRESS_COLORS[0], long: false, puff: look.dress < 4 };
  if (look.shirt === 3) return { color: SHIRT_COLORS[3], long: true, puff: false };
  if (look.shirt === 0) return { color: SHIRT_COLORS[0], long: false, puff: true };
  if (look.shirt >= 0) return { color: SHIRT_COLORS[look.shirt], long: false, puff: false };
  return { color: null, long: false, puff: false };
}

function ToyHand({ skin, side }: { skin: string; side: number }) {
  return (
    <g data-toy-hand={side === 1 ? "right" : "left"}>
      <ellipse rx={8.2} ry={9.2} fill={skin} stroke={INK} strokeWidth={2.4} />
      <ellipse cx={side * 6.2} cy={-1.2} rx={3.5} ry={4.4} fill={skin} stroke={INK} strokeWidth={2} transform={"rotate(" + side * 32 + ")"} />
    </g>
  );
}

function DollArm({ side, wave, skin, look, hold }: { side: number; wave: number; skin: string; look: Look; hold?: string | null }) {
  const rot = side === 1 ? -118 + wave : 28;
  const px = side * 23;
  const sleeve = sleeveStyle(look);
  return (
    <g data-doll-arm={side === 1 ? "right" : "left"} transform={"rotate(" + rot + " " + px + " 44)"} stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <rect x={side === 1 ? 18 : -28} y={42} width={10} height={42} rx={5} fill={skin} />
      {sleeve.color && sleeve.puff && <ellipse cx={px} cy={41} rx={12} ry={10} fill={sleeve.color} />}
      {sleeve.color && <rect x={side === 1 ? 16.5 : -29.5} y={40} width={13} height={sleeve.long ? 36 : 18} rx={6} fill={sleeve.color} />}
      <g transform={"translate(" + px + " 88)"}>
        <ToyHand skin={skin} side={side} />
        {side === -1 && look.purse >= 0 && look.purse !== 5 && (
          <g transform="translate(-1 12) scale(0.58)" pointerEvents="none">
            <PurseArt kind={look.purse} />
          </g>
        )}
        {side === 1 && hold === "rod" && (
          <g transform="rotate(150) translate(4 -4)" pointerEvents="none" data-held-rod="1">
            <path d="M 0 8 Q 8 -18 6 -52" fill="none" stroke="#8A5A32" strokeWidth={4.5} strokeLinecap="round" />
            <circle cx={6} cy={-54} r={3.2} fill="#C9925A" stroke={INK} strokeWidth={1.8} />
          </g>
        )}
      </g>
    </g>
  );
}

function Outfit({ look }: { look: Look }) {
  if (look.dress >= 0) return <DressArt kind={look.dress} />;
  return (
    <g>
      <PantsArt kind={look.pants < 0 ? 0 : look.pants} />
      <ShirtArt kind={look.shirt < 0 ? 0 : look.shirt} />
    </g>
  );
}

function RoleIcon({ role }: { role: number }) {
  if (role === 0) return <g transform="translate(0 2)"><Headwear kind={1} /></g>;
  if (role === 1) {
    return (
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
        <rect x={-20} y={-14} width={40} height={30} rx={6} fill="#FFFFFF" />
        <path d="M -12 -14 L -12 -20 L 12 -20 L 12 -14" fill="none" />
        <path d="M -6 1 L 6 1 M 0 -5 L 0 7" stroke="#F4505E" strokeWidth={5} />
      </g>
    );
  }
  if (role === 2) {
    return (
      <g stroke={INK} strokeWidth={2.2} fill="#DDF3FF">
        <path d="M -3 -2 C -22 -20 -28 2 -14 10 C -8 13 -4 6 -3 2 Z" />
        <path d="M 3 -2 C 22 -20 28 2 14 10 C 8 13 4 6 3 2 Z" />
        <path d={SPARK} transform="translate(0 -2) scale(0.9)" fill="#FFE08A" />
      </g>
    );
  }
  if (role === 3) {
    return (
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" fill="#FFFFFF">
        <path d="M -18 4 L 18 4 L 18 18 L -18 18 Z" />
        <path d="M -18 6 C -30 4 -28 -16 -16 -14 C -16 -26 16 -26 16 -14 C 28 -16 30 4 18 6 Z" />
      </g>
    );
  }
  return (
    <g stroke={INK} strokeWidth={2.5}>
      <circle r={20} fill="#E8F4FD" fillOpacity={0.8} />
      <path d="M -12 -8 Q -6 -16 4 -15" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
      <path d="M -14 20 L -20 26 L 20 26 L 14 20 Z" fill="#B9C6DE" />
    </g>
  );
}

// ---- v1.1.0: elbow-bending arm that holds the cup ----
// Lifted cup centre (guest cell coordinates) and tip angle, chosen so the cup rim meets the mouth.
const CUP_UP_X = 87;
const CUP_UP_Y = 99;
const CUP_TIP = 32;

function cupPoint(lx: number, ly: number, lift: number): { x: number; y: number } {
  const cx = 55 + (CUP_UP_X - 55) * lift;
  const cy = 160 + (CUP_UP_Y - 160) * lift;
  const a = (-CUP_TIP * lift * Math.PI) / 180;
  const x = lx - 55;
  const y = ly - 160;
  return { x: cx + x * Math.cos(a) - y * Math.sin(a), y: cy + x * Math.sin(a) + y * Math.cos(a) };
}

function dollArmColors(look: Look): { upper: string; fore: string; hand: string } {
  const skin = SKINS[look.skin];
  const c = clothingColor(look);
  let sleeve: string | null = c;
  let long = false;
  if (look.dress >= 0) {
    sleeve = look.dress === 4 ? c : c;
    long = false;
  } else if (look.shirt === 3) {
    sleeve = SHIRT_COLORS[3];
    long = true;
  } else if (look.shirt >= 0) {
    sleeve = SHIRT_COLORS[look.shirt];
  }
  if (!sleeve) return { upper: skin, fore: skin, hand: skin };
  return { upper: sleeve, fore: long ? sleeve : skin, hand: skin };
}

function SipArm({ lift, hop, sway, upper, fore, hand, name }: { lift: number; hop: number; sway: number; upper: string; fore: string; hand: string; name: string }) {
  // Shoulder on the cup side of the body, following the body's sway and hop.
  const sw = (sway * Math.PI) / 180;
  const bx = -27;
  const by = 33;
  const sx = 100 + bx * Math.cos(sw) - by * Math.sin(sw);
  const sy = 68 + hop + bx * Math.sin(sw) + by * Math.cos(sw);
  // Hand grips the cup handle.
  const h = cupPoint(84, 160, lift);
  const hx = h.x;
  const hy = h.y;
  const l1 = 40;
  const l2 = 40;
  let dx = hx - sx;
  let dy = hy - sy;
  const raw = Math.hypot(dx, dy) || 1;
  const d = Math.min(Math.max(raw, Math.abs(l1 - l2) + 1), l1 + l2 - 1);
  const ux = dx / raw;
  const uy = dy / raw;
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const hh = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  // Two possible elbows; pick the one further out to the left, away from the body.
  const e1 = { x: sx + a * ux - hh * uy, y: sy + a * uy + hh * ux };
  const e2 = { x: sx + a * ux + hh * uy, y: sy + a * uy - hh * ux };
  const e = e1.y >= e2.y ? e1 : e2;
  const upperPath = `M ${sx} ${sy} L ${e.x} ${e.y}`;
  const forePath = `M ${e.x} ${e.y} L ${hx} ${hy}`;
  const bend = Math.round((Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2)))) * 180) / Math.PI);
  return (
    <g data-arm={name} data-elbow-angle={bend} data-lift={lift.toFixed(2)} pointerEvents="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={upperPath} fill="none" stroke={INK} strokeWidth={15} />
      <path d={forePath} fill="none" stroke={INK} strokeWidth={14} />
      <circle cx={e.x} cy={e.y} r={7.5} fill={INK} />
      <path d={upperPath} fill="none" stroke={upper} strokeWidth={10.5} />
      <path d={forePath} fill="none" stroke={fore} strokeWidth={9.5} />
      <circle cx={e.x} cy={e.y} r={5.2} fill={fore} />
      <circle cx={sx} cy={sy} r={6.5} fill={upper} stroke={INK} strokeWidth={2.2} />
      <g transform={"translate(" + hx + " " + hy + ")"}>
        <ToyHand skin={hand} side={-1} />
      </g>
    </g>
  );
}

function DollBody({ look, wave, hold }: { look: Look; wave: number; hold?: string | null }) {
  const skin = SKINS[look.skin];
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <OutfitBack look={look} />
      <rect x={-8} y={26} width={16} height={14} rx={5} fill={skin} />
      <g fill={skin}>
        <rect x={-19} y={108} width={11} height={46} rx={5} />
        <rect x={8} y={108} width={11} height={46} rx={5} />
      </g>
      <Shoes kind={look.shoes} />
      <Outfit look={look} />
      <DollArm side={-1} wave={wave} skin={skin} look={look} hold={hold} />
      <DollArm side={1} wave={wave} skin={skin} look={look} hold={hold} />
    </g>
  );
}

interface Makeup {
  blush: boolean;
  shadow: number;
  gloss: number;
  sticker: number;
}
const SHADOW_COLORS = ["#C7B0F5", "#9CC9F5", "#FFE27A", "#F6C48A"];
const GLOSS_COLORS = ["#FF9EBB", "#FF8A6A"];

function Face({ guest, happy, chewing, blink, time, look, paint }: { guest: Guest; happy: boolean; chewing: boolean; blink: boolean; time: number; look?: Look; paint?: Makeup }) {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
      {look ? <HairBack style={look.hair} /> : <Ears guest={guest} />}
      <ellipse rx={38} ry={34} fill={guest.fur} />
      {look && <path d="M -38 -5 Q -39 -37 0 -37 Q 39 -37 38 -5 Q 24 -12 14 -23 Q -6 -9 -38 -5 Z" fill={HAIRS[look.hair]} />}
      {guest.animal === "unicorn" && (
        <g stroke="none">
          <circle cx={-14} cy={-27} r={9} fill="#FF9EC2" />
          <circle cx={0} cy={-30} r={9} fill="#B79CF2" />
          <circle cx={14} cy={-27} r={9} fill="#7CCBF2" />
        </g>
      )}
      <ellipse cx={-24} cy={9} rx={7} ry={5} fill="#FF8FB1" opacity={0.55} stroke="none" />
      <ellipse cx={24} cy={9} rx={7} ry={5} fill="#FF8FB1" opacity={0.55} stroke="none" />
      {paint && paint.shadow >= 0 && (
        <g opacity={0.7} stroke="none">
          <ellipse cx={-14} cy={-6} rx={10} ry={5} fill={SHADOW_COLORS[paint.shadow]} />
          <ellipse cx={14} cy={-6} rx={10} ry={5} fill={SHADOW_COLORS[paint.shadow]} />
        </g>
      )}
      {paint && paint.blush && (
        <g stroke="none">
          <ellipse cx={-22} cy={10} rx={9} ry={6} fill="#FF8FB1" opacity={0.85} />
          <ellipse cx={22} cy={10} rx={9} ry={6} fill="#FF8FB1" opacity={0.85} />
        </g>
      )}
      {happy || blink ? (
        <path d="M -20 0 Q -14 -8 -8 0 M 8 0 Q 14 -8 20 0" fill="none" strokeWidth={3} />
      ) : (
        <g stroke="none">
          <circle cx={-14} cy={-3} r={5.5} fill={INK} />
          <circle cx={14} cy={-3} r={5.5} fill={INK} />
          <circle cx={-12} cy={-5} r={2} fill="#FFFFFF" />
          <circle cx={16} cy={-5} r={2} fill="#FFFFFF" />
        </g>
      )}
      {look ? (
        <path d="M -2 6 Q 0 8 2 6" fill="none" strokeWidth={2} />
      ) : (
        <ellipse cx={0} cy={6} rx={4} ry={3} fill={INK} stroke="none" />
      )}
      {chewing ? (
        <ellipse cx={0} cy={17} rx={6} ry={2.5 + 3.5 * Math.abs(Math.sin(time * 9))} fill="#D94C6A" />
      ) : happy ? (
        <g>
          <path d="M -10 13 Q 0 28 10 13 Z" fill={paint && paint.gloss >= 0 ? GLOSS_COLORS[paint.gloss] : "#D94C6A"} />
          {paint && paint.gloss >= 0 && <ellipse cx={-2} cy={18} rx={3.2} ry={1.6} fill="#FFFFFF" opacity={0.7} stroke="none" />}
        </g>
      ) : (
        <g>
          <path d="M -7 14 Q 0 20 7 14" fill="none" stroke={paint && paint.gloss >= 0 ? GLOSS_COLORS[paint.gloss] : INK} strokeWidth={paint && paint.gloss >= 0 ? 4.2 : 2.5} />
          {paint && paint.gloss >= 0 && <ellipse cx={-1} cy={16} rx={2.4} ry={1.1} fill="#FFFFFF" opacity={0.75} stroke="none" />}
        </g>
      )}
      {paint && paint.sticker >= 0 && (
        <g transform="translate(26 16)">
          {paint.sticker === 0 && <path d={HEART} transform="scale(0.55)" fill="#FF7FAE" stroke={INK} strokeWidth={1.5} />}
          {paint.sticker === 1 && <path d={STAR} transform="scale(0.5)" fill="#FFC94D" stroke={INK} strokeWidth={1.5} />}
          {paint.sticker === 2 && (
            <g fill="#C7B0F5" stroke={INK} strokeWidth={1.2}>
              <ellipse cx={-4} cy={0} rx={5} ry={3} />
              <ellipse cx={4} cy={0} rx={5} ry={3} />
            </g>
          )}
          {paint.sticker === 3 && <Flower x={0} y={0} s={1.1} c="#FF9EBB" />}
        </g>
      )}
      {look && look.glasses >= 0 && <Glasses kind={look.glasses} />}
      {look && look.head >= 0 && (
        <g transform={look.head === 0 ? "translate(20 -30) rotate(18) scale(0.85)" : look.head === 3 ? "translate(0 -46)" : "translate(0 -37)"}>
          <Headwear kind={look.head} look={look} />
        </g>
      )}
    </g>
  );
}

function SeatedOutfit({ look }: { look: Look }) {
  const body = "M -30 26 Q -40 82 -38 90 L 38 90 Q 40 82 30 26 Z";
  const c = clothingColor(look);
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
      {look.role === 2 && (
        <g fill="#E6F6FF" fillOpacity={0.9}>
          <ellipse cx={-42} cy={44} rx={22} ry={12} transform="rotate(-30 -42 44)" />
          <ellipse cx={42} cy={44} rx={22} ry={12} transform="rotate(30 42 44)" />
        </g>
      )}
      {look.role === 4 && (
        <g>
          <rect x={-40} y={30} width={18} height={36} rx={6} fill="#B9C6DE" />
        </g>
      )}
      {look.dress >= 0 ? (
        <g>
          <path d="M -32 26 Q -46 78 -50 90 L 50 90 Q 46 78 32 26 Z" fill={c} />
          {look.dress < 4 && (
            <g>
              <path d="M -22 28 Q 0 44 22 28 L 20 38 Q 0 52 -20 38 Z" fill="#FFFFFF" />
              <path d="M -7 44 L 0 50 L 7 44 L 0 56 Z" fill="#FFE27A" />
              {[[-16, 64], [16, 68], [0, 78]].map(([x, y]) => (
                <path key={x} d={SPARK} transform={"translate(" + x + " " + y + ") scale(0.32)"} fill="#FFFFFF" stroke="none" />
              ))}
            </g>
          )}
          {look.dress === 4 && <Flower x={0} y={62} s={1.3} c="#FFFFFF" />}
        </g>
      ) : (
        <g>
          <path d={body} fill={look.shirt >= 0 ? SHIRT_COLORS[look.shirt] : "#FF8FB8"} />
          <path d="M -34 78 L 34 78 L 36 90 L -36 90 Z" fill={look.pants >= 0 ? PANTS_COLORS[look.pants] : "#5B7FE0"} />
          {look.shirt === 1 && <path d="M -16 28 L 0 46 L 16 28 L 11 28 L 0 40 L -11 28 Z" fill="#7CCBF2" />}
          {look.shirt === 0 && <path d={HEART} transform="translate(0 52) scale(0.5)" fill="#FFFFFF" stroke="none" />}
          {look.shirt === 2 && <circle cx={0} cy={52} r={4.5} fill="#FF9EBB" />}
          {look.shirt === 4 && <path d="M -22 48 L 22 48 M -22 60 L 22 60" stroke="#FFFFFF" strokeWidth={3} />}
        </g>
      )}
      <DollPurse look={look} seated />
    </g>
  );
}

interface Carry {
  kind: string;
  id: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  moved: boolean;
  ox: number;
  oy: number;
}

interface Bubble {
  x: number;
  y: number;
  r: number;
  born: number;
}

interface BathSpot {
  x: number;
  y: number;
  rx: number;
  ry: number;
  clean: number;
  rot: number;
  surf: number;
}

interface BathThing {
  id: string;
  x: number;
  y: number;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  placed: boolean;
}

interface BathState {
  spots: BathSpot[];
  things: BathThing[];
  bubbles: Bubble[];
  doneAt: number;
}

interface ToyState {
  kind: string;
  tool: string;
  x: number;
  y: number;
  fixed: boolean;
  fixedAt: number;
  progress: number;
}

interface ToyWorld {
  toys: ToyState[];
  doneAt: number;
}

interface PPiece {
  col: number;
  row: number;
  x: number;
  y: number;
  hx: number;
  hy: number;
  placed: boolean;
}

interface PuzzleWorld {
  which: number;
  pieces: PPiece[];
  doneAt: number;
  cols: number;
  rows: number;
}

const PUZZLES = [
  { cols: 2, rows: 2 },
  { cols: 3, rows: 2 },
  { cols: 3, rows: 2 },
];

function bathLayout(wide: boolean): { spots: BathSpot[]; things: BathThing[] } {
  const sp = (x: number, y: number, rx: number, ry: number, rot: number, surf: number): BathSpot => ({ x, y, rx, ry, clean: 0, rot, surf });
  if (wide) {
    return {
      spots: [
        sp(590, 70, 20, 15, 20, 0),
        sp(650, 125, 18, 14, -15, 0),
        sp(612, 150, 14, 12, 40, 0),
        sp(560, 228, 20, 13, 10, 1),
        sp(652, 232, 17, 12, -30, 1),
        sp(170, 262, 24, 15, 15, 2),
        sp(275, 282, 20, 13, -20, 2),
        sp(380, 255, 22, 14, 35, 2),
        sp(150, 356, 20, 9, 0, 3),
        sp(420, 366, 22, 9, 0, 3),
        sp(362, 150, 12, 9, 20, 4),
        sp(384, 206, 12, 8, -15, 4),
      ],
      things: [
        { id: "duck", x: 640, y: 366, sx: 640, sy: 366, tx: 466, ty: 190, placed: false },
        { id: "brush", x: 262, y: 372, sx: 262, sy: 372, tx: 742, ty: 232, placed: false },
        { id: "towel", x: 724, y: 372, sx: 724, sy: 372, tx: 262, ty: 104, placed: false },
      ],
    };
  }
  return {
    spots: [
      sp(240, 64, 20, 15, 20, 0),
      sp(318, 110, 18, 14, -15, 0),
      sp(262, 142, 14, 12, 40, 0),
      sp(216, 230, 20, 13, 10, 1),
      sp(314, 236, 17, 12, -30, 1),
      sp(84, 388, 24, 15, 15, 2),
      sp(180, 404, 20, 13, -20, 2),
      sp(262, 384, 22, 14, 35, 2),
      sp(94, 548, 22, 9, 0, 3),
      sp(268, 556, 22, 9, 0, 3),
      sp(108, 88, 12, 9, 20, 4),
      sp(130, 140, 12, 8, -15, 4),
    ],
    things: [
      { id: "duck", x: 318, y: 470, sx: 318, sy: 470, tx: 96, ty: 312, placed: false },
      { id: "brush", x: 60, y: 480, sx: 60, sy: 480, tx: 352, ty: 326, placed: false },
      { id: "towel", x: 206, y: 486, sx: 206, sy: 486, tx: 76, ty: 178, placed: false },
    ],
  };
}

function makeBath(wide: boolean): BathState {
  const l = bathLayout(wide);
  return { spots: l.spots, things: l.things, bubbles: [], doneAt: -1 };
}

function toyLayout(wide: boolean): ToyState[] {
  const t = (kind: string, tool: string, x: number, y: number): ToyState => ({ kind, tool, x, y, fixed: false, fixedAt: -9, progress: 0 });
  if (wide) return [t("bear", "bandaid", 105, 150), t("bunny", "needle", 300, 150), t("car", "wheel", 495, 160), t("robot", "gear", 690, 150)];
  return [t("bear", "bandaid", 105, 160), t("bunny", "needle", 295, 160), t("car", "wheel", 105, 355), t("robot", "gear", 295, 355)];
}

function makeToys(wide: boolean): ToyWorld {
  return { toys: toyLayout(wide), doneAt: -1 };
}

function puzzleGeom(wide: boolean, which: number) {
  const { cols, rows } = PUZZLES[which];
  const pw = wide ? 110 : 112;
  const ph = wide ? 110 : 112;
  if (wide) return { cols, rows, pw, ph, bx: 50, by: 200 - (rows * ph) / 2 };
  return { cols, rows, pw, ph, bx: 200 - (cols * pw) / 2, by: 70 };
}

function makePuzzle(wide: boolean, which: number): PuzzleWorld {
  const g = puzzleGeom(wide, which);
  const pieces: PPiece[] = [];
  const n = g.cols * g.rows;
  for (let i = 0; i < n; i++) {
    const col = i % g.cols;
    const row = Math.floor(i / g.cols);
    let hx: number;
    let hy: number;
    if (wide) {
      hx = 520 + col * 124 + (g.cols === 2 ? 60 : 0);
      hy = 112 + row * 160;
    } else {
      const perRow = n === 4 ? 2 : 3;
      const rr = Math.floor(i / perRow);
      const cc = i % perRow;
      hx = 200 + (cc - (perRow - 1) / 2) * 124;
      hy = 410 + rr * 128;
    }
    pieces.push({ col, row, x: hx, y: hy, hx, hy, placed: false });
  }
  return { which, pieces, doneAt: -1, cols: g.cols, rows: g.rows };
}

function Sparkles({ x, y, t, n, spread }: { x: number; y: number; t: number; n: number; spread: number }) {
  return (
    <g pointerEvents="none">
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + i;
        const p = (t * 0.9 + i / n) % 1;
        const r = spread * (0.45 + 0.55 * p);
        return (
          <path
            key={i}
            d={SPARK}
            transform={"translate(" + (x + Math.cos(a) * r) + " " + (y + Math.sin(a) * r * 0.8) + ") scale(" + (0.5 + 0.7 * Math.sin(p * Math.PI)) + ") rotate(" + (t * 60 + i * 30) + ")"}
            fill={i % 2 ? "#FFFFFF" : "#FFE27A"}
            stroke="#F2B93B"
            strokeWidth={1.2}
            opacity={Math.sin(p * Math.PI)}
          />
        );
      })}
    </g>
  );
}

function Confetti({ W, H, t }: { W: number; H: number; t: number }) {
  return (
    <g pointerEvents="none">
      {Array.from({ length: 60 }, (_, i) => {
        const fall = (t * (90 + (i % 5) * 25) + i * 71) % (H + 40);
        return (
          <rect
            key={i}
            x={-5}
            y={-3}
            width={10}
            height={7}
            rx={2}
            fill={CONFETTI[i % CONFETTI.length]}
            transform={"translate(" + (((i * 97) % W) + Math.sin(t * 3 + i) * 12) + " " + (fall - 20) + ") rotate(" + (t * 200 + i * 40) + ")"}
          />
        );
      })}
    </g>
  );
}

function HomeIcon() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <path d="M -15 0 L -15 15 L 15 15 L 15 0 Z" fill="#FFF1D6" />
      <path d="M -21 1 L 0 -17 L 21 1 Z" fill="#FF7FAE" />
      <path d="M -5 15 L -5 5 Q 0 1 5 5 L 5 15 Z" fill="#B79CF2" />
      <circle cx={9} cy={7} r={3} fill="#7CCBF2" />
    </g>
  );
}

function SparklePair({ t }: { t: number }) {
  return (
    <g stroke="none" opacity={0.9}>
      <path d={SPARK} transform={"translate(-52 -50) scale(" + (0.6 + 0.2 * Math.sin(t * 5)) + ")"} fill="#FFE27A" />
      <path d={SPARK} transform={"translate(54 -40) scale(" + (0.5 + 0.2 * Math.sin(t * 5 + 2)) + ")"} fill="#FFFFFF" />
    </g>
  );
}

function Teddy({ fixed, t }: { fixed: boolean; t: number }) {
  const fur = "#C98B5A";
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
      <circle cx={-30} cy={-44} r={15} fill={fur} />
      <circle cx={30} cy={-44} r={15} fill={fur} />
      <circle cx={-30} cy={-44} r={7} fill="#F3C9A0" stroke="none" />
      <circle cx={30} cy={-44} r={7} fill="#F3C9A0" stroke="none" />
      <ellipse cx={-46} cy={22} rx={14} ry={24} fill={fur} transform="rotate(25 -46 22)" />
      <ellipse cx={46} cy={22} rx={14} ry={24} fill={fur} transform="rotate(-25 46 22)" />
      <ellipse cx={0} cy={28} rx={40} ry={36} fill={fur} />
      <ellipse cx={0} cy={32} rx={24} ry={22} fill="#F3C9A0" stroke="none" />
      <ellipse cx={-26} cy={60} rx={16} ry={11} fill={fur} />
      <ellipse cx={26} cy={60} rx={16} ry={11} fill={fur} />
      <circle cx={0} cy={-18} r={40} fill={fur} />
      <ellipse cx={0} cy={-6} rx={17} ry={12} fill="#F3C9A0" />
      <ellipse cx={0} cy={-11} rx={7} ry={5} fill={INK} stroke="none" />
      {fixed ? (
        <path d="M -22 -24 Q -16 -31 -10 -24 M 10 -24 Q 16 -31 22 -24" fill="none" strokeWidth={3} />
      ) : (
        <g stroke="none">
          <circle cx={-16} cy={-25} r={5} fill={INK} />
          <circle cx={16} cy={-25} r={5} fill={INK} />
        </g>
      )}
      {fixed ? <path d="M -8 0 Q 0 8 8 0" fill="none" /> : <path d="M -8 4 Q 0 -3 8 4" fill="none" />}
      {fixed ? (
        <g transform="translate(21 -8) rotate(35)">
          <rect x={-17} y={-7} width={34} height={14} rx={6} fill="#FFD7A8" strokeWidth={2} />
          <rect x={-6} y={-7} width={12} height={14} fill="#F6BE84" stroke="none" />
        </g>
      ) : (
        <path d="M 12 -14 L 20 -8 L 13 -3 L 22 3 L 15 9" fill="none" stroke="#7A4B32" strokeWidth={2.5} />
      )}
      {!fixed && (
        <g fill="#FFFFFF" stroke={INK} strokeWidth={1.5}>
          <circle cx={34} cy={8} r={4} />
          <circle cx={40} cy={17} r={3} />
        </g>
      )}
      {fixed && <SparklePair t={t} />}
    </g>
  );
}

function ToyBunny({ fixed, t }: { fixed: boolean; t: number }) {
  const fur = "#F4ECFB";
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={-15} cy={-58} rx={10} ry={28} fill={fur} />
      {fixed ? (
        <ellipse cx={16} cy={-58} rx={10} ry={28} fill={fur} transform="rotate(8 16 -30)" />
      ) : (
        <g transform="translate(44 -66) rotate(60)">
          <ellipse rx={10} ry={26} fill={fur} />
          <ellipse rx={5} ry={17} fill="#F9B4D0" stroke="none" />
        </g>
      )}
      <ellipse cx={-15} cy={-58} rx={5} ry={18} fill="#F9B4D0" stroke="none" />
      {fixed && <ellipse cx={16} cy={-58} rx={5} ry={18} fill="#F9B4D0" stroke="none" transform="rotate(8 16 -30)" />}
      <ellipse cx={0} cy={30} rx={38} ry={34} fill={fur} />
      <ellipse cx={0} cy={36} rx={22} ry={20} fill="#FFFFFF" stroke="none" />
      <ellipse cx={-40} cy={26} rx={11} ry={20} fill={fur} transform="rotate(20 -40 26)" />
      <ellipse cx={40} cy={26} rx={11} ry={20} fill={fur} transform="rotate(-20 40 26)" />
      <ellipse cx={-22} cy={62} rx={16} ry={10} fill={fur} />
      <ellipse cx={22} cy={62} rx={16} ry={10} fill={fur} />
      <circle cx={0} cy={-16} r={38} fill={fur} />
      {fixed && (
        <g stroke="#D94C82" strokeWidth={2.2}>
          {[-37, -34, -31].map((y) => (
            <path key={y} d={"M 11 " + y + " L 21 " + (y - 2)} />
          ))}
        </g>
      )}
      {!fixed && <path d="M 8 -32 Q 14 -40 24 -36" fill="none" stroke="#C9B6DC" strokeWidth={2} strokeDasharray="3 3" />}
      {fixed ? (
        <path d="M -22 -20 Q -16 -27 -10 -20 M 10 -20 Q 16 -27 22 -20" fill="none" strokeWidth={3} />
      ) : (
        <g stroke="none">
          <circle cx={-15} cy={-21} r={5} fill={INK} />
          <circle cx={15} cy={-21} r={5} fill={INK} />
        </g>
      )}
      <ellipse cx={0} cy={-8} rx={5} ry={3.5} fill="#F48FB1" stroke="none" />
      {fixed ? <path d="M -8 -2 Q 0 6 8 -2" fill="none" /> : <path d="M -8 2 Q 0 -5 8 2" fill="none" />}
      {fixed && <SparklePair t={t} />}
    </g>
  );
}

function ToyCar({ fixed, t }: { fixed: boolean; t: number }) {
  const wheel = (x: number, y: number) => (
    <g transform={"translate(" + x + " " + y + ")"}>
      <circle r={15} fill="#4A3A55" />
      <circle r={7} fill="#D9D3E8" />
    </g>
  );
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
      <path d="M -30 -4 L -20 -30 L 22 -30 L 34 -4 Z" fill="#FFD3E3" />
      <path d="M -56 0 Q -58 -12 -44 -12 L 46 -12 Q 60 -12 58 4 L 56 22 L -56 22 Z" fill="#F4505E" />
      <circle cx={4} cy={-21} r={7} fill="#F6CBA8" stroke="none" />
      {fixed ? <path d="M -1 -23 Q 4 -19 9 -23" fill="none" strokeWidth={2} /> : <path d="M -1 -19 Q 4 -23 9 -19" fill="none" strokeWidth={2} />}
      <circle cx={-4} cy={-22} r={1.8} fill={INK} stroke="none" />
      <circle cx={12} cy={-22} r={1.8} fill={INK} stroke="none" />
      {wheel(-34, 24)}
      {fixed ? (
        wheel(34, 24)
      ) : (
        <g>
          <circle cx={34} cy={24} r={6} fill="#8C7A99" />
          <path d="M 50 44 L 62 52" stroke="#8C7A99" strokeWidth={3} strokeDasharray="3 3" />
        </g>
      )}
      {!fixed && <g transform="translate(70 56) rotate(20)">{wheel(0, 0)}</g>}
      {fixed && <SparklePair t={t} />}
    </g>
  );
}

function Gear({ x, y, r, c }: { x: number; y: number; r: number; c: string }) {
  return (
    <g transform={"translate(" + x + " " + y + ")"} fill={c} stroke={INK} strokeWidth={2} strokeLinejoin="round">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <rect key={a} x={-3.5} y={-r - 4} width={7} height={8} rx={1.5} transform={"rotate(" + a + ")"} />
      ))}
      <circle r={r} />
      <circle r={r * 0.38} fill="#FFFFFF" />
    </g>
  );
}

function ToyRobot({ fixed, t }: { fixed: boolean; t: number }) {
  const body = "#9ED0F0";
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
      <path d="M 0 -58 L 0 -70" />
      <circle cx={0} cy={-74} r={5} fill={fixed ? "#FFC94D" : "#D9D3E8"} />
      <rect x={-30} y={-58} width={60} height={46} rx={12} fill={body} />
      {fixed ? (
        <path d="M -18 -38 Q -13 -44 -8 -38 M 8 -38 Q 13 -44 18 -38" fill="none" strokeWidth={3} />
      ) : (
        <path d="M -19 -41 L -9 -33 M -9 -41 L -19 -33 M 9 -41 L 19 -33 M 19 -41 L 9 -33" fill="none" strokeWidth={3} />
      )}
      {fixed ? <path d="M -9 -24 Q 0 -16 9 -24" fill="none" /> : <path d="M -9 -20 L 9 -20" fill="none" />}
      <rect x={-34} y={-6} width={68} height={56} rx={10} fill={body} />
      <rect x={-50} y={-2} width={14} height={40} rx={7} fill={body} transform={fixed ? undefined : "rotate(12 -43 18)"} />
      <rect x={36} y={-2} width={14} height={40} rx={7} fill={body} />
      <rect x={-24} y={50} width={16} height={18} rx={4} fill={body} />
      <rect x={8} y={50} width={16} height={18} rx={4} fill={body} />
      <circle cx={0} cy={22} r={17} fill="#E8F4FD" />
      {fixed ? (
        <Gear x={0} y={22} r={12} c="#B79CF2" />
      ) : (
        <g>
          <circle cx={0} cy={22} r={6} fill="#C9D6E8" />
          <g transform="translate(58 58) rotate(15)">
            <Gear x={0} y={0} r={12} c="#B79CF2" />
          </g>
        </g>
      )}
      {fixed && <SparklePair t={t} />}
    </g>
  );
}

function ToyArt({ kind, fixed, t }: { kind: string; fixed: boolean; t: number }) {
  if (kind === "bear") return <Teddy fixed={fixed} t={t} />;
  if (kind === "bunny") return <ToyBunny fixed={fixed} t={t} />;
  if (kind === "car") return <ToyCar fixed={fixed} t={t} />;
  return <ToyRobot fixed={fixed} t={t} />;
}

function ToolArt({ tool }: { tool: string }) {
  if (tool === "bandaid") {
    return (
      <g transform="rotate(-30)" stroke={INK} strokeWidth={2.5}>
        <rect x={-30} y={-12} width={60} height={24} rx={11} fill="#FFD7A8" />
        <rect x={-10} y={-12} width={20} height={24} fill="#F6BE84" stroke="none" />
        <g fill="#E8A868" stroke="none">
          <circle cx={-4} cy={-4} r={1.6} />
          <circle cx={4} cy={4} r={1.6} />
          <circle cx={-4} cy={5} r={1.6} />
          <circle cx={4} cy={-5} r={1.6} />
        </g>
      </g>
    );
  }
  if (tool === "needle") {
    return (
      <g stroke={INK} strokeWidth={2.5} strokeLinecap="round" fill="none">
        <path d="M -26 24 L 22 -22" stroke="#C9D3E0" strokeWidth={5} />
        <ellipse cx={16} cy={-16} rx={2.5} ry={5} transform="rotate(45 16 -16)" fill="#FFFFFF" />
        <path d="M 18 -18 C 40 -30 40 10 10 6 C -6 4 0 30 -22 26" stroke="#D94C82" strokeWidth={3} />
      </g>
    );
  }
  if (tool === "wheel") {
    return (
      <g stroke={INK} strokeWidth={2.5}>
        <circle r={24} fill="#4A3A55" />
        <circle r={11} fill="#D9D3E8" />
        <circle r={3} fill={INK} stroke="none" />
      </g>
    );
  }
  return <Gear x={0} y={0} r={20} c="#B79CF2" />;
}

function BathThingArt({ id }: { id: string }) {
  if (id === "duck") {
    return (
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
        <path d="M -26 4 C -30 -10 -12 -14 -4 -6 C -2 -26 26 -26 24 -6 C 34 -4 32 14 18 18 L -14 18 C -24 16 -28 10 -26 4 Z" fill="#FFD84D" />
        <path d="M 22 -12 L 34 -8 L 22 -3 Z" fill="#FF9F43" />
        <circle cx={17} cy={-14} r={2.5} fill={INK} stroke="none" />
        <path d="M -14 2 Q -4 10 8 2" fill="none" />
      </g>
    );
  }
  if (id === "brush") {
    return (
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" transform="rotate(-40)">
        <rect x={-5} y={-4} width={10} height={36} rx={4} fill="#7CCBF2" />
        <rect x={-9} y={-30} width={18} height={28} rx={6} fill="#F7A8C4" />
        <path d="M -5 -26 L -5 -8 M 0 -27 L 0 -8 M 5 -26 L 5 -8" stroke="#FFFFFF" strokeWidth={2} />
      </g>
    );
  }
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <rect x={-26} y={-18} width={52} height={36} rx={7} fill="#B79CF2" />
      <path d="M -26 -6 L 26 -6 M -26 6 L 26 6" stroke="#E6DCFF" strokeWidth={4} />
    </g>
  );
}

function SpongeArt() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <path d="M -30 -12 Q -32 -22 -20 -22 L 22 -22 Q 32 -22 30 -12 L 30 14 Q 30 22 20 22 L -22 22 Q -31 22 -30 14 Z" fill="#FFE066" />
      <path d="M -30 -8 L 30 -8 L 30 0 L -30 0 Z" fill="#7FD8A4" stroke="none" />
      <path d="M -30 -8 L 30 -8 M -30 0 L 30 0" strokeWidth={1.5} />
      <g fill="#F2C230" stroke="none">
        <circle cx={-16} cy={11} r={3} />
        <circle cx={4} cy={14} r={2.5} />
        <circle cx={18} cy={9} r={3} />
      </g>
    </g>
  );
}

function PuzzleArt({ which }: { which: number }) {
  if (which === 0) {
    return (
      <g>
        <rect width={224} height={224} fill="#FFE8F1" />
        <circle cx={40} cy={40} r={16} fill="#FFD3E3" />
        <circle cx={190} cy={50} r={12} fill="#FFD3E3" />
        <circle cx={30} cy={180} r={12} fill="#FFD3E3" />
        <g transform="translate(112 118) scale(2.3)">
          <Teapot color="#FF7FAE" dark="#D94C82" />
        </g>
      </g>
    );
  }
  if (which === 1) {
    return (
      <g>
        <rect width={336} height={224} fill="#EAF7EE" />
        <circle cx={300} cy={36} r={18} fill="#FFF3B8" />
        <ellipse cx={168} cy={214} rx={150} ry={16} fill="#CDEBD3" />
        <g transform="translate(110 112) scale(1.25)">
          <ToyBunny fixed={true} t={0} />
        </g>
        <g transform="translate(246 140) scale(1.5)">
          <Treat id="cupcake" />
        </g>
        <path d={SPARK} transform="translate(40 50) scale(1.2)" fill="#FFE27A" />
      </g>
    );
  }
  return (
    <g>
      <rect width={336} height={224} fill="#E6F4FD" />
      <rect y={170} width={336} height={54} fill="#CFEAFA" />
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
        <rect x={40} y={26} width={256} height={140} rx={26} fill="#FFFFFF" />
        <rect x={58} y={42} width={220} height={108} rx={18} fill="#DDF3FF" />
        <path d="M 80 130 L 120 70 L 140 100" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
      </g>
      <g transform="translate(250 192) scale(1.1)">
        <BathThingArt id="duck" />
      </g>
      <g fill="#FFFFFF" stroke="#BFE0F5" strokeWidth={2}>
        <circle cx={70} cy={192} r={12} />
        <circle cx={96} cy={202} r={8} />
        <circle cx={130} cy={188} r={10} />
      </g>
    </g>
  );
}


// ======================= v1.1.0: sipping and the garden =======================

type Crop = "tea" | "corn" | "tomato" | "sunflower" | "daisy" | "tulip" | "rose";
const CROPS: Crop[] = ["tea", "corn", "tomato"];
const FLOWERS: Crop[] = ["sunflower", "daisy", "tulip", "rose"];
const FLOWER_COLOR: Record<string, string> = { sunflower: "#FFC94D", daisy: "#FFFFFF", tulip: "#FF8FB8", rose: "#F4505E" };
type PlotStage = "grass" | "dug" | "seed" | "growing" | "ripe";

interface Plot {
  stage: PlotStage;
  crop: Crop | null;
  plantedAt: number;
  wateredAt: number;
  wetUntil: number;
  ripeAt: number;
  dugAt: number;
}

interface GardenFx {
  kind: "drop" | "dirt" | "spark";
  x: number;
  y: number;
  born: number;
}

interface Garden {
  plots: Plot[];
  basket: Record<Crop, number>;
  bouquet: number;
  nextFlower: number;
  fx: GardenFx[];
  hintAt: number;
  flyCrop: Crop | null;
  flyFrom: { x: number; y: number };
  flyAt: number;
}

const GARDEN_TEA: Item = { kind: "tea", id: "gardentea", say: "garden tea", color: "#A8D98A", dark: "#5FA85A" };
const CROP_SNACKS: Record<Crop, Item> = {
  tea: GARDEN_TEA,
  corn: { kind: "treat", id: "corn", say: "corn on the cob", color: "#FFD34D", dark: "#5FB35A" },
  tomato: { kind: "treat", id: "tomato", say: "a tomato", color: "#F4505E", dark: "#4FAF62" },
};
const CROP_SAY: Record<Crop, string> = { tea: "tea leaves", corn: "corn", tomato: "tomatoes", sunflower: "sunflower", daisy: "daisy", tulip: "tulip", rose: "rose" };

const GROW_SPROUT = 1.6;
const GROW_RIPE = 5.2;
const SIP_LEN = 3.0;

function makeGarden(): Garden {
  return {
    plots: [0, 1, 2].map(() => ({ stage: "grass" as PlotStage, crop: null, plantedAt: -9, wateredAt: -9, wetUntil: -9, ripeAt: -9, dugAt: -9 })),
    basket: { tea: 0, corn: 0, tomato: 0, sunflower: 0, daisy: 0, tulip: 0, rose: 0 },
    bouquet: 0,
    nextFlower: 0,
    fx: [],
    hintAt: -9,
    flyCrop: null,
    flyFrom: { x: 0, y: 0 },
    flyAt: -9,
  };
}

function growthOf(p: Plot, t: number): number {
  if (p.stage === "ripe") return 1;
  if (p.stage !== "growing") return 0;
  return Math.max(0, Math.min(1, (t - p.wateredAt) / GROW_RIPE));
}

function plotPos(wide: boolean): { x: number; y: number }[] {
  return wide ? [0, 1, 2].map((i) => ({ x: 125 + i * 195, y: 160 })) : [0, 1, 2].map((i) => ({ x: 78 + i * 122, y: 292 }));
}

function gardenToolPos(wide: boolean): Record<string, { x: number; y: number }> {
  if (wide)
    return {
      shovel: { x: 68, y: 328 },
      seed_tea: { x: 176, y: 328 },
      seed_corn: { x: 284, y: 328 },
      seed_tomato: { x: 392, y: 328 },
      seed_flower: { x: 500, y: 328 },
      can: { x: 608, y: 328 },
      basket: { x: 716, y: 328 },
    };
  return {
    shovel: { x: 56, y: 468 },
    seed_tea: { x: 152, y: 468 },
    seed_corn: { x: 248, y: 468 },
    seed_tomato: { x: 344, y: 468 },
    seed_flower: { x: 80, y: 574 },
    can: { x: 200, y: 574 },
    basket: { x: 320, y: 574 },
  };
}

// Tea party shelf: the usual 7 items, plus harvested garden tea, corn and tomatoes.
function teaShelf(wide: boolean, basket: Record<Crop, number>, homegrown: boolean = false, dish: boolean = false): { item: Item; x: number; y: number; s: number }[] {
  const teas = ITEMS.filter((it) => it.kind === "tea");
  const treats = ITEMS.filter((it) => it.kind === "treat");
  if (basket.tea > 0) teas.push(GARDEN_TEA);
  if (homegrown) teas.push(HOMEGROWN_TEA);
  for (const c of ["corn", "tomato"] as Crop[]) if (basket[c] > 0) treats.push(CROP_SNACKS[c]);
  if (dish) treats.push(VEGGIE_DISH);
  const out: { item: Item; x: number; y: number; s: number }[] = [];
  if (wide) {
    const all = [...teas, ...treats];
    if (all.length === 7) {
      all.forEach((item, i) => out.push({ item, x: i < 3 ? 80 + i * 125 : 455 + (i - 3) * 95, y: 330, s: 1 }));
      return out;
    }
    const left = 82;
    const right = 724;
    const step = (right - left) / (all.length - 1);
    const s = Math.min(1, step / 86);
    all.forEach((item, i) => out.push({ item, x: left + i * step, y: 330, s }));
    return out;
  }
  if (teas.length === 3 && treats.length === 4) {
    teas.forEach((item, i) => out.push({ item, x: 75 + i * 125, y: 510, s: 1 }));
    treats.forEach((item, i) => out.push({ item, x: 55 + i * 97, y: 598, s: 1 }));
    return out;
  }
  const row = (list: Item[], y: number, gap: number, s: number) =>
    list.forEach((item, i) => out.push({ item, x: 200 + (i - (list.length - 1) / 2) * gap, y, s }));
  row(teas, 510, teas.length > 3 ? 94 : 125, teas.length > 3 ? 0.9 : 1);
  // v1.3.0: keep every treat on screen, even with garden corn, tomatoes and the veggie dish.
  const tGap = treats.length > 5 ? Math.min(68, 300 / (treats.length - 1)) : treats.length > 4 ? 68 : 97;
  row(treats, 598, tGap, treats.length > 5 ? Math.min(0.86, tGap / 72) : treats.length > 4 ? 0.86 : 1);
  return out;
}

function ease(p: number): number {
  const q = Math.max(0, Math.min(1, p));
  return q * q * (3 - 2 * q);
}

function ShovelArt() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
      <path d="M 0 -6 L 0 -30" strokeWidth={6} stroke="#C98A4B" />
      <path d="M -9 -40 Q 0 -46 9 -40 L 9 -30 L -9 -30 Z" fill="#C98A4B" />
      <path d="M -15 -6 L 15 -6 L 13 16 Q 0 34 -13 16 Z" fill="#A9B4C2" />
      <path d="M 0 -4 L 0 22" stroke="#7E8A99" strokeWidth={2} />
    </g>
  );
}

function WateringCanArt() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
      <path d="M -6 -16 Q 6 -34 20 -16" fill="none" strokeWidth={3} />
      <path d="M -20 -4 L -38 -18 L -44 -14 L -24 6 Z" fill="#7CCBF2" />
      <ellipse cx={-43} cy={-16} rx={6} ry={4} fill="#BFE6FA" transform="rotate(-35 -43 -16)" />
      <path d="M 20 -8 Q 36 -6 30 12" fill="none" strokeWidth={3} />
      <path d="M -22 -16 L 22 -16 L 20 22 Q 0 27 -20 22 Z" fill="#7CCBF2" />
      <path d="M -22 -16 L 22 -16" strokeWidth={3} />
      <path d="M 0 12 C -8 5 -5 -2 0 2 C 5 -2 8 5 0 12 Z" fill="#FFFFFF" stroke="none" />
    </g>
  );
}

function SeedPacketArt({ crop }: { crop: Crop }) {
  const bg = crop === "tea" ? "#DDF3D0" : crop === "corn" ? "#FFF1B8" : crop === "tomato" ? "#FFD9D9" : "#FFE6F2";
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <path d="M -20 -28 L 20 -28 L 20 28 L -20 28 Z" fill={bg} />
      <path d="M -20 -20 L 20 -20" />
      <g transform="translate(0 5) scale(0.62)" stroke={INK} strokeWidth={3.5}>
        <CropArt crop={crop} />
      </g>
    </g>
  );
}

function CropArt({ crop }: { crop: Crop }) {
  if (crop === "corn")
    return (
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
        <path d="M -8 26 Q -22 8 -14 -22 Q -10 0 -4 22 Z" fill="#6BBF59" />
        <path d="M 8 26 Q 22 8 14 -22 Q 10 0 4 22 Z" fill="#6BBF59" />
        <path d="M 0 -28 C 11 -28 12 -4 9 14 Q 0 28 -9 14 C -12 -4 -11 -28 0 -28 Z" fill="#FFD34D" />
        <g stroke="#D99416" strokeWidth={1.6}>
          <path d="M -8 -14 L 8 -14 M -9 -4 L 9 -4 M -8 6 L 8 6 M -6 15 L 6 15" />
          <path d="M -3 -22 L -3 20 M 3 -22 L 3 20" />
        </g>
      </g>
    );
  if (crop === "tomato")
    return (
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
        <circle cx={0} cy={4} r={22} fill="#F4505E" />
        <path d="M 0 -14 L -12 -24 L -3 -18 L 0 -28 L 3 -18 L 12 -24 L 4 -14 Z" fill="#4FAF62" />
        <ellipse cx={-8} cy={-2} rx={4} ry={6} fill="#FF8A8A" stroke="none" transform="rotate(25 -8 -2)" />
      </g>
    );
  if (crop === "sunflower" || crop === "daisy" || crop === "tulip" || crop === "rose") {
    const petal = FLOWER_COLOR[crop];
    return (
      <g stroke={INK} strokeWidth={2.4} strokeLinejoin="round">
        <path d="M 0 26 L 0 -8" stroke="#4F8F3E" strokeWidth={3} />
        <path d="M 0 8 Q -14 4 -16 -8" fill="none" stroke="#4F8F3E" strokeWidth={3} />
        {crop === "tulip" ? (
          <path d="M -12 -8 Q 0 -28 12 -8 Q 0 2 -12 -8 Z" fill={petal} />
        ) : (
          <g fill={petal}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cy={-16} rx={6} ry={10} transform={"rotate(" + a + ")"} />
            ))}
            <circle cy={-8} r={5} fill={crop === "daisy" ? "#FFC94D" : "#FFE08A"} />
          </g>
        )}
      </g>
    );
  }
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <path d="M 0 28 Q -2 6 0 -14" fill="none" stroke="#4F8F3E" strokeWidth={3} />
      <path d="M 0 4 C -20 4 -28 -10 -24 -22 C -10 -22 -2 -12 0 4 Z" fill="#6BBF59" />
      <path d="M 0 -4 C 20 -6 28 -20 24 -30 C 10 -30 2 -20 0 -4 Z" fill="#7BCB62" />
      <path d="M 0 -14 C -12 -20 -12 -34 0 -42 C 12 -34 12 -20 0 -14 Z" fill="#8FD36F" />
    </g>
  );
}

function BasketArt({ basket, s }: { basket: Record<Crop, number>; s?: number }) {
  const items: Crop[] = [];
  for (const c of CROPS) for (let k = 0; k < Math.min(2, basket[c]); k++) items.push(c);
  const shown = items.slice(-5);
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" transform={s ? "scale(" + s + ")" : undefined}>
      {shown.map((c, i) => (
        <g key={i} transform={"translate(" + ((i - (shown.length - 1) / 2) * 15) + " " + (-14 - (i % 2) * 6) + ") scale(0.5)"}>
          <CropArt crop={c} />
        </g>
      ))}
      <path d="M -30 -8 Q 0 -50 30 -8" fill="none" strokeWidth={4} stroke="#B9803F" />
      <path d="M -36 -8 L 36 -8 L 28 26 Q 0 32 -28 26 Z" fill="#D9A05B" />
      <g stroke="#B9803F" strokeWidth={2}>
        <path d="M -32 3 L 32 3 M -30 14 L 30 14" />
        <path d="M -18 -6 L -15 27 M 0 -6 L 0 29 M 18 -6 L 15 27" />
      </g>
    </g>
  );
}

function GardenGateIcon() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
      <circle cx={20} cy={-22} r={8} fill="#FFD34D" stroke="none" />
      <path d="M -26 20 L 26 20" stroke="#6BBF59" strokeWidth={5} />
      <path d="M -18 20 L -18 -14 M 18 20 L 18 -14" strokeWidth={5} stroke="#C98A4B" />
      <path d="M -18 -4 L 18 -4 M -18 9 L 18 9" stroke="#C98A4B" strokeWidth={4} />
      <path d="M 0 20 Q -2 8 0 0" fill="none" stroke="#4F8F3E" strokeWidth={3} />
      <path d="M 0 8 C -10 8 -13 0 -11 -6 C -4 -6 0 0 0 8 Z" fill="#6BBF59" />
      <path d="M 0 3 C 10 2 13 -6 11 -11 C 4 -11 0 -5 0 3 Z" fill="#7BCB62" />
    </g>
  );
}

// A plant at growth g (0 = just planted seed, 1 = ripe), drawn with its base at (0, 0).
function PlantArt({ crop, stage, g, t, wet }: { crop: Crop | null; stage: PlotStage; g: number; t: number; wet: boolean }) {
  if (stage === "seed" || (stage === "growing" && g < 0.12)) {
    return (
      <g stroke={INK} strokeWidth={2} strokeLinejoin="round">
        <ellipse cx={-7} cy={-3} rx={5} ry={3.5} fill="#C9A06A" transform="rotate(-20 -7 -3)" />
        <ellipse cx={6} cy={-4} rx={5} ry={3.5} fill="#C9A06A" transform="rotate(15 6 -4)" />
        <ellipse cx={0} cy={-8} rx={5} ry={3.5} fill="#D9B27A" />
        {stage === "growing" && <path d="M 0 -9 Q -2 -16 3 -20" fill="none" stroke="#5FA85A" strokeWidth={3} />}
      </g>
    );
  }
  if (!crop) return null;
  const sway = Math.sin(t * 2.2) * 2;
  if (g < 0.45) {
    const k = 0.35 + ((g - 0.12) / 0.33) * 0.3;
    return (
      <g transform={"rotate(" + sway + ") scale(" + k + ")"} stroke={INK} strokeWidth={3} strokeLinejoin="round">
        <path d="M 0 0 Q -1 -20 0 -34" fill="none" stroke="#4F8F3E" strokeWidth={4} />
        <path d="M 0 -22 C -18 -22 -26 -34 -22 -44 C -8 -44 -2 -34 0 -22 Z" fill="#7BCB62" />
        <path d="M 0 -26 C 18 -28 26 -40 22 -50 C 8 -50 2 -40 0 -26 Z" fill="#8FD36F" />
      </g>
    );
  }
  const k = g < 1 ? 0.68 + ((g - 0.45) / 0.55) * 0.32 : 1;
  const ripe = stage === "ripe";
  return (
    <g transform={"rotate(" + sway + ") scale(" + k + ")"} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
      {crop === "tea" && (
        <g>
          <path d="M -4 0 L -3 -30 L 3 -30 L 4 0 Z" fill="#8A6239" />
          <path d="M -36 -2 Q -44 -26 -30 -40 Q -24 -50 -10 -48 Q 0 -60 12 -48 Q 28 -50 32 -38 Q 44 -24 36 -2 Q 0 6 -36 -2 Z" fill="#5FB35A" />
          <g fill="#7BCB62" stroke={INK} strokeWidth={1.8}>
            <path d="M -22 -14 C -32 -16 -34 -28 -26 -32 C -18 -30 -16 -20 -22 -14 Z" />
            <path d="M 20 -12 C 30 -14 33 -26 25 -30 C 17 -28 15 -18 20 -12 Z" />
            <path d="M -8 -30 C -16 -36 -12 -48 -4 -48 C 0 -42 -2 -34 -8 -30 Z" />
            <path d="M 10 -32 C 18 -38 16 -50 8 -50 C 4 -44 5 -36 10 -32 Z" />
            <path d="M -2 -12 C -8 -20 0 -28 6 -22 C 8 -16 3 -10 -2 -12 Z" />
          </g>
          {ripe && (
            <g fill="#C8F0A0" stroke={INK} strokeWidth={1.8}>
              <ellipse cx={-20} cy={-34} rx={4} ry={7} transform="rotate(-30 -20 -34)" />
              <ellipse cx={18} cy={-36} rx={4} ry={7} transform="rotate(30 18 -36)" />
              <ellipse cx={0} cy={-48} rx={4} ry={7} />
              <ellipse cx={-6} cy={-16} rx={4} ry={7} transform="rotate(20 -6 -16)" />
              <ellipse cx={22} cy={-12} rx={4} ry={7} transform="rotate(-20 22 -12)" />
            </g>
          )}
        </g>
      )}
      {crop === "corn" && (
        <g>
          <path d="M 0 0 L 0 -92" stroke="#4F8F3E" strokeWidth={6} />
          <path d="M 0 -30 Q -34 -34 -40 -62 Q -16 -56 0 -40 Z" fill="#6BBF59" />
          <path d="M 0 -44 Q 34 -50 42 -78 Q 16 -70 0 -54 Z" fill="#6BBF59" />
          <path d="M 0 -70 Q -20 -84 -16 -100 Q -4 -90 0 -78 Z" fill="#7BCB62" />
          {g > 0.7 && (
            <g transform="translate(13 -40) rotate(18)">
              <path d="M 0 18 C 9 18 10 -4 7 -16 Q 0 -24 -7 -16 C -10 -4 -9 18 0 18 Z" fill="#FFD34D" />
              <path d="M -7 16 Q -12 0 -6 -14 L 0 18 Z" fill="#6BBF59" />
              <path d="M 0 -22 L -3 -32 M 0 -22 L 3 -32 M 0 -22 L 0 -34" stroke="#E8D48A" strokeWidth={1.8} />
            </g>
          )}
        </g>
      )}
      {(crop === "sunflower" || crop === "daisy" || crop === "tulip" || crop === "rose") && (
        <g transform="translate(0 -8) scale(1.15)">
          <CropArt crop={crop} />
        </g>
      )}
      {crop === "tomato" && (
        <g>
          <path d="M 0 0 L 0 -30 M 0 -22 L -22 -40 M 0 -22 L 22 -40 M 0 -30 L 0 -58" stroke="#4F8F3E" strokeWidth={4} fill="none" />
          <path d="M -30 -34 Q -44 -44 -34 -56 Q -22 -50 -30 -34 Z M 30 -34 Q 44 -44 34 -56 Q 22 -50 30 -34 Z" fill="#6BBF59" />
          <path d="M -12 -56 Q 0 -70 12 -56 Q 0 -48 -12 -56 Z" fill="#7BCB62" />
          {g > 0.7 && (
            <g>
              <circle cx={-20} cy={-26} r={11} fill={ripe ? "#F4505E" : "#9CCC65"} />
              <circle cx={19} cy={-24} r={11} fill={ripe ? "#F4505E" : "#9CCC65"} />
              <circle cx={0} cy={-14} r={12} fill={ripe ? "#F4505E" : "#A5D06A"} />
            </g>
          )}
        </g>
      )}
      {ripe && (
        <g fill="#FFE27A" stroke="none" opacity={0.6 + 0.4 * Math.sin(t * 5)}>
          <path d={SPARK} transform="translate(-40 -60) scale(0.6)" />
          <path d={SPARK} transform="translate(40 -70) scale(0.5)" />
        </g>
      )}
      {wet && null}
    </g>
  );
}


// ======================= v1.2.0 =======================

type NudgeKind = "garden" | "pets" | "dishes" | "bath" | "quest" | "kitchen" | "pond" | "bedroom" | "teeth" | "hair" | "sweep";
const NUDGES: Record<NudgeKind, string> = {
  garden: "You did it! Can you help water a real plant with a grown-up?",
  pets: "You did it! Can you help feed a real pet with a grown-up?",
  dishes: "You did it! Can you help wash a real cup today, with a grown-up?",
  bath: "You did it! Can you help clean the real bathroom with a grown-up?",
  quest: "You did it! Can you make real tea with a grown-up?",
  kitchen: "Yum! Can you help wash a real vegetable in the kitchen today, with a grown-up?",
  pond: "Water is fun! Always stay near real water with a grown-up.",
  bedroom: "Great job making the bed! Can you help smooth your real bed today, with a grown-up?",
  teeth: "Sparkly smile! Remember to brush your real teeth morning and night, with a grown-up!",
  hair: "Neat hair! Can you help brush your hair today?",
  sweep: "Clean floor! Can you help sweep up a little spot today, with a grown-up?",
};

const HOMEGROWN_TEA: Item = { kind: "tea", id: "homegrown", say: "homegrown tea", color: "#D9A441", dark: "#9A6A1E" };
const DRY_TIME = 5;
const BREW_TIME = 3;

// Tea quest: 0 grow tea, 1 pick leaves, 2 dry and cure, 3 jar, 4 brew, 5 serve, 6 done.
interface Quest {
  step: number;
  dryingAt: number;
  brewAt: number;
  celebAt: number;
  serveCelebAt: number;
}
function makeQuest(): Quest {
  return { step: 0, dryingAt: -9, brewAt: -9, celebAt: -9, serveCelebAt: -9 };
}

interface Pet {
  kind: "cat" | "dog";
  x: number;
  tx: number;
  eating: "food" | "water" | null;
  eatUntil: number;
  happyUntil: number;
  meals: number;
}
interface Pets {
  food: number;
  water: number;
  sel: string | null;
  pets: Pet[];
  doneNudged: boolean;
  hearts: { x: number; y: number; born: number }[];
}
function petsHome(wide: boolean): { cat: number; dog: number } {
  return wide ? { cat: 150, dog: 650 } : { cat: 80, dog: 320 };
}
function makePets(wide: boolean): Pets {
  const h = petsHome(wide);
  return {
    food: 0,
    water: 0,
    sel: null,
    pets: [
      { kind: "cat", x: h.cat, tx: h.cat, eating: null, eatUntil: -9, happyUntil: -9, meals: 0 },
      { kind: "dog", x: h.dog, tx: h.dog, eating: null, eatUntil: -9, happyUntil: -9, meals: 0 },
    ],
    doneNudged: false,
    hearts: [],
  };
}
function petsLayout(wide: boolean) {
  if (wide)
    return {
      floorY: 290,
      petY: 236,
      foodBowl: { x: 330, y: 290 },
      waterBowl: { x: 470, y: 290 },
      trayY: 346,
      items: [
        { id: "kibble", x: 130 },
        { id: "fish", x: 265 },
        { id: "bone", x: 400 },
        { id: "pitcher", x: 560 },
      ],
    };
  return {
    floorY: 420,
    petY: 330,
    foodBowl: { x: 125, y: 440 },
    waterBowl: { x: 275, y: 440 },
    trayY: 560,
    items: [
      { id: "kibble", x: 58 },
      { id: "fish", x: 152 },
      { id: "bone", x: 246 },
      { id: "pitcher", x: 340 },
    ],
  };
}

// Dishes: stage 0 dirty, 1 scrubbed (bubbly), 2 rinsed (wet), 3 dry, 4 put away.
interface Dish {
  kind: "cup" | "plate";
  stage: number;
  changedAt: number;
}
interface Dishes {
  dishes: Dish[];
  sel: string | null;
  bubbles: Bubble[];
  doneAt: number;
  nudged: boolean;
}
function makeDishes(): Dishes {
  return {
    dishes: [
      { kind: "cup", stage: 0, changedAt: -9 },
      { kind: "plate", stage: 0, changedAt: -9 },
      { kind: "cup", stage: 0, changedAt: -9 },
      { kind: "plate", stage: 0, changedAt: -9 },
    ],
    sel: null,
    bubbles: [],
    doneAt: -1,
    nudged: false,
  };
}
function dishesLayout(wide: boolean) {
  if (wide)
    return {
      sink: { x: 250, y: 130, w: 300, h: 130 },
      dishPos: [0, 1, 2, 3].map((i) => ({ x: 292 + i * 72, y: 190 })),
      shelf: { x: 40, y: 120, w: 170, h: 150 },
      shelfPos: [0, 1, 2, 3].map((i) => ({ x: 82 + (i % 2) * 84, y: 160 + Math.floor(i / 2) * 70 })),
      rack: { x: 590, y: 120, w: 170, h: 150 },
      rackPos: [0, 1, 2, 3].map((i) => ({ x: 632 + (i % 2) * 84, y: 160 + Math.floor(i / 2) * 70 })),
      tools: ["sponge", "rinse", "towel", "shelf"].map((id, i) => ({ id, x: 160 + i * 160, y: 340 })),
    };
  return {
    sink: { x: 40, y: 190, w: 320, h: 170 },
    dishPos: [
      { x: 120, y: 245 },
      { x: 280, y: 245 },
      { x: 120, y: 318 },
      { x: 280, y: 318 },
    ],
    shelf: { x: 30, y: 76, w: 340, h: 92 },
    shelfPos: [0, 1, 2, 3].map((i) => ({ x: 72 + i * 86, y: 122 })),
    rack: { x: 30, y: 376, w: 340, h: 84 },
    rackPos: [0, 1, 2, 3].map((i) => ({ x: 72 + i * 86, y: 418 })),
    tools: ["sponge", "rinse", "towel", "shelf"].map((id, i) => ({ id, x: 58 + i * 95, y: 560 })),
  };
}

// Bathroom cleaning tools (v1.2.0). surf: 0 mirror, 1 sink, 2 tub, 3 floor, 4 toilet.
function bathTools(wide: boolean): { id: string; x: number; y: number }[] {
  return wide
    ? [
        { id: "sponge", x: 236, y: 38 },
        { id: "cloth", x: 312, y: 38 },
        { id: "mop", x: 388, y: 38 },
      ]
    : [
        { id: "sponge", x: 62, y: 594 },
        { id: "cloth", x: 146, y: 594 },
        { id: "mop", x: 230, y: 594 },
      ];
}
function toiletPos(wide: boolean): { x: number; y: number } {
  return wide ? { x: 372, y: 118 } : { x: 118, y: 118 };
}

function LeafSprig({ dry }: { dry: number }) {
  // dry 0 = fresh green, 1 = cured brown
  const mix = (a: number[], b: number[]) =>
    "#" + a.map((v, i) => Math.round(v + (b[i] - v) * dry).toString(16).padStart(2, "0")).join("");
  const c1 = mix([0x6b, 0xbf, 0x59], [0x8a, 0x5a, 0x2e]);
  const c2 = mix([0x7b, 0xcb, 0x62], [0xa8, 0x74, 0x3e]);
  return (
    <g stroke={INK} strokeWidth={2.2} strokeLinejoin="round">
      <path d="M 0 14 Q -2 0 0 -12" fill="none" stroke="#6B5A3A" strokeWidth={2.5} />
      <path d="M 0 6 C -18 6 -24 -6 -20 -16 C -8 -16 -2 -8 0 6 Z" fill={c1} />
      <path d="M 0 -2 C 18 -4 24 -16 20 -24 C 8 -24 2 -16 0 -2 Z" fill={c2} />
      <path d="M 0 -10 C -10 -16 -10 -28 0 -34 C 10 -28 10 -16 0 -10 Z" fill={c2} />
    </g>
  );
}

function JarArt({ fill }: { fill: number }) {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <rect x={-20} y={-34} width={40} height={10} rx={3} fill="#E58BB0" />
      <path d="M -22 -24 L 22 -24 L 22 24 Q 22 30 16 30 L -16 30 Q -22 30 -22 24 Z" fill="#EAF8FF" fillOpacity={0.8} />
      {fill > 0 && (
        <path d={"M -19 " + (28 - 46 * fill) + " L 19 " + (28 - 46 * fill) + " L 19 24 Q 19 27 16 27 L -16 27 Q -19 27 -19 24 Z"} fill="#8A5A2E" stroke="none" />
      )}
      {fill > 0 && (
        <g stroke="none" fill="#A8743E">
          <ellipse cx={-8} cy={16} rx={5} ry={3} />
          <ellipse cx={7} cy={8} rx={5} ry={3} />
          <ellipse cx={-2} cy={-2} rx={5} ry={3} opacity={fill > 0.5 ? 1 : 0} />
        </g>
      )}
      <path d="M -14 -16 L -14 18" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
    </g>
  );
}

function KibbleArt() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <path d="M -22 -26 L 22 -26 L 18 26 L -18 26 Z" fill="#F2B25C" />
      <path d="M -22 -26 L 22 -26 L 20 -14 L -20 -14 Z" fill="#D98E3A" />
      <circle cx={-7} cy={2} r={4} fill="#7A4E30" stroke="none" />
      <circle cx={6} cy={8} r={4} fill="#7A4E30" stroke="none" />
      <circle cx={2} cy={-4} r={4} fill="#7A4E30" stroke="none" />
      <ellipse cx={0} cy={17} rx={9} ry={5} fill="#FFFFFF" stroke="none" />
    </g>
  );
}
function FishFoodArt() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <path d="M -26 0 Q -6 -16 12 0 Q -6 16 -26 0 Z" fill="#7CCBF2" />
      <path d="M 10 0 L 26 -12 L 26 12 Z" fill="#7CCBF2" />
      <circle cx={-16} cy={-3} r={2.5} fill={INK} stroke="none" />
    </g>
  );
}
function BoneArt() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" transform="rotate(-20)">
      <rect x={-20} y={-6} width={40} height={12} rx={6} fill="#FFF4DC" />
      <circle cx={-20} cy={-7} r={8} fill="#FFF4DC" />
      <circle cx={-20} cy={7} r={8} fill="#FFF4DC" />
      <circle cx={20} cy={-7} r={8} fill="#FFF4DC" />
      <circle cx={20} cy={7} r={8} fill="#FFF4DC" />
      <rect x={-18} y={-5} width={36} height={10} rx={5} fill="#FFF4DC" stroke="none" />
    </g>
  );
}
function PitcherArt() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <path d="M -18 -22 L 16 -22 L 14 24 L -16 24 Z" fill="#BFE6FA" />
      <path d="M -17 -8 L 15 -8 L 14 24 L -16 24 Z" fill="#6FC0EE" stroke="none" />
      <path d="M 16 -18 Q 32 -14 26 4" fill="none" />
      <path d="M -18 -22 L -28 -28 L -16 -14" fill="#BFE6FA" />
    </g>
  );
}
function PetBowlArt({ kind, level }: { kind: "food" | "water"; level: number }) {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <ellipse cy={-8} rx={40} ry={12} fill={kind === "food" ? "#FFE0EC" : "#DDF3FF"} />
      <path d="M -40 -8 Q -36 18 0 20 Q 36 18 40 -8 Z" fill={kind === "food" ? "#FF8FB8" : "#5BAEE0"} />
      {level > 0 && kind === "food" && (
        <g fill="#8A5A2E" stroke="none">
          {[[-18, -9], [-6, -6], [8, -10], [18, -6], [0, -12], [-12, -12], [12, -4]].map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r={4.5} opacity={level} />
          ))}
        </g>
      )}
      {level > 0 && <ellipse cy={-8} rx={32 * level} ry={8 * level} fill={kind === "food" ? "#C98A4B" : "#8FD3F4"} stroke="none" opacity={0.9} />}
      <path d={HEART} transform="translate(0 8) scale(0.7)" fill="#FFFFFF" stroke="none" />
    </g>
  );
}

function PetArt({ kind, t, eating, happy, face }: { kind: "cat" | "dog"; t: number; eating: boolean; happy: boolean; face: number }) {
  const cat = kind === "cat";
  const fur = cat ? "#F6A85C" : "#C68A55";
  const dark = cat ? "#D9823A" : "#9C6636";
  const bob = eating ? Math.abs(Math.sin(t * 9)) * 5 : 0;
  const tail = Math.sin(t * (happy ? 10 : 3)) * (happy ? 18 : 8);
  return (
    <g stroke={INK} strokeWidth={2.8} strokeLinejoin="round" strokeLinecap="round">
      {/* tail */}
      <path d={"M " + -34 * face + " 20 Q " + (-60 * face) + " " + (10 - tail) + " " + (-52 * face) + " " + (-18 - tail) } fill="none" stroke={INK} strokeWidth={12} />
      <path d={"M " + -34 * face + " 20 Q " + (-60 * face) + " " + (10 - tail) + " " + (-52 * face) + " " + (-18 - tail) } fill="none" stroke={fur} strokeWidth={7} />
      {/* body */}
      <ellipse cx={0} cy={18} rx={42} ry={30} fill={fur} />
      <ellipse cx={-16} cy={44} rx={12} ry={7} fill={fur} />
      <ellipse cx={18} cy={44} rx={12} ry={7} fill={fur} />
      {!cat && <ellipse cx={4} cy={24} rx={20} ry={16} fill="#F3D9B8" stroke="none" />}
      {cat && (
        <g stroke={dark} strokeWidth={3} fill="none">
          <path d="M -14 -2 Q -8 6 -14 14" />
          <path d="M 0 -6 Q 6 4 0 14" />
        </g>
      )}
      {/* head */}
      <g transform={"translate(0 " + (bob + (eating ? 14 : 0)) + ")"}>
        {cat ? (
          <g>
            <path d="M -34 -40 L -30 -76 L -8 -56 Z" fill={fur} />
            <path d="M 34 -40 L 30 -76 L 8 -56 Z" fill={fur} />
            <path d="M -29 -46 L -27 -66 L -15 -55 Z" fill="#F9B4D0" stroke="none" />
            <path d="M 29 -46 L 27 -66 L 15 -55 Z" fill="#F9B4D0" stroke="none" />
          </g>
        ) : (
          <g>
            <path d="M -30 -52 Q -52 -40 -44 -6 Q -36 4 -26 -10 Z" fill={dark} />
            <path d="M 30 -52 Q 52 -40 44 -6 Q 36 4 26 -10 Z" fill={dark} />
          </g>
        )}
        <circle cy={-34} r={38} fill={fur} />
        {happy || eating ? (
          <g fill="none" strokeWidth={3}>
            <path d="M -22 -38 Q -15 -46 -8 -38" />
            <path d="M 8 -38 Q 15 -46 22 -38" />
          </g>
        ) : (
          <g fill={INK} stroke="none">
            <circle cx={-15} cy={-38} r={4.5} />
            <circle cx={15} cy={-38} r={4.5} />
          </g>
        )}
        <ellipse cx={-24} cy={-26} rx={7} ry={4.5} fill="#F9A0B8" stroke="none" />
        <ellipse cx={24} cy={-26} rx={7} ry={4.5} fill="#F9A0B8" stroke="none" />
        {cat ? (
          <g>
            <path d="M -5 -28 L 5 -28 L 0 -23 Z" fill="#E8739A" stroke="none" />
            <path d="M -8 -19 Q -4 -14 0 -19 Q 4 -14 8 -19" fill="none" strokeWidth={2.4} />
            <g strokeWidth={2}>
              <path d="M -30 -24 L -48 -28 M -30 -20 L -48 -18 M 30 -24 L 48 -28 M 30 -20 L 48 -18" />
            </g>
          </g>
        ) : (
          <g>
            <ellipse cy={-27} rx={7} ry={5} fill={INK} stroke="none" />
            <path d="M -9 -18 Q 0 -10 9 -18" fill="none" strokeWidth={2.4} />
            {happy && <path d="M -5 -14 Q 0 -4 6 -14 Z" fill="#F27D9A" stroke="none" />}
          </g>
        )}
        <path d="M -12 2 Q 0 10 12 2" fill="none" stroke={cat ? "#E85C8A" : "#4A90D9"} strokeWidth={6} />
      </g>
    </g>
  );
}

function DishArt({ kind, stage }: { kind: "cup" | "plate"; stage: number }) {
  const dirty = stage === 0;
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      {kind === "plate" ? (
        <g>
          <ellipse rx={34} ry={13} fill="#FFFFFF" />
          <ellipse rx={22} ry={7.5} fill="#FFF3F8" stroke="#E3B7CB" strokeWidth={2} />
        </g>
      ) : (
        <g transform="translate(-4 4)">
          <path d="M 20 -10 C 34 -12 32 8 18 6" fill="none" strokeWidth={3} />
          <path d="M -20 -14 L 20 -14 L 17 12 Q 0 18 -17 12 Z" fill="#FFFFFF" />
          <ellipse cy={-14} rx={20} ry={5} fill="#FFF3F8" />
        </g>
      )}
      {dirty && (
        <g fill="#A8825A" stroke="none" opacity={0.9}>
          <ellipse cx={-8} cy={kind === "plate" ? 0 : -2} rx={9} ry={4} />
          <ellipse cx={9} cy={kind === "plate" ? 2 : 4} rx={6} ry={3} />
        </g>
      )}
      {stage === 1 && (
        <g fill="#FFFFFF" fillOpacity={0.85} stroke="#BFE0F5" strokeWidth={1.8}>
          <circle cx={-12} cy={-6} r={7} />
          <circle cx={2} cy={-10} r={9} />
          <circle cx={14} cy={-4} r={6} />
          <circle cx={-2} cy={0} r={6} />
        </g>
      )}
      {stage === 2 && (
        <g fill="#7CCBF2" stroke="#4A9FD0" strokeWidth={1.2}>
          <path d="M -10 -8 Q -6 -2 -10 2 Q -14 -2 -10 -8 Z" />
          <path d="M 8 -4 Q 12 2 8 6 Q 4 2 8 -4 Z" />
        </g>
      )}
      {stage >= 3 && (
        <g transform="translate(16 -14) scale(0.6)">
          <path d={SPARK} fill="#FFE27A" stroke="#F2C14E" strokeWidth={2} />
        </g>
      )}
    </g>
  );
}

function DishToolArt({ id }: { id: string }) {
  if (id === "sponge") return <SpongeArt />;
  if (id === "rinse")
    return (
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
        <path d="M -24 -8 L -24 -20 Q -24 -30 -12 -30 L 4 -30 Q 14 -30 14 -20 L 14 -14" fill="none" stroke="#9FB3CC" strokeWidth={7} />
        <rect x={8} y={-16} width={14} height={8} rx={2} fill="#C9D6E8" />
        {[0, 1, 2].map((k) => (
          <path key={k} d="M 0 -4 Q 4 2 0 6 Q -4 2 0 -4 Z" transform={"translate(" + (6 + k * 9) + " " + (8 + (k % 2) * 8) + ")"} fill="#7CCBF2" stroke="#4A9FD0" strokeWidth={1.5} />
        ))}
      </g>
    );
  if (id === "towel")
    return (
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
        <rect x={-26} y={-20} width={52} height={40} rx={6} fill="#FFE08A" />
        <path d="M -26 -8 L 26 -8 M -26 8 L 26 8" stroke="#F2B93B" strokeWidth={3} />
      </g>
    );
  // shelf / cupboard
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <rect x={-28} y={-26} width={56} height={52} rx={5} fill="#F3DDB5" />
      <path d="M 0 -26 L 0 26" />
      <path d="M -28 -2 L 28 -2" />
      <circle cx={-6} cy={-13} r={2.5} fill={INK} />
      <circle cx={6} cy={-13} r={2.5} fill={INK} />
    </g>
  );
}

function ClothArt() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <path d="M -26 -16 L 24 -20 L 27 16 L -22 20 Z" fill="#B79CF2" />
      <path d="M -20 -8 L 20 -11 M -19 6 L 21 3" stroke="#9B7BE0" strokeWidth={2.5} />
    </g>
  );
}
function MopArt() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
      <path d="M 6 -44 L -4 14" stroke="#C99A5B" strokeWidth={6} />
      <path d="M -24 12 L 16 12 L 22 36 Q -4 44 -30 36 Z" fill="#DDF3FF" />
      <g stroke="#9FCDEA" strokeWidth={2}>
        <path d="M -18 16 L -22 36 M -8 16 L -9 39 M 2 16 L 5 38 M 11 15 L 16 34" />
      </g>
    </g>
  );
}
function ToiletArt() {
  return (
    <g stroke={INK} strokeWidth={2.8} strokeLinejoin="round">
      <rect x={-30} y={-70} width={60} height={52} rx={8} fill="#FFFFFF" />
      <rect x={16} y={-62} width={8} height={5} rx={2} fill="#C9D6E8" />
      <path d="M -24 -18 L 24 -18 L 20 22 Q 0 34 -20 22 Z" fill="#FFFFFF" />
      <ellipse cy={-18} rx={34} ry={13} fill="#FFFFFF" />
      <ellipse cy={-18} rx={22} ry={7} fill="#CFEAFA" />
      <path d="M -14 26 L -16 40 L 16 40 L 14 26" fill="#FFFFFF" />
    </g>
  );
}

function GrownUpArt() {
  return (
    <g stroke={INK} strokeWidth={2.2} strokeLinejoin="round">
      <path d="M -20 40 Q -24 4 0 2 Q 24 4 20 40 Z" fill="#7CCBF2" />
      <circle cy={-14} r={17} fill="#DDA173" />
      <path d="M -17 -18 Q -14 -34 0 -33 Q 14 -34 17 -18 Q 8 -26 0 -24 Q -8 -26 -17 -18 Z" fill="#3B2A33" />
      <circle cx={-6} cy={-13} r={2} fill={INK} stroke="none" />
      <circle cx={6} cy={-13} r={2} fill={INK} stroke="none" />
      <path d="M -5 -6 Q 0 -2 5 -6" fill="none" strokeWidth={2} />
    </g>
  );
}
function KidArt() {
  return (
    <g stroke={INK} strokeWidth={2.2} strokeLinejoin="round">
      <path d="M -14 40 L -17 16 Q 0 8 17 16 L 14 40 Z" fill="#FF8FB8" />
      <circle cy={2} r={14} fill="#F6CBA8" />
      <circle cx={-15} cy={-4} r={7} fill="#7A4B32" />
      <circle cx={15} cy={-4} r={7} fill="#7A4B32" />
      <path d="M -14 -4 Q 0 -18 14 -4 Q 6 -10 0 -8 Q -6 -10 -14 -4 Z" fill="#7A4B32" />
      <circle cx={-5} cy={3} r={1.8} fill={INK} stroke="none" />
      <circle cx={5} cy={3} r={1.8} fill={INK} stroke="none" />
      <path d="M -4 8 Q 0 12 4 8" fill="none" strokeWidth={1.8} />
    </g>
  );
}
function NudgeIcon({ kind }: { kind: NudgeKind }) {
  if (kind === "garden") return <g transform="scale(0.8)"><WateringCanArt /></g>;
  if (kind === "pets") return <g transform="scale(0.75)"><PetBowlArt kind="food" level={1} /></g>;
  if (kind === "dishes") return <g transform="scale(0.8)"><DishArt kind="cup" stage={3} /></g>;
  if (kind === "bath") return <g transform="scale(0.7)"><SpongeArt /></g>;
  if (kind === "kitchen") return <g transform="translate(0 2) scale(0.62)"><StewPlateArt /></g>;
  if (kind === "pond") return <g transform="scale(0.7)"><PondFishArt kind={0} /></g>;
  if (kind === "bedroom") return <g transform="scale(0.55)"><BedIcon /></g>;
  if (kind === "teeth") return <g transform="scale(0.7)"><ToothbrushArt /></g>;
  if (kind === "hair") return <g transform="scale(0.7)"><CombArt /></g>;
  if (kind === "sweep") return <g transform="scale(0.62)"><BroomArt /></g>;
  return <g transform="scale(0.7)"><Teapot color="#D9A441" dark="#9A6A1E" /></g>;
}

function StepIcon({ i, done }: { i: number; done: boolean }) {
  const o = done ? 1 : 0.55;
  if (i === 0) return <g opacity={o} transform="scale(0.62)"><PlantArt crop="tea" stage="ripe" g={1} t={0} wet={false} /></g>;
  if (i === 1) return <g opacity={o} transform="scale(0.8)"><LeafSprig dry={0} /></g>;
  if (i === 2) return <g opacity={o} transform="scale(0.8)"><LeafSprig dry={1} /></g>;
  if (i === 3) return <g opacity={o} transform="scale(0.62)"><JarArt fill={1} /></g>;
  if (i === 4) return <g opacity={o} transform="translate(0 2) scale(0.55)"><Teapot color="#FF7FAE" dark="#D94C82" /></g>;
  return <g opacity={o} transform="scale(0.62)"><DishArt kind="cup" stage={2} /></g>;
}

function PetsIcon() {
  return (
    <g transform="translate(0 16) scale(0.62)">
      <g transform="translate(-44 0) scale(0.9)"><PetArt kind="cat" t={0} eating={false} happy={true} face={1} /></g>
      <g transform="translate(46 4)"><PetArt kind="dog" t={0} eating={false} happy={true} face={-1} /></g>
    </g>
  );
}
function DishesIcon() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <g transform="translate(-6 14) scale(1.3)"><DishArt kind="plate" stage={1} /></g>
      <g transform="translate(22 -18) scale(1.1)"><DishArt kind="cup" stage={3} /></g>
      <circle cx={-30} cy={-26} r={9} fill="#FFFFFF" fillOpacity={0.85} stroke="#BFE0F5" />
      <circle cx={-12} cy={-40} r={6} fill="#FFFFFF" fillOpacity={0.85} stroke="#BFE0F5" />
    </g>
  );
}
function QuestIcon() {
  return (
    <g>
      <g transform="translate(-12 4) scale(0.8)"><LeafSprig dry={0} /></g>
      <g transform="translate(14 2) scale(0.7)"><JarArt fill={1} /></g>
    </g>
  );
}


// ======================= v1.3.0: Garden -> Kitchen =======================

type KCrop = "corn" | "tomato";
// stage: 0 in the basket, 1 washed, 2 in the pot
interface KVeg {
  crop: KCrop;
  stage: number;
}
interface Kitchen {
  vegs: KVeg[];
  starter: boolean;
  cookAt: number;
  cooked: boolean;
  plated: boolean;
  platedAt: number;
  fx: { kind: "splash" | "spark"; x: number; y: number; born: number }[];
  nudged: boolean;
}
interface KCarry {
  i: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  moved: boolean;
}

const COOK_TIME = 3.2;
const VEGGIE_DISH: Item = { kind: "treat", id: "veggiedish", say: "the veggie dish", color: "#F2A65A", dark: "#C9762E" };

function kitchenLayout(wide: boolean) {
  if (wide)
    return {
      basket: { x: 125, y: 318 },
      basketPos: [0, 1, 2, 3].map((i) => ({ x: 92 + (i % 2) * 66, y: 302 + Math.floor(i / 2) * 36 })),
      sink: { x: 270, y: 92, w: 240, h: 140 },
      washedPos: [0, 1, 2, 3].map((i) => ({ x: 312 + (i % 2) * 156, y: 140 + Math.floor(i / 2) * 56 })),
      stove: { x: 540, y: 168, w: 220, h: 150 },
      pot: { x: 650, y: 150 },
      plate: { x: 650, y: 318 },
    };
  return {
    basket: { x: 200, y: 462 },
    basketPos: [0, 1, 2, 3].map((i) => ({ x: 146 + i * 36, y: 440 })),
    sink: { x: 25, y: 92, w: 350, h: 140 },
    washedPos: [0, 1, 2, 3].map((i) => ({ x: 70 + i * 87, y: 166 })),
    stove: { x: 25, y: 282, w: 350, h: 104 },
    pot: { x: 200, y: 276 },
    plate: { x: 200, y: 572 },
  };
}

function PotArt({ food, cooked, t, cooking }: { food: number; cooked: boolean; t: number; cooking: boolean }) {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
      <path d="M -50 -22 L -64 -22 M 50 -22 L 64 -22" strokeWidth={6} />
      <path d="M -50 -30 L 50 -30 L 46 18 Q 0 34 -46 18 Z" fill={cooked ? "#F2A65A" : "#E8614F"} />
      <ellipse cy={-30} rx={52} ry={12} fill="#C9D3DE" />
      {food > 0 && <ellipse cy={-30} rx={44} ry={8} fill={cooked ? "#E8954A" : "#8FBF6A"} stroke="none" />}
      {food > 0 && cooking && !cooked && [0, 1, 2].map((k) => <circle key={k} cx={-24 + k * 24} cy={-31 + Math.sin(t * 8 + k * 2) * 2} r={4 + (Math.sin(t * 6 + k) + 1)} fill="#FFF3C4" stroke="none" />)}
      {food > 0 && cooked && (
        <g stroke="none">
          <circle cx={-18} cy={-31} r={6} fill="#FFD34D" />
          <circle cx={12} cy={-32} r={6} fill="#F4505E" />
          <circle cx={-2} cy={-29} r={5} fill="#FFD34D" />
        </g>
      )}
      {food > 0 && [0, 1, 2].map((k) => {
        const p = (t * 0.5 + k / 3) % 1;
        return <path key={"s" + k} d={"M " + (-26 + k * 26) + " -42 q 8 -10 0 -20 q -8 -10 0 -20"} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={(cooked ? 0.5 : 0.85) * (1 - p)} transform={"translate(0 " + (-p * 18) + ")"} />;
      })}
    </g>
  );
}

function StewPlateArt({ s }: { s?: number }) {
  return (
    <g transform={"scale(" + (s || 1) + ")"} stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <ellipse rx={52} ry={20} fill="#FFFFFF" />
      <ellipse rx={38} ry={13} fill="#F4F8FC" stroke="#D6E2EE" strokeWidth={2} />
      <ellipse cy={-1} rx={32} ry={10} fill="#E8954A" stroke="none" />
      <circle cx={-14} cy={-2} r={6} fill="#FFD34D" />
      <circle cx={10} cy={-4} r={6} fill="#F4505E" />
      <circle cx={0} cy={3} r={5} fill="#7BCB62" />
      <circle cx={20} cy={2} r={4} fill="#FFD34D" />
      <path d="M -8 -12 q 4 -6 0 -12 M 8 -12 q 4 -6 0 -12" fill="none" stroke="#E0B48A" strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
}

function StoveIcon() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
      <rect x={-40} y={-14} width={80} height={52} rx={8} fill="#FFFFFF" />
      <rect x={-40} y={-14} width={80} height={12} fill="#F2B48C" />
      <circle cx={-18} cy={16} r={7} fill="#5A4A6A" stroke="none" />
      <circle cx={18} cy={16} r={7} fill="#5A4A6A" stroke="none" />
      <path d="M -44 -22 L -34 -22 M 34 -22 L 44 -22" strokeWidth={5} />
      <path d="M -34 -22 L 34 -22 L 31 -44 L -31 -44 Z" fill="#E8614F" />
      <ellipse cy={-44} rx={33} ry={7} fill="#C9D3DE" />
      <g transform="translate(22 -52) scale(0.42)"><CropArt crop="corn" /></g>
      <g transform="translate(-12 -50) scale(0.42)"><CropArt crop="tomato" /></g>
    </g>
  );
}

function BasketToKitchenIcon() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <g transform="translate(-14 4) scale(0.62)">
        <BasketArt basket={{ tea: 0, corn: 1, tomato: 1 }} />
      </g>
      <path d="M 4 10 L 16 10 M 11 4 L 17 10 L 11 16" fill="none" stroke="#FF5C8D" strokeWidth={4} strokeLinecap="round" />
      <g transform="translate(24 -8) scale(0.42)">
        <PotArt food={0} cooked={false} t={0} cooking={false} />
      </g>
    </g>
  );
}


// ======================= v1.3.0: tea-party friends help in the garden =======================

type HelperAct = "idle" | "walk" | "dig" | "plant" | "water" | "cheer";
interface Helper {
  i: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  face: number;
  act: HelperAct;
  actAt: number;
  plot: number;
  crop: Crop;
  walkPhase: number;
  doneApplied: boolean;
}
interface Helpers {
  list: Helper[];
  auto: boolean;
  nextCrop: number;
  cheerUntil: number;
}

const HELPER_CROPS: Crop[] = ["corn", "tomato", "tea"];

function helperHome(wide: boolean): { x: number; y: number }[] {
  // Standing spots on the grass just below the plots.
  // v1.3.0: waiting spots down on the grass path, so the friends visibly walk up to the plots and back.
  return wide
    ? [0, 1, 2, 3].map((i) => ({ x: 250 + i * 120, y: 262 }))
    : [0, 1, 2, 3].map((i) => ({ x: 58 + i * 92, y: 394 }));
}

function makeHelpers(wide: boolean): Helpers {
  return {
    list: helperHome(wide).map((p, i) => ({ i, x: p.x, y: p.y, tx: p.x, ty: p.y, face: 1, act: "idle" as HelperAct, actAt: -9, plot: -1, crop: "corn" as Crop, walkPhase: 0, doneApplied: false })),
    auto: false,
    nextCrop: 0,
    cheerUntil: -9,
  };
}

// Full-body friend with two arms and two walking legs. Drawn with feet at y=0, about 120 tall.
function GardenFriend({ guest, look, t, act, actT, walk, face, tool }: { guest: Guest; look: Look; t: number; act: HelperAct; actT: number; walk: number; face: number; tool: string | null }) {
  const isDoll = guest.animal === "doll";
  const skin = isDoll ? SKINS[look.skin] : guest.fur;
  const dress = isDoll ? clothingColor(look) : guest.dress;
  const legCol = isDoll && look.dress < 0 ? PANTS_COLORS[look.pants < 0 ? 0 : look.pants] : skin;
  const arm = isDoll ? dollArmColors(look) : { upper: guest.fur, fore: guest.fur, hand: guest.fur };
  const moving = act === "walk";
  const swing = moving ? Math.sin(walk) : 0;
  const bob = moving ? -Math.abs(Math.sin(walk)) * 2.5 : act === "cheer" ? -Math.abs(Math.sin(t * 8)) * 5 : 0;
  const work = act === "dig" || act === "plant" || act === "water" ? (Math.sin(actT * 9) + 1) / 2 : 0;
  // Arm angles: 0 = hanging down. Positive swings forward.
  let a1 = 10 + swing * 26;
  let a2 = 10 - swing * 26;
  if (act === "dig") { a1 = 30 + work * 40; a2 = 20 + work * 40; }
  if (act === "plant") { a1 = 55 + work * 25; a2 = 35 + work * 30; }
  if (act === "water") { a1 = 60; a2 = 45 + work * 10; }
  if (act === "cheer") { a1 = 150 + Math.sin(t * 10) * 10; a2 = -150 - Math.sin(t * 10) * 10; }
  const bend = act === "dig" || act === "plant" || act === "water" ? 18 : 12;
  const legA = swing * 34;
  const liftL = moving ? Math.max(0, Math.sin(walk)) * 4 : 0;
  const liftR = moving ? Math.max(0, -Math.sin(walk)) * 4 : 0;
  const Arm = ({ side, ang, color }: { side: number; ang: number; color: { upper: string; fore: string; hand: string } }) => (
    <g data-garden-arm={side === 1 ? "right" : "left"} transform={"translate(" + side * 21 + " -73) rotate(" + side * ang + ")"} stroke={INK} strokeWidth={2.2} strokeLinecap="round">
      <path d="M 0 0 L 0 16" stroke={color.upper} strokeWidth={9} />
      <g transform={"translate(0 16) rotate(" + -side * bend + ")"}>
        <path d="M 0 0 L 0 15" stroke={color.fore} strokeWidth={8.5} />
        <g transform="translate(0 17)">
          <ToyHand skin={color.hand} side={side} />
        </g>
        {tool && side === 1 && (
          <g transform={"translate(4 17) rotate(" + -(side * ang) + " ) scale(0.72)"}>
            {tool === "shovel" ? <ShovelArt /> : tool === "can" ? <WateringCanArt /> : <SeedPacketArt crop={tool.slice(5) as Crop} />}
          </g>
        )}
      </g>
    </g>
  );
  return (
    <g transform={"translate(0 " + bob + ") scale(" + face + " 1)"} strokeLinejoin="round">
      {/* legs */}
      <g stroke={INK} strokeWidth={2.2} strokeLinecap="round">
        {[-1, 1].map((s) => (
          <g key={s} data-garden-leg={s === 1 ? "right" : "left"} transform={"translate(" + s * 7 + " -31) rotate(" + (s === -1 ? legA : -legA) + ")"}>
            <path d="M 0 0 L 0 23" stroke={legCol} strokeWidth={7.5} />
            <g transform={"translate(0 " + -(s === -1 ? liftL : liftR) + ")"}>
              <ellipse cx={3} cy={26} rx={8.5} ry={4.8} fill={isDoll ? "#E85C8A" : skin} />
            </g>
          </g>
        ))}
      </g>
      {/* back arm (left) */}
      <Arm side={-1} ang={a2} color={arm} />
      {/* body */}
      <g stroke={INK} strokeWidth={2.4} strokeLinejoin="round">
        {isDoll ? <OutfitBack look={look} /> : null}
        <path d="M -14 -78 Q -22 -50 -21 -44 L 21 -44 Q 22 -50 14 -78 Z" fill={dress} />
        {isDoll ? <g transform="translate(0 -78) scale(0.62)"><Outfit look={look} /></g> : null}
        {isDoll && look.purse >= 0 && look.purse !== 5 ? (
          <g transform="translate(-28 -42) scale(0.38)" pointerEvents="none">
            <PurseArt kind={look.purse} />
          </g>
        ) : null}
      </g>
      {/* neck joins the head to the dress */}
      <rect x={-6} y={-90} width={12} height={16} rx={5} fill={skin} stroke={INK} strokeWidth={2.2} />
      {/* head */}
      <g transform="translate(0 -98) scale(0.62)">
        <Face guest={isDoll ? { ...guest, fur: skin } : guest} happy={act !== "idle" || false} chewing={false} blink={(t + guest.voice) % 3.7 < 0.14} time={t} look={isDoll ? look : undefined} />
      </g>
      {/* front arm (right) */}
      <Arm side={1} ang={a1} color={arm} />
    </g>
  );
}

function HelperButtonIcon() {
  return (
    <g>
      <g transform="translate(-8 22) scale(0.42)">
        <GardenFriend guest={{ name: "Mochi", animal: "kitty", fur: "#FBD38A", inner: "#F9A8A8", dress: "#B79CF2", voice: 1.3 } as Guest} look={START_LOOK} t={0} act="dig" actT={0.1} walk={0} face={1} tool="shovel" />
      </g>
      <g transform="translate(18 8) scale(0.5)">
        <WateringCanArt />
      </g>
    </g>
  );
}

// ======================= v1.4.0: pond, fishing, and the little rowboat =======================

type PondPhase = "dock" | "wait" | "bite" | "caught" | "rowing" | "island";
interface Pond {
  phase: PondPhase;
  bobX: number;
  bobY: number;
  castAt: number;
  biteAt: number;
  catchKind: number;
  kept: number;
  boarded: boolean;
  boatP: number;
  rowFrom: number;
  rowTo: number;
  rowAt: number;
  friends: boolean;
  nudged: boolean;
  snack: boolean;
  fx: { x: number; y: number; born: number }[];
}

const CATCH_NAMES = ["a rosy fish", "a sunny fish", "a sky fish", "a lilac fish", "a mint fish", "a rubber duck", "a starfish"];
const FISH_FILL = ["#FF8FB8", "#FFC94D", "#7CCBF2", "#C7B0F5", "#7FD8A4"];

function makePond(): Pond {
  return { phase: "dock", bobX: 0, bobY: 0, castAt: -9, biteAt: -9, catchKind: 0, kept: 0, boarded: false, boatP: 0, rowFrom: 0, rowTo: 0, rowAt: -9, friends: false, nudged: false, snack: false, fx: [] };
}

function pondLayout(wide: boolean) {
  if (wide)
    return {
      waterY: 148,
      dock: { x: 18, y: 248, w: 250, h: 140 },
      rod: { x: 168, y: 292 },
      boat0: { x: 292, y: 332 },
      boat1: { x: 548, y: 268 },
      island: { x: 655, y: 198 },
      dollDock: { x: 78, y: 268 },
      dollIsland: { x: 668, y: 128 },
      cast: { x: 400, y: 250 },
    };
  return {
    waterY: 200,
    dock: { x: 0, y: 448, w: 200, h: 202 },
    rod: { x: 118, y: 500 },
    boat0: { x: 252, y: 548 },
    boat1: { x: 214, y: 292 },
    island: { x: 278, y: 176 },
    dollDock: { x: 78, y: 468 },
    dollIsland: { x: 292, y: 108 },
    cast: { x: 250, y: 370 },
  };
}

function pondRodTip(dollAt: { x: number; y: number }, scale: number) {
  // Matches DollArm: right arm raised -118deg, rod rotated 150deg, tip at local (6, -54).
  const rot = (-118 * Math.PI) / 180;
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  const hx = 23 - 44 * sin;
  const hy = 44 + 44 * cos;
  const rod = (150 * Math.PI) / 180;
  const px = 10;
  const py = -58;
  const ox = px * Math.cos(rod) - py * Math.sin(rod);
  const oy = px * Math.sin(rod) + py * Math.cos(rod);
  const tx = hx + ox * cos - oy * sin;
  const ty = hy + ox * sin + oy * cos;
  return { x: dollAt.x + tx * scale, y: dollAt.y + ty * scale };
}

function PondFishArt({ kind }: { kind: number }) {
  if (kind === 5) {
    return (
      <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
        <ellipse cx={2} cy={6} rx={22} ry={14} fill="#FFC94D" />
        <circle cx={-10} cy={-8} r={12} fill="#FFC94D" />
        <path d="M -20 -8 L -30 -4 L -20 0 Z" fill="#F2A65A" />
        <circle cx={-14} cy={-10} r={2.2} fill={INK} stroke="none" />
      </g>
    );
  }
  if (kind === 6) {
    return (
      <g stroke={INK} strokeWidth={2.4} strokeLinejoin="round" fill="#FF9EBB">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cy={-12} rx={7} ry={14} transform={"rotate(" + a + ")"} />
        ))}
        <circle r={6} fill="#FFE08A" />
      </g>
    );
  }
  const c = FISH_FILL[kind] || FISH_FILL[0];
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <path d="M -26 0 Q -6 -16 14 0 Q -6 16 -26 0 Z" fill={c} />
      <path d="M 12 0 L 28 -13 L 28 13 Z" fill={c} />
      <circle cx={-16} cy={-3} r={2.6} fill={INK} stroke="none" />
      <circle cx={-4} cy={-6} r={3} fill="#FFFFFF" stroke="none" opacity={0.7} />
    </g>
  );
}

function PondIcon() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <ellipse cy={10} rx={40} ry={18} fill="#7CCBF2" />
      <ellipse cx={-10} cy={8} rx={10} ry={5} fill="#5FB35A" stroke="none" />
      <path d="M -28 18 L 8 18 L 4 28 L -24 28 Z" fill="#C9925A" />
      <g transform="translate(16 -8) scale(0.7)">
        <PondFishArt kind={2} />
      </g>
    </g>
  );
}

function RowboatArt({ t, paddling, layer }: { t: number; paddling: boolean; layer?: "back" | "front" | "full" }) {
  const swing = paddling ? Math.sin(t * 8) * 18 : 8;
  const showBack = !layer || layer === "back" || layer === "full";
  const showFront = !layer || layer === "front" || layer === "full";
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      {showBack && <path d="M -36 -2 L 36 -2 L 30 -12 L -30 -12 Z" fill="#E2B07A" />}
      {showBack && <ellipse cy={-2} rx={34} ry={7} fill="#F3D2A4" />}
      {showFront && <path d="M -46 8 Q -40 30 0 34 Q 40 30 46 8 L 36 2 L -36 2 Z" fill="#C9925A" />}
      {showFront && paddling && layer !== "front" && layer !== "back" && (
        <g>
          <path d={"M -8 -4 L " + (-28 + swing) + " 24"} stroke="#8A5A32" strokeWidth={4} strokeLinecap="round" />
          <path d={"M 8 -4 L " + (28 - swing) + " 24"} stroke="#8A5A32" strokeWidth={4} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}

function ShirtIcon({ kind }: { kind: number }) {
  const c = SHIRT_COLORS[kind] || SHIRT_COLORS[0];
  return (
    <g stroke={INK} strokeWidth={2.4} strokeLinejoin="round">
      <path d="M -16 -8 L -26 -2 L -20 8 L -14 4 L -14 18 L 14 18 L 14 4 L 20 8 L 26 -2 L 16 -8 Q 0 0 -16 -8 Z" fill={c} />
      {kind === 0 && <path d={HEART} transform="translate(0 6) scale(0.45)" fill="#FFFFFF" stroke="none" />}
      {kind === 1 && <path d="M -10 -6 L 0 6 L 10 -6" fill="#7CCBF2" />}
    </g>
  );
}

function PantsIcon({ kind }: { kind: number }) {
  const c = PANTS_COLORS[kind] || PANTS_COLORS[0];
  return (
    <g stroke={INK} strokeWidth={2.4} strokeLinejoin="round">
      <path d="M -16 -16 L 16 -16 L 18 18 L 4 18 L 0 -2 L -4 18 L -18 18 Z" fill={c} />
      <path d="M -16 -16 Q 0 -10 16 -16" fill="none" stroke="#FFE27A" strokeWidth={3} />
    </g>
  );
}

function BedIcon() {
  return (
    <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
      <rect x={-36} y={-8} width={72} height={28} rx={6} fill="#F6C6DC" />
      <rect x={-36} y={-22} width={18} height={36} rx={4} fill="#E8A0C0" />
      <rect x={-28} y={-18} width={22} height={12} rx={4} fill="#FFFFFF" />
      <rect x={-4} y={-18} width={22} height={12} rx={4} fill="#FFFFFF" />
      <path d="M -18 4 Q 0 12 20 2" fill="none" stroke="#FF8FB8" strokeWidth={3} />
    </g>
  );
}

interface Bedroom {
  blanket: number;
  blanketAt: number;
  pillows: number;
  plushX: number;
  plushY: number;
  plushHome: boolean;
  doneAt: number;
  nudged: boolean;
  asleep: boolean;
}

function makeBedroom(): Bedroom {
  return { blanket: 0, blanketAt: -9, pillows: 0, plushX: 0, plushY: 0, plushHome: false, doneAt: -9, nudged: false, asleep: false };
}

function bedroomLayout(wide: boolean) {
  if (wide)
    return {
      bed: { x: 230, y: 148, w: 330, h: 162 },
      pillowA: { x: 280, y: 166 },
      pillowB: { x: 340, y: 166 },
      pillowMessA: { x: 400, y: 242 },
      pillowMessB: { x: 470, y: 224 },
      plushFloor: { x: 198, y: 348 },
      plushBed: { x: 310, y: 174 },
      reset: { x: 752, y: 356 },
      doll: { x: 640, y: 222 },
      sleep: { x: 400, y: 356 },
      vanity: { x: 132, y: 300 },
      window: { x: 548, y: 22, w: 128, h: 88 },
    };
  return {
    bed: { x: 28, y: 292, w: 300, h: 176 },
    pillowA: { x: 92, y: 316 },
    pillowB: { x: 168, y: 316 },
    pillowMessA: { x: 214, y: 400 },
    pillowMessB: { x: 268, y: 368 },
    plushFloor: { x: 64, y: 512 },
    plushBed: { x: 128, y: 328 },
    reset: { x: 340, y: 590 },
    doll: { x: 248, y: 502 },
    sleep: { x: 70, y: 590 },
    vanity: { x: 318, y: 214 },
    window: { x: 108, y: 72, w: 118, h: 86 },
  };
}

function ToothbrushArt() {
  return (
    <g stroke={INK} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round">
      <rect x={-6} y={-4} width={12} height={34} rx={5} fill="#7CCBF2" />
      <rect x={-10} y={-22} width={20} height={20} rx={6} fill="#FFFFFF" />
      <path d="M -6 -18 L -6 -8 M 0 -18 L 0 -8 M 6 -18 L 6 -8" stroke="#BFE0F5" strokeWidth={2} />
    </g>
  );
}

function CombArt() {
  return (
    <g stroke={INK} strokeWidth={2.4} strokeLinejoin="round">
      <rect x={-22} y={-8} width={44} height={12} rx={4} fill="#FF9EBB" />
      {[-16, -8, 0, 8, 16].map((x) => (
        <path key={x} d={"M " + x + " 4 L " + x + " 20"} stroke="#E85C8A" strokeWidth={2.4} strokeLinecap="round" />
      ))}
    </g>
  );
}

function BroomArt() {
  return (
    <g stroke={INK} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round">
      <path d="M 0 -28 L 0 8" stroke="#C9925A" strokeWidth={5} />
      <path d="M -16 8 L 16 8 L 20 28 L -20 28 Z" fill="#FFE08A" />
      <path d="M -12 12 L -14 26 M 0 12 L 0 26 M 12 12 L 14 26" stroke="#E0AC72" strokeWidth={2} />
    </g>
  );
}

interface SweepState {
  crumbs: { x: number; y: number; gone: boolean }[];
  papers: { x: number; y: number; gone: boolean }[];
  dustpan: number;
  trashOpenUntil: number;
  trashed: number;
  doneAt: number;
  nudged: boolean;
}

function makeSweep(wide: boolean): SweepState {
  const crumbs = (
    wide
      ? [
          { x: 118, y: 176 },
          { x: 246, y: 214 },
          { x: 372, y: 168 },
          { x: 508, y: 228 },
          { x: 168, y: 286 },
          { x: 318, y: 262 },
          { x: 454, y: 304 },
          { x: 590, y: 248 },
        ]
      : [
          { x: 58, y: 214 },
          { x: 142, y: 252 },
          { x: 228, y: 198 },
          { x: 318, y: 246 },
          { x: 86, y: 338 },
          { x: 176, y: 312 },
          { x: 262, y: 356 },
          { x: 338, y: 318 },
        ]
  ).map((c) => ({ ...c, gone: false }));
  const papers = [
    { x: wide ? 220 : 108, y: wide ? 250 : 372, gone: false },
    { x: wide ? 480 : 248, y: wide ? 230 : 408, gone: false },
  ];
  return { crumbs, papers, dustpan: 0, trashOpenUntil: -9, trashed: 0, doneAt: -9, nudged: false };
}

function DressIcon({ kind }: { kind: number }) {
  const c = DRESS_COLORS[kind] || DRESS_COLORS[0];
  return (
    <g stroke={INK} strokeWidth={2.4} strokeLinejoin="round">
      <path d="M -10 -16 Q 0 -10 10 -16 L 12 -2 L 24 18 Q 0 24 -24 18 L -12 -2 Z" fill={c} />
      <path d="M -6 -4 L 0 2 L 6 -4 L 0 6 Z" fill="#FFE27A" />
      {kind < 4 && <path d={SPARK} transform="translate(0 10) scale(0.35)" fill="#FFFFFF" stroke="none" />}
    </g>
  );
}

export default function App() {
  const theme = useGrokTheme();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [wide, setWide] = useState<boolean>(typeof window !== "undefined" && window.innerWidth >= 640);
  const [muted, setMuted] = useState<boolean>(false);
  const [screen, setScreenState] = useState<Screen>("home");
  const setScreen = (v: Screen) => {
    screenRef.current = v;
    setScreenState(v);
  };
  const [part, setPart] = useState<Part>("dress");
  const [look, setLook] = useState<Look>(START_LOOK);
  const [crownMenu, setCrownMenu] = useState<boolean>(false);
  const [daisyWeave, setDaisyWeave] = useState<boolean>(false);
  const [daisyPicked, setDaisyPicked] = useState<boolean[]>([false, false, false, false, false, false]);
  const twirlAt = useRef<number>(-9);
  const carry = useRef<Carry | null>(null);
  const bath = useRef<BathState | null>(null);
  const toys = useRef<ToyWorld | null>(null);
  const puzzle = useRef<PuzzleWorld | null>(null);
  const puzzleNext = useRef<number>(0);
  const garden = useRef<Garden>(makeGarden());

  // ---------- v1.2.0 state ----------
  const quest = useRef<Quest>(makeQuest());
  const pets = useRef<Pets>(makePets(wide));
  const dishes = useRef<Dishes>(makeDishes());
  const nudgeRef = useRef<{ kind: NudgeKind; at: number } | null>(null);
  const nudgeTimer = useRef<number>(0);
  const gardenWorked = useRef<boolean>(false);
  const bathTool = useRef<string>("sponge");
  const bathFx = useRef<Bubble[]>([]);
  const bathNudged = useRef<boolean>(false);

  // ---------- v1.3.0 state ----------
  const kitchen = useRef<Kitchen | null>(null);
  const kcarry = useRef<KCarry | null>(null);
  const dishBrought = useRef<boolean>(false);
  const pond = useRef<Pond>(makePond());
  const bedroom = useRef<Bedroom>(makeBedroom());
  const bedCarry = useRef<{ kind: string; x: number; y: number; startX: number; startY: number; moved: boolean } | null>(null);
  const hairNeat = useRef<boolean>(false);
  const hairProg = useRef<number>(0);
  const teethClean = useRef<number>(0);
  const teethNudged = useRef<boolean>(false);
  const hairNudged = useRef<boolean>(false);
  const sweep = useRef<SweepState>(makeSweep(wide));
  const habitCarry = useRef<{ x: number; y: number } | null>(null);
  const makeup = useRef<Makeup>({ blush: false, shadow: -1, gloss: -1, sticker: -1 });
  const craft = useRef<{ mode: "card" | "crown"; color: string; bits: { kind: string; x: number; y: number; color: string }[]; pick: string | null }>({ mode: "card", color: "#FF8FB8", bits: [], pick: null });
  const pondCarry = useRef<{ kind: string; x: number; y: number; startX: number; startY: number; moved: boolean } | null>(null);

  // v1.3.0: a nudge belongs to the room it was scheduled in. Changing rooms cancels it.
  const nudgeRoom = useRef<Screen | null>(null);
  const clearNudge = () => {
    window.clearTimeout(nudgeTimer.current);
    nudgeTimer.current = 0;
    nudgeRef.current = null;
    nudgeRoom.current = null;
    try {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  };

  const nudge = (kind: NudgeKind, delay: number) => {
    window.clearTimeout(nudgeTimer.current);
    const room = screenRef.current;
    nudgeRoom.current = room;
    nudgeTimer.current = window.setTimeout(() => {
      if (screenRef.current !== room) return;
      if (mutedRef.current) {
        nudgeRef.current = { kind, at: time.current };
        return;
      }
      nudgeRef.current = { kind, at: time.current };
      try {
        if (!("speechSynthesis" in window)) return;
        const u = new SpeechSynthesisUtterance(NUDGES[kind]);
        u.lang = "en-US";
        u.pitch = 1.4;
        u.rate = 0.92;
        window.speechSynthesis.speak(u);
      } catch {
        // No speech on this device: the picture cue still shows.
      }
    }, delay * 1000);
  };

  const cheer = (delay: number) => {
    [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, delay + i * 0.14, 0.34, 0.2));
  };
  const screenRef = useRef<Screen>("home");
  const wideNow = useRef<boolean>(typeof window !== "undefined" && window.innerWidth >= 640);
  const [, setTick] = useState<number>(0);

  const guests = useRef<Guest[]>(makeGuests());
  const drag = useRef<Drag | null>(null);
  const time = useRef<number>(0);
  const stars = useRef<number>(0);
  const partyUntil = useRef<number>(0);
  const mutedRef = useRef<boolean>(false);
  const sound = useRef<Sound | null>(null);
  mutedRef.current = muted;

  const W = wide ? 800 : 400;
  const H = wide ? 400 : 650;

  const cellAt = (i: number): { x: number; y: number } =>
    wide ? { x: i * 200, y: 14 } : { x: (i % 2) * 200, y: 14 + Math.floor(i / 2) * 206 };

  const homeOf = (i: number): { x: number; y: number } => {
    if (wide) return i < 3 ? { x: 80 + i * 125, y: 330 } : { x: 455 + (i - 3) * 95, y: 330 };
    return i < 3 ? { x: 75 + i * 125, y: 510 } : { x: 55 + (i - 3) * 97, y: 598 };
  };

  const startSound = () => {
    if (sound.current) {
      if (sound.current.ctx.state === "suspended") void sound.current.ctx.resume();
      return;
    }
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 750;
    filter.Q.value = 3;
    const wobble = ctx.createOscillator();
    wobble.frequency.value = 9;
    const depth = ctx.createGain();
    depth.gain.value = 280;
    wobble.connect(depth);
    depth.connect(filter.frequency);
    const pour = ctx.createGain();
    pour.gain.value = 0;
    src.connect(filter);
    filter.connect(pour);
    pour.connect(ctx.destination);
    src.start();
    wobble.start();
    sound.current = { ctx, pour, noise };
    if (ctx.state === "suspended") void ctx.resume();
  };

  const note = (freq: number, delay: number, length: number, volume: number, slideTo?: number) => {
    const s = sound.current;
    if (!s || mutedRef.current) return;
    const at = s.ctx.currentTime + delay;
    const osc = s.ctx.createOscillator();
    const g = s.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, at);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + length);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(volume, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(g);
    g.connect(s.ctx.destination);
    osc.start(at);
    osc.stop(at + length + 0.02);
  };

  const crunch = () => {
    const s = sound.current;
    if (!s || mutedRef.current) return;
    for (let i = 0; i < 4; i++) {
      const at = s.ctx.currentTime + 0.25 + i * 0.34;
      const src = s.ctx.createBufferSource();
      src.buffer = s.noise;
      const g = s.ctx.createGain();
      g.gain.setValueAtTime(0.08, at);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.1);
      src.connect(g);
      g.connect(s.ctx.destination);
      src.start(at, i * 0.2);
      src.stop(at + 0.12);
    }
  };

  const say = (words: string, voice: number) => {
    if (mutedRef.current || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(words);
      u.lang = "en-US";
      u.pitch = voice;
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    } catch {
      return;
    }
  };

  const thank = (g: Guest, item: Item) => {
    g.happyUntil = time.current + 2.6;
    if (!g.wish || g.wish.id !== item.id) {
      note(660, 0, 0.18, 0.18, 880);
      say("Yummy!", g.voice);
      return;
    }
    g.wish = null;
    g.nextWishAt = time.current + 4;
    if (partyUntil.current === 0) stars.current += 1;
    [523, 659, 784].forEach((f, i) => note(f, i * 0.09, 0.3, 0.2));
    if (stars.current >= PARTY_STARS && partyUntil.current === 0) {
      partyUntil.current = time.current + 7;
      [523, 523, 659, 784, 784, 659, 784, 1047].forEach((f, i) => note(f, 0.4 + i * 0.2, 0.32, 0.22));
      say("Hooray! It's Sunni's tea party!", 1.4);
    } else {
      say("Thank you!", g.voice);
    }
  };

  const giveTreat = (index: number, item: Item) => {
    const g = guests.current[index];
    g.treat = item.id;
    g.treatLeft = 1;
    crunch();
    thank(g, item);
  };

  useEffect(() => {
    const onResize = () => {
      drag.current = null;
      carry.current = null;
      const w = window.innerWidth >= 640;
      if (w !== wideNow.current) {
        wideNow.current = w;
        bath.current = null;
        toys.current = null;
        gcarry.current = null;
        puzzle.current = null;
        const h = petsHome(w);
        pets.current.pets.forEach((pet) => {
          pet.x = pet.kind === "cat" ? h.cat : h.dog;
          pet.tx = pet.x;
          pet.eating = null;
        });
      }
      setWide(w);
    };
    window.addEventListener("resize", onResize);
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      time.current += dt;
      const t = time.current;
      let pouring = false;

      const d = drag.current;
      if (d && d.item.kind === "tea" && d.over !== null) {
        const g = guests.current[d.over];
        if (g.fill < 1 && !g.drinking) {
          pouring = true;
          g.tea = d.item.id;
          g.fill = Math.min(1, g.fill + dt / 1.3);
          if (g.fill >= 1) {
            g.drinking = true;
            thank(g, d.item);
            startSip(g, 1.0);
            if (d.item.id === "homegrown" && quest.current.step === 5) {
              quest.current.step = 6;
              quest.current.serveCelebAt = t;
              cheer(0.4);
              nudge("quest", 3.2);
            }
            if (d.auto) drag.current = null;
          }
        } else if (d.auto) {
          drag.current = null;
        }
      }

      const gd = garden.current;
      for (const p of gd.plots) {
        if (p.stage === "growing" && t - p.wateredAt >= GROW_RIPE) {
          p.stage = "ripe";
          p.ripeAt = t;
          sparkleSound();
          say("It's ready to pick!", 1.5);
        }
      }
      gd.fx = gd.fx.filter((f) => t - f.born < 1.4);

      // v1.2.0 tea quest timers
      const Q = quest.current;
      if (Q.step === 0 && gd.plots.some((p) => p.crop === "tea" && (p.stage === "growing" || p.stage === "ripe"))) Q.step = 1;
      if (Q.step === 2 && Q.dryingAt > -1 && t - Q.dryingAt >= DRY_TIME && screenRef.current === "quest") {
        sparkleSound();
        say("The tea is cured! Tap the leaves to put them in the jar.", 1.5);
        Q.dryingAt = -1;
      }
      if (Q.step === 4 && Q.brewAt > -1 && t - Q.brewAt >= BREW_TIME) {
        Q.step = 5;
        Q.brewAt = -9;
        Q.celebAt = t;
        cheer(0);
        say("Homegrown tea is ready! Take it to the tea party!", 1.5);
      }

      // v1.2.0 pets
      const P = pets.current;
      const PL = petsLayout(wideNow.current);
      const home = petsHome(wideNow.current);
      for (const pet of P.pets) {
        if (pet.eating) {
          if (t > pet.eatUntil) {
            pet.eating = null;
            pet.happyUntil = t + 2.4;
            pet.tx = pet.kind === "cat" ? home.cat : home.dog;
            pet.meals += 1;
            [784, 988, 1175].forEach((f, i) => note(f, i * 0.1, 0.25, 0.16));
            for (let k = 0; k < 3; k++) P.hearts.push({ x: pet.x + (k - 1) * 22, y: PL.petY - 90, born: t + k * 0.2 });
            if (screenRef.current === "pets") say(pet.kind === "cat" ? "Purr! Thank you!" : "Woof! Thank you!", 1.5);
            if (!P.doneNudged && P.pets.every((q) => q.meals > 0)) {
              P.doneNudged = true;
              nudge("pets", 2.4);
            }
          }
          continue;
        }
        const dx = pet.tx - pet.x;
        if (Math.abs(dx) > 2) pet.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 150);
        else if (screenRef.current === "pets") {
          const called = Math.abs(pet.tx - (pet.kind === "cat" ? home.cat : home.dog)) > 6;
          const nearWater = Math.abs(pet.x - PL.waterBowl.x) < Math.abs(pet.x - PL.foodBowl.x);
          const atFood = called && !nearWater && P.food > 0.05;
          const atWater = called && nearWater && P.water > 0.05;
          if (atFood || atWater) {
            pet.eating = atFood ? "food" : "water";
            pet.eatUntil = t + 2.6;
          }
        }
      }
      P.hearts = P.hearts.filter((h) => t - h.born < 2);

      for (const g of guests.current) {
        if (g.sipAt > -1) {
          const e = t - g.sipAt;
          if (e >= 1.3 && e < 2.2) g.fill = g.sipFill * (1 - (e - 1.3) / 0.9);
          if (e >= 2.2) {
            g.fill = 0;
            g.tea = null;
            g.drinking = false;
          }
          if (e >= SIP_LEN) {
            g.sipAt = -9;
            g.happyUntil = t + 2.2;
            note(880, 0, 0.16, 0.16, 1175);
            note(1175, 0.14, 0.22, 0.16);
            if (screenRef.current === "tea") say(["Mmm, yummy tea!", "Sip, sip! Yummy!", "Ahh, good tea!"][Math.floor(Math.random() * 3)], g.voice);
          }
          continue;
        }
        if (g.drinking && t > g.happyUntil - 1.6) {
          g.fill = Math.max(0, g.fill - dt / 2.4);
          if (g.fill === 0) {
            g.drinking = false;
            g.tea = null;
          }
        }
        if (g.treat) {
          g.treatLeft -= dt / 2.2;
          if (g.treatLeft <= 0) g.treat = null;
        }
        if (!g.wish && t > g.nextWishAt) g.wish = ITEMS[Math.floor(Math.random() * ITEMS.length)];
      }

      if (partyUntil.current > 0 && t > partyUntil.current) {
        partyUntil.current = 0;
        stars.current = 0;
      }

      const s = sound.current;
      if (s) s.pour.gain.setTargetAtTime(pouring && !mutedRef.current ? 0.35 : 0, s.ctx.currentTime, 0.04);
      if (screenRef.current === "kitchen") kitchenCheck();
      updatePond();
      updateBedroom();
      updateHelpers(dt);
      setTick((n) => (n + 1) % 100000);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      if (sound.current) void sound.current.ctx.close();
      sound.current = null;
    };
  }, []);

  const toScene = (clientX: number, clientY: number): { x: number; y: number } => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r) return { x: 0, y: 0 };
    return { x: ((clientX - r.left) / r.width) * W, y: ((clientY - r.top) / r.height) * H };
  };

  const guestUnder = (x: number, y: number): number | null => {
    for (let i = 0; i < 4; i++) {
      const c = cellAt(i);
      if (x >= c.x && x < c.x + 200 && y >= c.y - 14 && y < c.y + 200) return i;
    }
    return null;
  };

  const pickUp = (e: PointerEvent<SVGGElement>, item: Item) => {
    e.preventDefault();
    startSound();
    if (drag.current) return;
    const p = toScene(e.clientX, e.clientY);
    drag.current = { item, x: p.x, y: p.y, startX: p.x, startY: p.y, moved: false, auto: false, over: null };
    note(500, 0, 0.1, 0.15, 750);
  };

  const move = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || d.auto) return;
    const p = toScene(e.clientX, e.clientY);
    d.x = p.x;
    d.y = p.y;
    if (Math.hypot(p.x - d.startX, p.y - d.startY) > 12) d.moved = true;
    d.over = d.moved ? guestUnder(p.x, p.y) : null;
  };

  const letGo = () => {
    const d = drag.current;
    if (!d || d.auto) return;
    drag.current = null;
    if (d.moved) {
      if (d.item.kind === "treat" && d.over !== null) giveTreat(d.over, d.item);
      return;
    }
    const open = (g: Guest) => (d.item.kind === "tea" ? !g.drinking : g.treat === null);
    const wanting = guests.current.findIndex((g) => g.wish !== null && g.wish.id === d.item.id && open(g));
    const target = wanting >= 0 ? wanting : guests.current.findIndex(open);
    if (target < 0) return;
    if (d.item.kind === "treat") giveTreat(target, d.item);
    else drag.current = { ...d, auto: true, over: target };
  };

  const tickle = (g: Guest) => {
    startSound();
    if (g.sipAt > -1 && time.current >= g.sipAt) return;
    if (g.fill > 0.05) {
      // Tap a friend with tea in the cup: they pick it up and sip.
      startSip(g, 0);
      note(620, 0, 0.12, 0.14, 820);
      return;
    }
    g.happyUntil = time.current + 1.4;
    for (let i = 0; i < 4; i++) note(480 * g.voice + i * 25, i * 0.1, 0.09, 0.14, 640 * g.voice);
    if (g.wish) say(`May I have ${g.wish.say}, please?`, g.voice);
  };

  const t = time.current;
  const party = partyUntil.current > t;
  const d = drag.current;
  const shelfY = wide ? 250 : 438;
  const starX = W / 2 - ((PARTY_STARS - 1) * 30) / 2;
  const cup = "M 32 146 L 78 146 Q 78 174 62 175 L 48 175 Q 32 174 32 146 Z";


  const doll: Guest = { ...guests.current[0], fur: SKINS[look.skin], dress: outfitColor(look) };

  const wear = (p: Part, k: number) => {
    startSound();
    const next = { ...look };
    let takeOff = false;
    if (p === "head" || p === "glasses") {
      takeOff = look[p] === k;
      next[p] = takeOff ? -1 : k;
    } else if (p === "purse") {
      takeOff = k === 5 || look.purse === k;
      next.purse = takeOff ? -1 : k;
    } else if (p === "dress") {
      next.dress = k;
      next.shirt = -1;
      next.pants = -1;
    } else if (p === "shirt") {
      next.shirt = k;
      if (next.dress >= 0) {
        next.dress = -1;
        if (next.pants < 0) next.pants = 0;
      }
    } else if (p === "pants") {
      next.pants = k;
      if (next.dress >= 0) {
        next.dress = -1;
        if (next.shirt < 0) next.shirt = 0;
      }
    } else {
      next[p] = k;
    }
    setLook(next);
    if (p === "head" && next.head !== 1 && next.head !== 4) setCrownMenu(false);
    twirlAt.current = time.current;
    note(takeOff ? 600 : 620 + k * 70, 0, 0.16, 0.18, takeOff ? 420 : 940 + k * 70);
  };

  const decorateCrown = (patch: Partial<Look>) => {
    startSound();
    setLook({ ...look, ...patch, head: 1 });
    twirlAt.current = time.current;
    note(700, 0, 0.14, 0.16, 980);
  };

  const pickRole = (r: number) => {
    startSound();
    const clothes = ROLE_CLOTHES[r];
    setLook({ ...look, role: r, shirt: clothes.shirt, pants: clothes.pants, dress: clothes.dress });
    setPart(clothes.dress >= 0 ? "dress" : "shirt");
    twirlAt.current = time.current;
    say(ROLE_NAMES[r] + "!", 1.5);
    [659, 784, 988].forEach((f, i) => note(f, i * 0.08, 0.22, 0.18));
  };

  const startSip = (g: Guest, delay: number) => {
    if (g.fill <= 0.05) return;
    if (g.sipAt > -1 && time.current >= g.sipAt) return;
    g.sipAt = time.current + delay;
    g.sipFill = g.fill;
  };

  // ---------- garden ----------
  const gcarry = useRef<Carry | null>(null);

  const plotHint = (gd: Garden, p: Plot) => {
    gd.hintAt = time.current;
    note(420, 0, 0.12, 0.12, 360);
    if (p.stage === "grass") say("Dig with the shovel!", 1.5);
    else if (p.stage === "dug") say("Plant some seeds!", 1.5);
    else if (p.stage === "seed") say("Water it with the watering can!", 1.5);
    else if (p.stage === "growing") {
      if (time.current > p.wetUntil) say("It needs a drink of water!", 1.5);
      else say("It's growing!", 1.5);
    }
  };

  const puff = (gd: Garden, x: number, y: number, kind: "drop" | "dirt" | "spark", n: number) => {
    for (let i = 0; i < n; i++) gd.fx.push({ kind, x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 20, born: time.current + Math.random() * 0.2 });
  };

  const applyTool = (tool: string, i: number) => {
    gardenWorked.current = true;
    const gd = garden.current;
    const p = gd.plots[i];
    const pos = plotPos(wide)[i];
    if (tool === "shovel") {
      if (p.stage === "grass") {
        p.stage = "dug";
        p.dugAt = time.current;
        puff(gd, pos.x, pos.y - 6, "dirt", 7);
        note(180, 0, 0.14, 0.2, 120);
        note(200, 0.18, 0.14, 0.18, 130);
        say("Dig, dig, dig!", 1.5);
      } else plotHint(gd, p);
      return;
    }
    if (tool.startsWith("seed_")) {
      const crop = tool === "seed_flower" ? FLOWERS[gd.nextFlower % FLOWERS.length] : (tool.slice(5) as Crop);
      if (tool === "seed_flower" && p.stage === "dug") gd.nextFlower += 1;
      if (p.stage === "dug") {
        p.stage = "seed";
        p.crop = crop;
        p.plantedAt = time.current;
        puff(gd, pos.x, pos.y - 6, "dirt", 4);
        note(700, 0, 0.1, 0.14, 900);
        say("Plant the " + (crop === "tea" ? "tea" : crop) + "!", 1.5);
      } else plotHint(gd, p);
      return;
    }
    if (tool === "can") {
      if (p.stage === "seed") {
        p.stage = "growing";
        p.wateredAt = time.current;
        p.wetUntil = time.current + 2.5;
        puff(gd, pos.x, pos.y - 30, "drop", 8);
        say("Water the " + (p.crop === "tea" ? "tea" : p.crop) + "!", 1.5);
      } else if (p.stage === "growing") {
        p.wetUntil = time.current + 2.5;
        puff(gd, pos.x, pos.y - 30, "drop", 8);
        say("Glug, glug!", 1.5);
      } else plotHint(gd, p);
      return;
    }
    if (tool === "basket" || tool === "pick") {
      if (p.stage === "ripe" && p.crop) {
        const crop = p.crop;
        gd.basket[crop] += 1;
        if (FLOWERS.indexOf(crop) >= 0) gd.bouquet += 1;
        p.stage = "dug";
        p.crop = null;
        p.dugAt = time.current;
        gd.flyCrop = crop;
        gd.flyFrom = { x: pos.x, y: pos.y - 40 };
        gd.flyAt = time.current;
        sparkleSound();
        if (FLOWERS.indexOf(crop) >= 0) say("A pretty " + CROP_SAY[crop] + " for the bouquet!", 1.5);
        else if (crop === "tea" && quest.current.step <= 1) {
          quest.current.step = 1;
          say("Yay! Tea leaves! Take them to the tea quest to dry!", 1.5);
        } else say("Yay! " + CROP_SAY[crop].charAt(0).toUpperCase() + CROP_SAY[crop].slice(1) + " for the tea party!", 1.5);
      } else plotHint(gd, p);
    }
  };

  const plotAt = (x: number, y: number): number => {
    const pos = plotPos(wide);
    const rx = wide ? 92 : 60;
    for (let i = 0; i < 3; i++) if (Math.abs(x - pos[i].x) < rx && y > pos[i].y - (wide ? 120 : 110) && y < pos[i].y + 50) return i;
    return -1;
  };

  const gardenDown = (e: PointerEvent<SVGSVGElement>) => {
    startSound();
    const q = scenePoint(e);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    for (const h of helpers.current.list) {
      if (Math.hypot(q.x - h.x, q.y - (h.y - 55)) < 46) {
        startHelpers();
        return;
      }
    }
    const tools = gardenToolPos(wide);
    for (const id of Object.keys(tools)) {
      const tp = tools[id];
      const rr = id === "basket" ? 48 : 44;
      if (Math.hypot(q.x - tp.x, q.y - tp.y) < rr) {
        gcarry.current = { kind: id, id: 0, x: q.x, y: q.y, startX: q.x, startY: q.y, moved: false, ox: 0, oy: 0 };
        note(520, 0, 0.1, 0.15, 760);
        return;
      }
    }
    const i = plotAt(q.x, q.y);
    if (i >= 0) {
      const p = garden.current.plots[i];
      if (p.stage === "ripe") applyTool("pick", i);
      else plotHint(garden.current, p);
    }
  };

  const gardenMove = (e: PointerEvent<SVGSVGElement>) => {
    const c = gcarry.current;
    if (!c) return;
    const q = scenePoint(e);
    c.x = q.x;
    c.y = q.y;
    if (Math.hypot(q.x - c.startX, q.y - c.startY) > 10) c.moved = true;
  };

  const gardenUp = () => {
    const c = gcarry.current;
    if (!c) return;
    gcarry.current = null;
    const gd = garden.current;
    if (c.moved) {
      const i = plotAt(c.x, c.y);
      if (i >= 0) applyTool(c.kind, i);
      return;
    }
    // A tap on a tool: use it on the plot that needs it next.
    const plots = gd.plots;
    const find = (f: (p: Plot) => boolean) => plots.findIndex(f);
    let i = -1;
    if (c.kind === "shovel") i = find((p) => p.stage === "grass");
    else if (c.kind.startsWith("seed_")) i = find((p) => p.stage === "dug");
    else if (c.kind === "can") {
      i = find((p) => p.stage === "seed");
      if (i < 0) i = find((p) => p.stage === "growing");
    } else if (c.kind === "basket") i = find((p) => p.stage === "ripe");
    if (i >= 0) {
      applyTool(c.kind, i);
      return;
    }
    if (c.kind === "basket") {
      const total = CROPS.reduce((a, k) => a + gd.basket[k], 0);
      if (total > 0) {
        say("Let's take the basket to the tea party!", 1.5);
        go("tea");
      } else say("Pick ripe plants into the basket!", 1.5);
      return;
    }
    note(420, 0, 0.12, 0.12, 360);
    if (c.kind === "shovel") say("Dig with the shovel!", 1.5);
    else if (c.kind.startsWith("seed_")) say(find((p) => p.stage === "grass") >= 0 ? "Dig with the shovel first!" : "Plant some seeds!", 1.5);
    else if (c.kind === "can") say("Plant some seeds first!", 1.5);
  };


  // ---------- v1.2.0: pets, dishes, bathroom cleaning, tea quest ----------
  const qcarry = useRef<Carry | null>(null);

  const questDrying = () => quest.current.step === 2 && quest.current.dryingAt > -1 && time.current - quest.current.dryingAt < DRY_TIME;
  const questBrewing = () => quest.current.step === 4 && quest.current.brewAt > -1 && time.current - quest.current.brewAt < BREW_TIME;

  const advanceQuest = (to: number) => {
    const q = quest.current;
    if (q.step >= to) return;
    q.step = to;
    sparkleSound();
  };

  const questLayout = () =>
    wide
      ? {
          trackerY: 74,
          rack: { x: 175, y: 190 },
          jar: { x: 400, y: 215 },
          pot: { x: 650, y: 215 },
          pile: { x: 400, y: 330 },
          groundY: 270,
        }
      : {
          trackerY: 108,
          rack: { x: 200, y: 215 },
          jar: { x: 105, y: 395 },
          pot: { x: 295, y: 395 },
          pile: { x: 200, y: 525 },
          groundY: 470,
        };

  const questDrop = (what: string, x: number, y: number, tap: boolean) => {
    const q = quest.current;
    const L = questLayout();
    const near = (p: { x: number; y: number }, r: number) => tap || Math.hypot(x - p.x, y - p.y) < r;
    const hint = (msg: string) => {
      note(420, 0, 0.12, 0.12, 360);
      say(msg, 1.5);
    };
    if (what === "pile") {
      if (q.step < 1) return hint("Grow tea in the garden and pick the leaves!");
      if (q.step === 1) {
        q.step = 2;
        q.dryingAt = time.current;
        note(700, 0, 0.1, 0.14, 900);
        say("Hang the leaves to dry!", 1.5);
        return;
      }
      if (q.step === 2) {
        if (questDrying()) return hint("The leaves are drying in the sun!");
        q.step = 3;
        sparkleSound();
        say("The tea is cured! Put it in the jar.", 1.5);
        return;
      }
      if (q.step === 3) {
        q.step = 4;
        sparkleSound();
        say("Into the jar! Now brew it in the teapot.", 1.5);
        return;
      }
      if (q.step === 4) {
        if (q.brewAt < 0) {
          q.brewAt = time.current;
          note(500, 0, 0.3, 0.12, 800);
          say("Brewing the homegrown tea!", 1.5);
        }
        return;
      }
      return;
    }
    if (what === "rack") {
      if (q.step === 1 && near(L.rack, 130)) {
        q.step = 2;
        q.dryingAt = time.current;
        note(700, 0, 0.1, 0.14, 900);
        say("Hang the leaves to dry!", 1.5);
      } else if (q.step === 2 && !questDrying() && q.dryingAt > -1) {
        q.step = 3;
        sparkleSound();
        say("The tea is cured! Put it in the jar.", 1.5);
      }
      return;
    }
    if (what === "jar") {
      if (q.step === 2 && !questDrying() && near(L.jar, 110)) {
        q.step = 3;
        sparkleSound();
        say("Into the jar! Now brew it in the teapot.", 1.5);
      } else if (q.step === 3 && near(L.pot, 110)) {
        q.step = 4;
        q.brewAt = time.current;
        note(500, 0, 0.3, 0.12, 800);
        say("Brewing the homegrown tea!", 1.5);
      }
      return;
    }
    if (what === "pot") {
      if (q.step === 3 && near(L.pot, 120)) {
        q.step = 4;
        q.brewAt = time.current;
        note(500, 0, 0.3, 0.12, 800);
        say("Brewing the homegrown tea!", 1.5);
      }
    }
  };

  const questDown = (e: PointerEvent<SVGSVGElement>) => {
    startSound();
    const p = scenePoint(e);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const q = quest.current;
    const L = questLayout();
    const canPile = q.step >= 1 && q.step <= 4 && !(q.step === 4 && q.brewAt > -1) && !questDrying();
    if (canPile && Math.hypot(p.x - L.pile.x, p.y - L.pile.y) < 70) {
      qcarry.current = { kind: "pile", id: 0, x: p.x, y: p.y, startX: p.x, startY: p.y, moved: false, ox: 0, oy: 0 };
      note(520, 0, 0.1, 0.15, 760);
      return;
    }
    if (q.step === 3 && Math.hypot(p.x - L.jar.x, p.y - L.jar.y) < 60) {
      qcarry.current = { kind: "jar", id: 0, x: p.x, y: p.y, startX: p.x, startY: p.y, moved: false, ox: 0, oy: 0 };
      note(520, 0, 0.1, 0.15, 760);
      return;
    }
    if (Math.hypot(p.x - L.rack.x, p.y - L.rack.y) < 110 && p.y < L.rack.y + 90) {
      questDrop("rack", p.x, p.y, true);
      return;
    }
    if (Math.hypot(p.x - L.jar.x, p.y - L.jar.y) < 60) {
      questDrop("jar", p.x, p.y, true);
      return;
    }
    if (Math.hypot(p.x - L.pot.x, p.y - L.pot.y) < 64) {
      questDrop("pot", p.x, p.y, true);
    }
  };
  const questMove = (e: PointerEvent<SVGSVGElement>) => {
    const c = qcarry.current;
    if (!c) return;
    const p = scenePoint(e);
    c.x = p.x;
    c.y = p.y;
    if (Math.hypot(p.x - c.startX, p.y - c.startY) > 10) c.moved = true;
  };
  const questUp = () => {
    const c = qcarry.current;
    qcarry.current = null;
    if (!c) return;
    if (!c.moved) {
      questDrop(c.kind, c.x, c.y, true);
      return;
    }
    const L = questLayout();
    if (c.kind === "pile") {
      if (Math.hypot(c.x - L.rack.x, c.y - L.rack.y) < 140) questDrop("rack", c.x, c.y, false);
      else if (Math.hypot(c.x - L.jar.x, c.y - L.jar.y) < 100) questDrop("jar", c.x, c.y, false);
      else if (Math.hypot(c.x - L.pot.x, c.y - L.pot.y) < 100) questDrop("pot", c.x, c.y, false);
    } else if (c.kind === "jar") {
      questDrop("jar", c.x, c.y, false);
    }
  };

  // ----- pets -----
  const petsCall = () => {
    const P = pets.current;
    const L = petsLayout(wide);
    const hungry = P.pets.filter((p) => p.eating === null);
    if (P.food > 0.05) {
      const c = hungry.find((p) => p.kind === "cat");
      if (c) c.tx = L.foodBowl.x - (wide ? 70 : 58);
    }
    if (P.water > 0.05) {
      const d = hungry.find((p) => p.kind === "dog");
      if (d) d.tx = L.waterBowl.x + (wide ? 70 : 58);
    }
    // If one bowl has something and the other is empty, both pets share it.
    if (P.food > 0.05 && P.water <= 0.05) {
      const d = hungry.find((p) => p.kind === "dog");
      if (d) d.tx = L.foodBowl.x + (wide ? 70 : 58);
    }
    if (P.water > 0.05 && P.food <= 0.05) {
      const c = hungry.find((p) => p.kind === "cat");
      if (c) c.tx = L.waterBowl.x - (wide ? 70 : 58);
    }
  };

  const petsUse = (item: string, target: "food" | "water" | null) => {
    const P = pets.current;
    const isWater = item === "pitcher";
    const bowl = target ?? (isWater ? "water" : "food");
    if (isWater !== (bowl === "water")) {
      note(420, 0, 0.12, 0.12, 360);
      say(isWater ? "Pour the water in the water bowl!" : "Put the food in the food bowl!", 1.5);
      return;
    }
    if (bowl === "food") {
      P.food = 1;
      say(item === "fish" ? "Fish for the pets!" : item === "bone" ? "A yummy bone!" : "Food for the pets!", 1.5);
    } else {
      P.water = 1;
      say("Fresh water!", 1.5);
    }
    note(620, 0, 0.16, 0.16, 920);
    petsCall();
  };

  const petsDown = (e: PointerEvent<SVGSVGElement>) => {
    startSound();
    const p = scenePoint(e);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const P = pets.current;
    const L = petsLayout(wide);
    for (const it of L.items) {
      if (Math.hypot(p.x - it.x, p.y - L.trayY) < 52) {
        qcarry.current = { kind: it.id, id: 0, x: p.x, y: p.y, startX: p.x, startY: p.y, moved: false, ox: 0, oy: 0 };
        P.sel = it.id;
        note(520, 0, 0.1, 0.15, 760);
        return;
      }
    }
    const bowl: "food" | "water" | null = Math.hypot(p.x - L.foodBowl.x, p.y - L.foodBowl.y) < 62 ? "food" : Math.hypot(p.x - L.waterBowl.x, p.y - L.waterBowl.y) < 62 ? "water" : null;
    if (bowl) {
      if (P.sel && ((P.sel === "pitcher") === (bowl === "water"))) petsUse(P.sel, bowl);
      else if (bowl === "food" && P.food < 0.5) petsUse("kibble", "food");
      else if (bowl === "water" && P.water < 0.5) petsUse("pitcher", "water");
      else {
        for (const pet of P.pets) pet.happyUntil = time.current + 1.5;
        say("Yummy!", 1.5);
      }
      return;
    }
    for (const pet of P.pets) {
      if (Math.abs(p.x - pet.x) < 60 && p.y > L.petY - 110 && p.y < L.petY + 60) {
        pet.happyUntil = time.current + 1.6;
        note(pet.kind === "cat" ? 900 : 420, 0, 0.2, 0.16, pet.kind === "cat" ? 1200 : 520);
        say(pet.kind === "cat" ? "Meow! Purr, purr!" : "Woof, woof!", 1.5);
      }
    }
  };
  const petsUp = () => {
    const c = qcarry.current;
    qcarry.current = null;
    if (!c) return;
    const L = petsLayout(wide);
    if (!c.moved) {
      petsUse(c.kind, null);
      return;
    }
    if (Math.hypot(c.x - L.foodBowl.x, c.y - L.foodBowl.y) < 80) petsUse(c.kind, "food");
    else if (Math.hypot(c.x - L.waterBowl.x, c.y - L.waterBowl.y) < 80) petsUse(c.kind, "water");
  };

  // ----- dishes -----
  const dishStep: Record<string, number> = { sponge: 0, rinse: 1, towel: 2, shelf: 3 };
  const dishNextTool = (st: number) => ["sponge", "rinse", "towel", "shelf"][st];

  const dishApply = (tool: string, i: number) => {
    const D = dishes.current;
    const dsh = D.dishes[i];
    if (dsh.stage >= 4) return;
    if (dishStep[tool] === dsh.stage) {
      dsh.stage += 1;
      dsh.changedAt = time.current;
      if (tool === "sponge") {
        const L = dishesLayout(wide);
        for (let k = 0; k < 8; k++) D.bubbles.push({ x: L.dishPos[i].x + (Math.random() - 0.5) * 60, y: L.dishPos[i].y + (Math.random() - 0.5) * 30, r: 5 + Math.random() * 8, born: time.current });
        note(300 + Math.random() * 200, 0, 0.1, 0.08);
        say("Scrub, scrub! Bubbles!", 1.5);
      } else if (tool === "rinse") {
        note(900, 0, 0.25, 0.1, 1300);
        say("Rinse, rinse!", 1.5);
      } else if (tool === "towel") {
        note(700, 0, 0.16, 0.14, 1000);
        say("Dry, dry!", 1.5);
      } else {
        note(760, 0, 0.16, 0.18, 1140);
        say("Put away!", 1.5);
      }
      if (D.doneAt < 0 && D.dishes.every((q) => q.stage >= 4)) {
        D.doneAt = time.current;
        cheer(0.3);
        say("All clean! Sparkly dishes!", 1.5);
        if (!D.nudged) {
          D.nudged = true;
          nudge("dishes", 2.6);
        }
      }
      return;
    }
    // Wrong step: gently show what comes next, never a scolding.
    note(420, 0, 0.12, 0.12, 360);
    const nx = dishNextTool(dsh.stage);
    D.sel = nx;
    say(nx === "sponge" ? "Scrub it with the sponge!" : nx === "rinse" ? "Rinse it with water!" : nx === "towel" ? "Dry it with the towel!" : "Put it away on the shelf!", 1.5);
  };

  const dishAt = (x: number, y: number): number => {
    const L = dishesLayout(wide);
    let best = -1;
    let bd = 58;
    dishes.current.dishes.forEach((dsh, i) => {
      if (dsh.stage >= 4) return;
      const p = dsh.stage === 3 ? L.rackPos[i] : L.dishPos[i];
      const dd = Math.hypot(x - p.x, y - p.y);
      if (dd < bd) {
        bd = dd;
        best = i;
      }
    });
    return best;
  };

  const dishesDown = (e: PointerEvent<SVGSVGElement>) => {
    startSound();
    const p = scenePoint(e);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const D = dishes.current;
    if (D.doneAt >= 0) return;
    const L = dishesLayout(wide);
    for (const tl of L.tools) {
      if (Math.hypot(p.x - tl.x, p.y - tl.y) < 50) {
        qcarry.current = { kind: tl.id, id: 0, x: p.x, y: p.y, startX: p.x, startY: p.y, moved: false, ox: 0, oy: 0 };
        note(520, 0, 0.1, 0.15, 760);
        return;
      }
    }
    const i = dishAt(p.x, p.y);
    if (i >= 0) {
      const dsh = D.dishes[i];
      const nx = dishNextTool(dsh.stage);
      if (D.sel && dishStep[D.sel] === dsh.stage) dishApply(D.sel, i);
      else dishApply(nx, i);
    }
  };
  const dishesUp = () => {
    const c = qcarry.current;
    qcarry.current = null;
    if (!c) return;
    const D = dishes.current;
    D.sel = c.kind;
    if (c.moved) {
      const i = dishAt(c.x, c.y);
      if (i >= 0) dishApply(c.kind, i);
      else {
        const L = dishesLayout(wide);
        if (c.kind === "shelf" && c.x > L.shelf.x && c.x < L.shelf.x + L.shelf.w && c.y > L.shelf.y && c.y < L.shelf.y + L.shelf.h) {
          const j = D.dishes.findIndex((q) => q.stage === 3);
          if (j >= 0) dishApply("shelf", j);
        }
      }
      return;
    }
    // Tap a tool: use it on the next dish that needs it.
    const j = D.dishes.findIndex((q) => q.stage === dishStep[c.kind]);
    if (j >= 0) dishApply(c.kind, j);
    else {
      const k = D.dishes.findIndex((q) => q.stage < 4);
      if (k >= 0) dishApply(c.kind, k);
    }
  };

  // ----- v1.3.0 kitchen -----
  const kitchenCheck = () => {
    const K = kitchen.current;
    if (!K) return;
    if (K.cookAt < 0 && K.vegs.length > 0 && K.vegs.every((v) => v.stage === 2)) {
      K.cookAt = time.current;
      say("Stir, stir! Cooking!", 1.5);
      note(300, 0, 0.3, 0.1, 200);
    }
    if (!K.cooked && K.cookAt >= 0 && time.current - K.cookAt >= COOK_TIME) {
      K.cooked = true;
      cheer(0.1);
      say("Yummy! All cooked! Put it on the plate!", 1.5);
    }
  };

  const kitchenPlate = () => {
    const K = kitchen.current;
    if (!K || !K.cooked || K.plated) return;
    K.plated = true;
    K.platedAt = time.current;
    dishBrought.current = true;
    cheer(0.2);
    say("Veggie stew is ready! Let's take it to the tea party!", 1.4);
    if (!K.nudged) {
      K.nudged = true;
      nudge("kitchen", 3.0);
    }
  };

  const kitchenWash = (i: number) => {
    const K = kitchen.current;
    if (!K) return;
    const v = K.vegs[i];
    if (v.stage !== 0) return;
    v.stage = 1;
    const L = kitchenLayout(wide);
    const cx = L.sink.x + L.sink.w / 2;
    const cy = L.sink.y + L.sink.h / 2;
    for (let k = 0; k < 10; k++) K.fx.push({ kind: "splash", x: cx + (Math.random() - 0.5) * 120, y: cy + (Math.random() - 0.5) * 50, born: time.current });
    for (let k = 0; k < 4; k++) K.fx.push({ kind: "spark", x: cx + (Math.random() - 0.5) * 140, y: cy + (Math.random() - 0.5) * 60, born: time.current });
    note(900, 0, 0.25, 0.1, 1300);
    note(1400, 0.12, 0.15, 0.08, 1800);
    say("Splash! All washed!", 1.5);
  };

  const kitchenPot = (i: number) => {
    const K = kitchen.current;
    if (!K) return;
    const v = K.vegs[i];
    if (v.stage === 0) {
      // Not washed yet: wash it first, kindly.
      kitchenWash(i);
      return;
    }
    if (v.stage !== 1) return;
    v.stage = 2;
    note(420, 0, 0.14, 0.16, 300);
    say("Into the pot!", 1.5);
    kitchenCheck();
  };

  const kitchenVegPos = (i: number) => {
    const K = kitchen.current!;
    const L = kitchenLayout(wide);
    const v = K.vegs[i];
    const same = K.vegs.map((q, j) => ({ q, j })).filter((o) => o.q.stage === v.stage).map((o) => o.j);
    const k = Math.max(0, same.indexOf(i));
    if (v.stage === 0) return L.basketPos[Math.min(k, 3)];
    if (v.stage === 1) return L.washedPos[Math.min(k, 3)];
    return { x: L.pot.x - 24 + k * 16, y: L.pot.y - 30 };
  };

  const kitchenDown = (e: PointerEvent<SVGSVGElement>) => {
    startSound();
    const p = scenePoint(e);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const K = kitchen.current;
    if (!K) return;
    let best = -1;
    let bd = 52;
    K.vegs.forEach((v, i) => {
      if (v.stage >= 2) return;
      const q = kitchenVegPos(i);
      const dd = Math.hypot(p.x - q.x, p.y - q.y);
      if (dd < bd) {
        bd = dd;
        best = i;
      }
    });
    if (best >= 0) {
      kcarry.current = { i: best, x: p.x, y: p.y, startX: p.x, startY: p.y, moved: false };
      note(520, 0, 0.1, 0.15, 760);
    }
  };

  const kitchenMove = (e: PointerEvent<SVGSVGElement>) => {
    const c = kcarry.current;
    if (!c) return;
    const p = scenePoint(e);
    c.x = p.x;
    c.y = p.y;
    if (Math.hypot(p.x - c.startX, p.y - c.startY) > 10) c.moved = true;
  };

  const kitchenUp = (e: PointerEvent<SVGSVGElement>) => {
    const c = kcarry.current;
    kcarry.current = null;
    const K = kitchen.current;
    if (!K) return;
    const L = kitchenLayout(wide);
    if (!c) {
      // Tap the cooked pot or the plate: dish it out.
      const p = scenePoint(e);
      if (K.cooked && !K.plated && (Math.hypot(p.x - L.pot.x, p.y - L.pot.y) < 80 || Math.hypot(p.x - L.plate.x, p.y - L.plate.y) < 70)) kitchenPlate();
      return;
    }
    const v = K.vegs[c.i];
    if (!c.moved) {
      if (v.stage === 0) kitchenWash(c.i);
      else if (v.stage === 1) kitchenPot(c.i);
      return;
    }
    const inSink = c.x > L.sink.x - 20 && c.x < L.sink.x + L.sink.w + 20 && c.y > L.sink.y - 30 && c.y < L.sink.y + L.sink.h + 30;
    const nearPot = Math.hypot(c.x - L.pot.x, c.y - L.pot.y) < 100 || (c.x > L.stove.x && c.x < L.stove.x + L.stove.w && c.y > L.stove.y - 20 && c.y < L.stove.y + L.stove.h);
    if (v.stage === 0 && inSink) kitchenWash(c.i);
    else if (v.stage === 1 && nearPot) kitchenPot(c.i);
    else if (v.stage === 0 && nearPot) kitchenWash(c.i);
  };

  // ----- v1.3.0 garden helpers -----
  const helpers = useRef<Helpers>(makeHelpers(wide));
  const helpersWide = useRef<boolean>(wide);

  const helperWork = (plot: number): HelperAct | null => {
    const st = garden.current.plots[plot].stage;
    if (st === "grass") return "dig";
    if (st === "dug") return "plant";
    if (st === "seed") return "water";
    return null;
  };

  const startHelpers = () => {
    const Hs = helpers.current;
    Hs.auto = !Hs.auto;
    if (Hs.auto) {
      say("Let's plant the garden together!", 1.5);
      [659, 880, 1047].forEach((f, i) => note(f, i * 0.1, 0.2, 0.16));
    } else {
      const home = helperHome(wide);
      Hs.list.forEach((h, i) => {
        h.plot = -1;
        h.act = "walk";
        h.tx = home[i].x;
        h.ty = home[i].y;
      });
      note(520, 0, 0.12, 0.14, 420);
    }
  };

  const updateHelpers = (dt: number) => {
    const Hs = helpers.current;
    const t = time.current;
    if (helpersWide.current !== wide) {
      helpersWide.current = wide;
      const home = helperHome(wide);
      Hs.list.forEach((h, i) => {
        h.x = home[i].x;
        h.y = home[i].y;
        h.tx = h.x;
        h.ty = h.y;
        h.plot = -1;
        h.act = "idle";
      });
    }
    const pos = plotPos(wide);
    const home = helperHome(wide);
    const claimed = new Set(Hs.list.filter((h) => h.plot >= 0).map((h) => h.plot));
    for (const h of Hs.list) {
      // Drop a job if the plot no longer needs it (Sunni did it herself).
      if (h.plot >= 0 && h.act !== "cheer") {
        const want = helperWork(h.plot);
        if (!want || (h.act !== "walk" && want !== h.act)) {
          h.plot = -1;
          h.act = "idle";
        }
      }
      if (Hs.auto && h.plot < 0 && h.act !== "cheer") {
        let pick = -1;
        for (let i = 0; i < 3; i++) if (!claimed.has(i) && helperWork(i)) { pick = i; break; }
        if (pick >= 0) {
          claimed.add(pick);
          h.plot = pick;
          h.act = "walk";
          h.tx = pos[pick].x + (h.i % 2 === 0 ? -30 : 30);
          h.ty = pos[pick].y + (wide ? 70 : 66);
          if (garden.current.plots[pick].stage === "dug") {
            h.crop = HELPER_CROPS[Hs.nextCrop % HELPER_CROPS.length];
            Hs.nextCrop++;
          }
        } else if (Math.hypot(h.x - home[h.i].x, h.y - home[h.i].y) > 3) {
          h.act = "walk";
          h.tx = home[h.i].x;
          h.ty = home[h.i].y;
        } else if (h.act !== "idle") {
          h.act = "idle";
          h.face = 1;
        }
      }
      if (h.act === "walk") {
        const dx = h.tx - h.x;
        const dy = h.ty - h.y;
        const d = Math.hypot(dx, dy);
        const sp = 105 * dt;
        if (d <= sp || d < 1) {
          h.x = h.tx;
          h.y = h.ty;
          if (h.plot >= 0) {
            const want = helperWork(h.plot);
            if (want) {
              h.act = want;
              h.actAt = t;
              h.doneApplied = false;
              h.face = pos[h.plot].x >= h.x ? 1 : -1;
            } else {
              h.plot = -1;
              h.act = "idle";
            }
          } else h.act = "idle";
        } else {
          h.x += (dx / d) * sp;
          h.y += (dy / d) * sp;
          if (Math.abs(dx) > 2) h.face = dx > 0 ? 1 : -1;
          h.walkPhase += dt * 11;
        }
      } else if (h.act === "dig" || h.act === "plant" || h.act === "water") {
        const e = t - h.actAt;
        if (!h.doneApplied && e > 0.7 && h.plot >= 0) {
          h.doneApplied = true;
          const tool = h.act === "dig" ? "shovel" : h.act === "plant" ? "seed_" + h.crop : "can";
          const before = garden.current.plots[h.plot].stage;
          applyTool(tool, h.plot);
          if (garden.current.plots[h.plot].stage === before) h.plot = -1;
        }
        if (e > 1.5) {
          h.act = "cheer";
          h.actAt = t;
        }
      } else if (h.act === "cheer") {
        if (t - h.actAt > 0.7) {
          h.plot = -1;
          h.act = "idle";
        }
      }
    }
    if (Hs.auto) {
      const anyWork = [0, 1, 2].some((i) => helperWork(i));
      const busy = Hs.list.some((h) => h.plot >= 0 || h.act === "walk" || h.act === "cheer");
      if (!anyWork && !busy && Hs.cheerUntil < 0) {
        Hs.cheerUntil = t;
        Hs.list.forEach((h) => {
          h.act = "cheer";
          h.actAt = t;
        });
        cheer(0.1);
        say("We planted the garden together!", 1.5);
      }
      if (anyWork) Hs.cheerUntil = -9;
      if (Hs.cheerUntil > 0 && t - Hs.cheerUntil > 1.6) {
        Hs.list.forEach((h) => {
          if (h.act === "cheer") h.act = "idle";
        });
      }
    }
  };

  const updatePond = () => {
    const P = pond.current;
    const now = time.current;
    P.fx = P.fx.filter((f) => now - f.born < 1.2);
    if (P.phase === "wait" && now - P.castAt >= 1.8) {
      P.phase = "bite";
      P.biteAt = now;
      note(880, 0, 0.12, 0.16, 1320);
      note(1175, 0.12, 0.18, 0.16);
      if (screenRef.current === "pond") say("A nibble! Tap the bobber!", 1.5);
    }
    if (P.phase === "rowing" && P.rowAt >= 0) {
      const u = Math.min(1, (now - P.rowAt) / 2.4);
      P.boatP = P.rowFrom + (P.rowTo - P.rowFrom) * ease(u);
      if (u >= 1) {
        P.boatP = P.rowTo;
        P.phase = P.rowTo > 0.5 ? "island" : "dock";
        if (P.phase === "island") P.boarded = false;
        P.rowAt = -9;
        note(620, 0, 0.16, 0.16, 880);
        if (screenRef.current === "pond") say(P.phase === "island" ? "Picnic island! Hello, ducks!" : "Back at the dock!", 1.5);
      }
    }
  };

  const pondCast = (x: number, y: number) => {
    const P = pond.current;
    if (P.phase !== "dock" && P.phase !== "island") return;
    if (P.phase === "island") return;
    const L = pondLayout(wide);
    P.phase = "wait";
    P.castAt = time.current;
    P.bobX = Math.max(L.dock.w + 20, Math.min(W - 40, x));
    P.bobY = Math.max(L.waterY + 30, Math.min(H - 80, y));
    P.fx.push({ x: P.bobX, y: P.bobY, born: time.current });
    note(420, 0, 0.18, 0.14, 280);
    say("Cast! Watch the bobber!", 1.5);
  };

  const pondReel = () => {
    const P = pond.current;
    if (P.phase !== "bite" && P.phase !== "wait") return;
    if (P.phase === "wait") {
      say("Wait for a nibble!", 1.5);
      note(420, 0, 0.12, 0.12, 360);
      return;
    }
    P.catchKind = Math.random() < 0.18 ? (Math.random() < 0.5 ? 5 : 6) : Math.floor(Math.random() * 5);
    P.phase = "caught";
    sparkleSound();
    say("You caught " + CATCH_NAMES[P.catchKind] + "!", 1.5);
  };

  const pondRelease = () => {
    const P = pond.current;
    P.fx.push({ x: P.bobX, y: P.bobY, born: time.current });
    P.phase = P.boatP > 0.5 ? "island" : "dock";
    note(500, 0, 0.16, 0.14, 320);
    say("Splash! Swim free, little friend!", 1.5);
  };

  const pondKeep = () => {
    const P = pond.current;
    P.kept += 1;
    pets.current.food = 1;
    P.phase = P.boatP > 0.5 ? "island" : "dock";
    sparkleSound();
    say("A fish for the kitty bowl!", 1.5);
    go("pets");
  };

  const pondBoard = () => {
    const P = pond.current;
    if (P.phase === "rowing") return;
    P.boarded = true;
    P.friends = true;
    note(660, 0, 0.16, 0.16, 880);
    say("All aboard the little boat!", 1.5);
  };

  const pondRow = (toIsland: boolean) => {
    const P = pond.current;
    if (P.phase === "rowing" || P.phase === "wait" || P.phase === "bite" || P.phase === "caught") return;
    if (!P.boarded && P.phase === "island" && !toIsland) P.boarded = true;
    if (!P.boarded) return;
    P.phase = "rowing";
    P.rowFrom = P.boatP;
    P.rowTo = toIsland ? 1 : 0;
    P.rowAt = time.current;
    note(300, 0, 0.2, 0.1, 220);
    say(toIsland ? "Row, row, row the boat!" : "Rowing back to the dock!", 1.5);
  };

  const pondDown = (e: PointerEvent<SVGSVGElement>) => {
    startSound();
    const p = scenePoint(e);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    pondCarry.current = { kind: "scene", x: p.x, y: p.y, startX: p.x, startY: p.y, moved: false };
    const L = pondLayout(wide);
    const P = pond.current;
    if (P.phase === "dock" && Math.hypot(p.x - (L.dollDock.x + 28), p.y - (L.dollDock.y + 20)) < 56) {
      pondCarry.current.kind = "rod";
      note(520, 0, 0.1, 0.15, 760);
    }
  };

  const pondMove = (e: PointerEvent<SVGSVGElement>) => {
    const c = pondCarry.current;
    if (!c) return;
    const p = scenePoint(e);
    c.x = p.x;
    c.y = p.y;
    if (Math.hypot(p.x - c.startX, p.y - c.startY) > 10) c.moved = true;
  };

  const pondUp = (e: PointerEvent<SVGSVGElement>) => {
    const c = pondCarry.current;
    pondCarry.current = null;
    if (!c) return;
    const p = scenePoint(e);
    const L = pondLayout(wide);
    const P = pond.current;
    if (P.phase === "caught") {
      if (Math.hypot(p.x - (W / 2 - 70), p.y - (H / 2 + 58)) < 40) pondRelease();
      else if (Math.hypot(p.x - (W / 2 + 70), p.y - (H / 2 + 58)) < 40) pondKeep();
      return;
    }
    if (P.phase === "bite" && Math.hypot(p.x - P.bobX, p.y - P.bobY) < 70) {
      pondReel();
      return;
    }
    if (P.phase === "wait" && Math.hypot(p.x - P.bobX, p.y - P.bobY) < 70) {
      pondReel();
      return;
    }
    if (c && c.kind === "rod") {
      pondCast(c.moved ? c.x : L.cast.x, c.moved ? c.y : L.cast.y);
      return;
    }
    const boat = { x: L.boat0.x + (L.boat1.x - L.boat0.x) * P.boatP, y: L.boat0.y + (L.boat1.y - L.boat0.y) * P.boatP };
    if (Math.hypot(p.x - boat.x, p.y - boat.y) < 70) {
      if (!P.boarded) pondBoard();
      else if (P.boatP < 0.5) pondRow(true);
      else pondRow(false);
      return;
    }
    if (P.boarded && P.phase === "dock" && Math.hypot(p.x - L.island.x, p.y - L.island.y) < 90) {
      pondRow(true);
      return;
    }
    if (P.boarded && P.phase === "island" && Math.hypot(p.x - L.dock.x - 80, p.y - L.dock.y) < 120) {
      pondRow(false);
      return;
    }
    if (P.phase === "island" && Math.hypot(p.x - L.island.x, p.y - (L.island.y + 40)) < 70) {
      P.snack = true;
      sparkleSound();
      say("Sharing snacks with friends!", 1.5);
      return;
    }
    if (P.phase === "dock" && p.y > L.waterY && p.x > L.dock.w) {
      pondCast(p.x, p.y);
    }
  };

  const updateBedroom = () => {
    const B = bedroom.current;
    if (B.blanket === 1 && time.current - B.blanketAt >= 0.8) {
      B.blanket = 2;
      sparkleSound();
      say("The blanket is smooth!", 1.5);
    }
    if (B.doneAt < 0 && B.blanket >= 2 && B.pillows > 0 && B.plushHome) {
      B.doneAt = time.current;
      cheer(0.1);
      say("The bed is all made!", 1.5);
      if (!B.nudged) {
        B.nudged = true;
        nudge("bedroom", 2.4);
      }
    }
  };

  const bedCheckHint = (msg: string) => {
    note(420, 0, 0.12, 0.12, 360);
    say(msg, 1.5);
  };

  const bedDown = (e: PointerEvent<SVGSVGElement>) => {
    startSound();
    const p = scenePoint(e);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    bedCarry.current = { kind: "scene", x: p.x, y: p.y, startX: p.x, startY: p.y, moved: false };
    const L = bedroomLayout(wide);
    const B = bedroom.current;
    if (Math.hypot(p.x - L.reset.x, p.y - L.reset.y) < 36) bedCarry.current.kind = "reset";
    else if (Math.hypot(p.x - L.sleep.x, p.y - L.sleep.y) < 40) bedCarry.current.kind = "sleep";
    else if (Math.hypot(p.x - (L.vanity.x - 24), p.y - (L.vanity.y + 8)) < 36) bedCarry.current.kind = "comb";
    else if (Math.hypot(p.x - (L.vanity.x + 16), p.y - (L.vanity.y + 4)) < 36) bedCarry.current.kind = "makeup";
    else if (!B.plushHome && Math.hypot(p.x - (B.plushX || L.plushFloor.x), p.y - (B.plushY || L.plushFloor.y)) < 40) bedCarry.current.kind = "plush";
    else if (B.pillows < 1 && (Math.hypot(p.x - L.pillowMessA.x, p.y - L.pillowMessA.y) < 40 || Math.hypot(p.x - L.pillowMessB.x, p.y - L.pillowMessB.y) < 40)) bedCarry.current.kind = "pillow";
    else if (p.x > L.bed.x && p.x < L.bed.x + L.bed.w && p.y > L.bed.y && p.y < L.bed.y + L.bed.h) bedCarry.current.kind = "blanket";
  };

  const bedMove = (e: PointerEvent<SVGSVGElement>) => {
    const c = bedCarry.current;
    if (!c) return;
    const p = scenePoint(e);
    c.x = p.x;
    c.y = p.y;
    if (Math.hypot(p.x - c.startX, p.y - c.startY) > 10) c.moved = true;
    if (c.kind === "plush") {
      bedroom.current.plushX = p.x;
      bedroom.current.plushY = p.y;
    }
  };

  const bedUp = () => {
    const c = bedCarry.current;
    bedCarry.current = null;
    if (!c) return;
    const B = bedroom.current;
    const L = bedroomLayout(wide);
    if (c.kind === "reset") {
      bedroom.current = makeBedroom();
      note(520, 0, 0.14, 0.14, 360);
      say("Let's make the bed again!", 1.5);
      return;
    }
    if (c.kind === "sleep") {
      B.asleep = !B.asleep;
      note(B.asleep ? 420 : 660, 0, 0.2, 0.14, B.asleep ? 280 : 880);
      say(B.asleep ? "Goodnight! Sweet dreams!" : "Good morning, sunshine!", 1.4);
      return;
    }
    if (c.kind === "comb") {
      go("comb");
      return;
    }
    if (c.kind === "makeup") {
      go("makeup");
      return;
    }
    if (c.kind === "blanket") {
      if (B.blanket === 0) {
        B.blanket = 1;
        B.blanketAt = time.current;
        note(500, 0, 0.16, 0.14, 760);
        say("Smooth the blanket!", 1.5);
      }
      return;
    }
    if (c.kind === "pillow") {
      if (B.blanket < 2) return bedCheckHint("Smooth the blanket first!");
      B.pillows = 1;
      sparkleSound();
      say("Pillows fluffed!", 1.5);
      return;
    }
    if (c.kind === "plush") {
      if (B.pillows < 1) {
        B.plushX = 0;
        B.plushY = 0;
        return bedCheckHint("Put the pillows on the bed first!");
      }
      if (Math.hypot(c.x - L.plushBed.x, c.y - L.plushBed.y) < 70 || !c.moved) {
        B.plushHome = true;
        B.plushX = L.plushBed.x;
        B.plushY = L.plushBed.y;
        sparkleSound();
        say("Bunny is tucked in!", 1.5);
      } else {
        B.plushX = 0;
        B.plushY = 0;
      }
    }
  };

  const habitDown = (e: PointerEvent<SVGSVGElement>) => {
    startSound();
    const p = scenePoint(e);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    habitCarry.current = p;
    habitScrub(p.x, p.y);
  };
  const habitMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!habitCarry.current) return;
    const p = scenePoint(e);
    habitCarry.current = p;
    habitScrub(p.x, p.y);
  };
  const habitUp = () => {
    habitCarry.current = null;
  };
  const habitScrub = (x: number, y: number) => {
    if (screenRef.current === "brush") {
      if (Math.hypot(x - W / 2, y - (wide ? 190 : 280)) < 120) {
        teethClean.current = Math.min(1, teethClean.current + 0.045);
        if (Math.random() < 0.2) note(900 + Math.random() * 200, 0, 0.05, 0.04);
        if (teethClean.current >= 1 && !teethNudged.current) {
          teethNudged.current = true;
          sparkleSound();
          say("Sparkly smile!", 1.5);
          nudge("teeth", 2.2);
        }
      }
    }
    if (screenRef.current === "comb") {
      if (y < (wide ? 280 : 420)) {
        hairProg.current = Math.min(1, hairProg.current + 0.04);
        if (hairProg.current >= 1 && !hairNeat.current) {
          hairNeat.current = true;
          sparkleSound();
          say("Hair is neat and shiny!", 1.5);
          if (!hairNudged.current) {
            hairNudged.current = true;
            nudge("hair", 2.2);
          }
        }
      }
    }
    if (screenRef.current === "sweep") {
      const S = sweep.current;
      const can = wideNow.current ? { x: 700, y: 250 } : { x: 330, y: 470 };
      for (const c of S.crumbs) {
        if (!c.gone && Math.hypot(x - c.x, y - c.y) < 48) {
          c.gone = true;
          S.dustpan += 1;
          note(300, 0, 0.06, 0.05);
        }
      }
      for (const paper of S.papers) {
        if (!paper.gone && Math.hypot(x - paper.x, y - paper.y) < 40) {
          paper.gone = true;
          S.trashed += 1;
          S.trashOpenUntil = time.current + 0.8;
          sparkleSound();
          say("Into the trash can!", 1.5);
        }
      }
      if (S.dustpan > 0 && Math.hypot(x - can.x, y - can.y) < 56) {
        S.trashed += S.dustpan;
        S.dustpan = 0;
        S.trashOpenUntil = time.current + 0.8;
        sparkleSound();
        say("Empty the dustpan!", 1.5);
      }
      if (S.doneAt < 0 && S.crumbs.every((c) => c.gone) && S.papers.every((p) => p.gone) && S.dustpan === 0 && S.trashed > 0) {
        S.doneAt = time.current;
        sparkleSound();
        say("The floor is sparkly!", 1.5);
        if (!S.nudged) {
          S.nudged = true;
          nudge("sweep", 2.2);
        }
      }
    }
  };

  const go = (s: Screen) => {
    drag.current = null;
    carry.current = null;
    kcarry.current = null;
    pondCarry.current = null;
    setCrownMenu(false);
    setDaisyWeave(false);
    // v1.3.0: any nudge from the previous room goes away at once.
    clearNudge();
    startSound();
    note(s === "home" ? 700 : 560, 0, 0.14, 0.16, s === "home" ? 480 : 820);
    if (s === "bath" && (!bath.current || bath.current.doneAt >= 0)) {
      bath.current = makeBath(wide);
      bathTool.current = "sponge";
      bathFx.current = [];
      bathNudged.current = false;
    }
    if (s === "toys" && (!toys.current || toys.current.doneAt >= 0)) toys.current = makeToys(wide);
    if (s === "puzzle") puzzle.current = makePuzzle(wide, puzzleNext.current);
    gcarry.current = null;
    qcarry.current = null;
    const leftGarden = screenRef.current === "garden" && s !== "garden" && gardenWorked.current;
    if (s === "kitchen") {
      const b = garden.current.basket;
      const vegs: KVeg[] = [];
      for (const c of ["corn", "tomato"] as KCrop[]) for (let k = 0; k < Math.min(2, b[c]); k++) vegs.push({ crop: c, stage: 0 });
      const starter = vegs.length === 0;
      if (starter) vegs.push({ crop: "corn", stage: 0 }, { crop: "tomato", stage: 0 });
      kitchen.current = { vegs: vegs.slice(0, 4), starter, cookAt: -9, cooked: false, plated: false, platedAt: -9, fx: [], nudged: false };
      say(starter ? "Let's cook in the kitchen! Or pick vegetables in the garden!" : "Let's cook the garden vegetables!", 1.4);
    }
    if (s === "garden") say("Let's go to the garden!", 1.4);
    if (s === "pond") {
      if (!pond.current) pond.current = makePond();
      say("Let's go to the pond!", 1.4);
      if (!pond.current.nudged) {
        pond.current.nudged = true;
        nudge("pond", 2.8);
      }
    }
    if (s === "bedroom") {
      if (!bedroom.current) bedroom.current = makeBedroom();
      say("Let's make the bed!", 1.4);
    }
    if (s === "brush") say("Let's brush teeth!", 1.4);
    if (s === "comb") say("Let's comb hair!", 1.4);
    if (s === "makeup") say("Let's play at the vanity!", 1.4);
    if (s === "craft") say("Let's make a pretty craft!", 1.4);
    if (s === "sweep") {
      if (sweep.current.doneAt >= 0) sweep.current = makeSweep(wide);
      say("Let's sweep the floor!", 1.4);
    }
    if (s === "bath") say("Let's clean the bathroom!", 1.4);
    if (s === "pets") say("Let's feed the cat and dog!", 1.4);
    if (s === "quest") say("Tea quest! Let's make tea from the garden!", 1.4);
    if (s === "dishes") {
      if (dishes.current.doneAt >= 0) dishes.current = makeDishes();
      say("Let's wash the dishes!", 1.4);
    }
    if (s === "tea") {
      say("Let's have tea!", 1.4);
      guests.current[0].happyUntil = time.current + 2;
    }
    setScreen(s);
    // v1.2.0: leaving the garden after gardening gets a real-life nudge (in the new room).
    if (leftGarden) {
      gardenWorked.current = false;
      nudge("garden", 2.2);
    }
  };

  const sparkleSound = () => {
    [1047, 1319, 1568, 2093].forEach((f, i) => note(f, i * 0.07, 0.3, 0.14));
  };

  const partArt = (p: Part, k: number): ReactNode => {
    if (p === "skin") return <circle r={19} fill={SKINS[k]} stroke={INK} strokeWidth={2.5} />;
    if (p === "shirt" || p === "pants" || p === "dress") {
      const preview =
        p === "shirt"
          ? { ...look, dress: -1, shirt: k, pants: look.pants < 0 ? 0 : look.pants, purse: -1 }
          : p === "pants"
            ? { ...look, dress: -1, pants: k, shirt: look.shirt < 0 ? 0 : look.shirt, purse: -1 }
            : { ...look, dress: k, shirt: -1, pants: -1, purse: -1 };
      return (
        <g transform="translate(0 4) scale(0.32)">
          <DollBody look={preview} wave={0} />
          <Face guest={doll} happy={false} chewing={false} blink={false} time={0} look={preview} />
        </g>
      );
    }
    if (p === "purse") return <g transform="scale(0.85)"><PurseArt kind={k} /></g>;
    if (p === "shoes") return <g transform="translate(0 -8) scale(0.55)"><g transform="translate(0 -118)"><Shoes kind={k} /></g></g>;
    if (p === "glasses") return <g transform="translate(0 2) scale(0.85)"><Glasses kind={k} /></g>;
    if (p === "head") return <g transform="translate(0 3) scale(0.8)"><Headwear kind={k} look={look} /></g>;
    return (
      <g transform="translate(0 1) scale(0.46)">
        <Face guest={doll} happy={false} chewing={false} blink={false} time={0} look={{ ...look, hair: k, head: -1, glasses: -1 }} />
      </g>
    );
  };

  const homeBtn = (x: number, y: number, r: number) => (
    <g
      data-go="home"
      role="button"
      aria-label="Go back home"
      transform={"translate(" + x + " " + y + ")"}
      onPointerDown={() => go("home")}
      style={{ cursor: "pointer" }}
    >
      <circle r={r + 8} fill="transparent" />
      <circle r={r} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={4} />
      <g transform={"scale(" + r / 24 + ")"}>
        <HomeIcon />
      </g>
    </g>
  );

  const muteBtn = (x: number, y: number) => (
    <g
      role="button"
      aria-label={muted ? "Turn sound on" : "Turn sound off"}
      transform={"translate(" + x + " " + y + ")"}
      onPointerDown={() => {
        startSound();
        if (!muted && "speechSynthesis" in window) window.speechSynthesis.cancel();
        setMuted(!muted);
      }}
      style={{ cursor: "pointer" }}
    >
      <circle r={18} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
      <path d="M -9 -4 L -4 -4 L 2 -9 L 2 9 L -4 4 L -9 4 Z" fill={INK} />
      <path d={muted ? "M 6 -4 L 13 4 M 13 -4 L 6 4" : "M 6 -5 Q 10 0 6 5 M 10 -8 Q 16 0 10 8"} fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
    </g>
  );

  const svgStyle = {
    width: "100%",
    maxWidth: wide ? 1100 : 480,
    height: "auto",
    // Fit short landscape screens too: never taller than the window.
    maxHeight: "calc(100vh - 8px)",
    overflow: "hidden",
    clipPath: "inset(0 round 20px)",
    display: "block",
    borderRadius: 20,
    touchAction: "none" as const,
    userSelect: "none" as const,
    WebkitUserSelect: "none" as const,
  };
  const wrapStyle = { background: theme.bg.base, display: "flex", justifyContent: "center", padding: 4 };

  // ---------- pointer handling for bathroom, toys and puzzles ----------
  const scenePoint = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };

  const bathDone = (b: BathState) => b.spots.every((s) => s.clean >= 1) && b.things.every((th) => th.placed);

  // v1.2.0: which dirt each cleaning tool can clean. The sponge still cleans everything, as before.
  const toolCleans = (tool: string, surf: number) => {
    if (tool === "cloth") return surf === 0;
    if (tool === "mop") return surf === 3;
    return true;
  };

  const scrub = (x: number, y: number, tool: string = "sponge") => {
    const b = bath.current;
    if (!b) return;
    let cleaned = false;
    for (const s of b.spots) {
      if (s.clean >= 1 || !toolCleans(tool, s.surf)) continue;
      const dx = (x - s.x) / (s.rx + 34);
      const dy = (y - s.y) / (s.ry + 34);
      if (dx * dx + dy * dy < 1) {
        s.clean = Math.min(1, s.clean + 0.07);
        cleaned = true;
        if (s.clean >= 1) {
          note(1200, 0, 0.25, 0.12, 1800);
        }
      }
    }
    if (tool !== "sponge") {
      if (bathFx.current.length < 40 && Math.random() < 0.7) bathFx.current.push({ x: x + (Math.random() - 0.5) * 40, y: y + (Math.random() - 0.5) * 30, r: 4 + Math.random() * 6, born: t });
      if (cleaned && Math.random() < 0.12) note(300 + Math.random() * 200, 0, 0.06, 0.05);
      return;
    }
    if (b.bubbles.length < 40 && Math.random() < 0.8) {
      b.bubbles.push({ x: x + (Math.random() - 0.5) * 50, y: y + (Math.random() - 0.5) * 36, r: 5 + Math.random() * 9, born: t });
    }
    if (cleaned && Math.random() < 0.12) note(300 + Math.random() * 200, 0, 0.06, 0.05);
  };

  const checkBathDone = () => {
    const b = bath.current;
    if (b && b.doneAt < 0 && bathDone(b)) {
      b.doneAt = t;
      sparkleSound();
      say("All clean! Sparkly!", 1.5);
      if (!bathNudged.current) {
        bathNudged.current = true;
        nudge("bath", 2.6);
      }
    }
  };

  const down = (e: PointerEvent<SVGSVGElement>) => {
    startSound();
    const p = scenePoint(e);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (screen === "bath") {
      const b = bath.current;
      if (!b || b.doneAt >= 0) return;
      for (let i = b.things.length - 1; i >= 0; i--) {
        const th = b.things[i];
        if (!th.placed && Math.hypot(p.x - th.x, p.y - th.y) < 44) {
          carry.current = { kind: "thing", id: i, x: p.x, y: p.y, startX: p.x, startY: p.y, moved: false, ox: th.x - p.x, oy: th.y - p.y };
          note(520, 0, 0.1, 0.15, 760);
          return;
        }
      }
      for (const tl of bathTools(wide)) {
        if (Math.hypot(p.x - tl.x, p.y - tl.y) < 40) {
          bathTool.current = tl.id;
          carry.current = { kind: tl.id, id: 0, x: p.x, y: p.y, startX: p.x, startY: p.y, moved: false, ox: 0, oy: 0 };
          note(520, 0, 0.1, 0.15, 760);
          return;
        }
      }
      const bt = bathTool.current;
      carry.current = { kind: bt, id: 0, x: p.x, y: p.y, startX: p.x, startY: p.y, moved: false, ox: 0, oy: 0 };
      scrub(p.x, p.y, bt);
      return;
    }
    if (screen === "toys") {
      const w = toys.current;
      if (!w || w.doneAt >= 0) return;
      const pos = toolPos();
      for (let i = 0; i < pos.length; i++) {
        if (Math.hypot(p.x - pos[i].x, p.y - pos[i].y) < 48) {
          carry.current = { kind: "tool", id: i, x: p.x, y: p.y, startX: p.x, startY: p.y, moved: false, ox: 0, oy: 0 };
          note(520, 0, 0.1, 0.15, 760);
          return;
        }
      }
      return;
    }
    if (screen === "puzzle") {
      const pz = puzzle.current;
      if (!pz || pz.doneAt >= 0) return;
      const g = puzzleGeom(wide, pz.which);
      for (let i = pz.pieces.length - 1; i >= 0; i--) {
        const pc = pz.pieces[i];
        if (!pc.placed && Math.abs(p.x - pc.x) < g.pw / 2 + 8 && Math.abs(p.y - pc.y) < g.ph / 2 + 8) {
          carry.current = { kind: "piece", id: i, x: p.x, y: p.y, startX: p.x, startY: p.y, moved: false, ox: pc.x - p.x, oy: pc.y - p.y };
          note(520, 0, 0.1, 0.15, 760);
          return;
        }
      }
    }
  };

  const moving = (e: PointerEvent<SVGSVGElement>) => {
    const c = carry.current;
    if (!c) return;
    const p = scenePoint(e);
    c.x = p.x;
    c.y = p.y;
    if (Math.hypot(p.x - c.startX, p.y - c.startY) > 10) c.moved = true;
    if (c.kind === "sponge" || c.kind === "cloth" || c.kind === "mop") scrub(p.x, p.y, c.kind);
    if (c.kind === "thing" && bath.current) {
      const th = bath.current.things[c.id];
      th.x = p.x + c.ox;
      th.y = p.y + c.oy;
    }
    if (c.kind === "piece" && puzzle.current) {
      const pc = puzzle.current.pieces[c.id];
      pc.x = p.x + c.ox;
      pc.y = p.y + c.oy;
    }
  };

  const toyTarget = (toy: ToyState) => {
    if (toy.kind === "bear") return { x: toy.x + 20, y: toy.y - 6 };
    if (toy.kind === "bunny") return { x: toy.x + 16, y: toy.y - 40 };
    if (toy.kind === "car") return { x: toy.x + 34, y: toy.y + 24 };
    return { x: toy.x, y: toy.y + 22 };
  };

  const fixToy = (toy: ToyState) => {
    toy.fixed = true;
    toy.fixedAt = t;
    [784, 988, 1175].forEach((f, i) => note(f, i * 0.1, 0.28, 0.2));
    say("All better! Thank you!", 1.6);
    const w = toys.current;
    if (w && w.doneAt < 0 && w.toys.every((q) => q.fixed)) {
      w.doneAt = t + 0.8;
      [523, 659, 784, 1047].forEach((f, i) => note(f, 1.0 + i * 0.18, 0.32, 0.22));
    }
  };

  const up = (e: PointerEvent<SVGSVGElement>) => {
    const c = carry.current;
    carry.current = null;
    if (!c) return;
    const p = scenePoint(e);
    if (c.kind === "sponge" || c.kind === "cloth" || c.kind === "mop") {
      // A tap on a cleaning tool picks it; a tap elsewhere with it cleans the nearest dirt it can clean.
      if (!c.moved && bathTools(wide).some((tl) => Math.hypot(c.startX - tl.x, c.startY - tl.y) < 40)) {
        bathTool.current = c.kind;
        return;
      }
      if (!c.moved && bath.current) {
        const b = bath.current;
        let best: BathSpot | null = null;
        for (const sp of b.spots) if (sp.clean < 1 && toolCleans(c.kind, sp.surf) && (!best || Math.hypot(sp.x - p.x, sp.y - p.y) < Math.hypot(best.x - p.x, best.y - p.y))) best = sp;
        if (best && Math.hypot(best.x - p.x, best.y - p.y) < 90) {
          best.clean = 1;
          note(1200, 0, 0.25, 0.12, 1800);
        }
      }
      checkBathDone();
      return;
    }
    if (c.kind === "thing" && bath.current) {
      const b = bath.current;
      const th = b.things[c.id];
      if (!c.moved) {
        // tapped: put it away for her
        th.placed = true;
        th.x = th.tx;
        th.y = th.ty;
        note(700, 0, 0.18, 0.18, 1050);
      } else if (Math.hypot(th.x - th.tx, th.y - th.ty) < 80) {
        th.placed = true;
        th.x = th.tx;
        th.y = th.ty;
        note(700, 0, 0.18, 0.18, 1050);
      } else {
        th.x = th.sx;
        th.y = th.sy;
        note(400, 0, 0.12, 0.12, 320);
      }
      checkBathDone();
      return;
    }
    if (c.kind === "tool" && toys.current) {
      const w = toys.current;
      const tools = ["bandaid", "needle", "wheel", "gear"];
      const tool = tools[c.id];
      const toy = w.toys.find((q) => q.tool === tool);
      if (!toy) return;
      const tg = toyTarget(toy);
      if (!c.moved) {
        if (!toy.fixed) fixToy(toy);
        return;
      }
      if (!toy.fixed && Math.hypot(p.x - tg.x, p.y - tg.y) < 85) {
        fixToy(toy);
      } else {
        const other = w.toys.find((q) => Math.hypot(p.x - q.x, p.y - q.y) < 80);
        if (other && !other.fixed) note(420, 0, 0.14, 0.12, 360);
      }
      return;
    }
    if (c.kind === "piece" && puzzle.current) {
      const pz = puzzle.current;
      const g = puzzleGeom(wide, pz.which);
      const pc = pz.pieces[c.id];
      const tx = g.bx + pc.col * g.pw + g.pw / 2;
      const ty = g.by + pc.row * g.ph + g.ph / 2;
      const snap = () => {
        pc.placed = true;
        pc.x = tx;
        pc.y = ty;
        note(760, 0, 0.16, 0.18, 1140);
        if (pz.doneAt < 0 && pz.pieces.every((q) => q.placed)) {
          pz.doneAt = t;
          puzzleNext.current = (pz.which + 1) % PUZZLES.length;
          sparkleSound();
          say("You did it! Hooray!", 1.5);
        }
      };
      if (!c.moved) {
        snap();
        return;
      }
      if (Math.hypot(pc.x - tx, pc.y - ty) < 70) snap();
      else {
        pc.x = pc.hx;
        pc.y = pc.hy;
        note(400, 0, 0.12, 0.1, 330);
      }
    }
  };

  const toolPos = (): { x: number; y: number }[] =>
    wide
      ? [0, 1, 2, 3].map((i) => ({ x: 130 + i * 180, y: 338 }))
      : [0, 1, 2, 3].map((i) => ({ x: 62 + i * 92, y: 575 }));


  if (screen === "home") {
    const spots: { s: Screen; x: number; y: number }[] = wide
      ? [
          { s: "tea", x: 78, y: 118 },
          { s: "dress", x: 206, y: 118 },
          { s: "garden", x: 334, y: 118 },
          { s: "kitchen", x: 462, y: 118 },
          { s: "pets", x: 590, y: 118 },
          { s: "bath", x: 718, y: 118 },
          { s: "toys", x: 78, y: 286 },
          { s: "puzzle", x: 206, y: 286 },
          { s: "dishes", x: 334, y: 286 },
          { s: "pond", x: 462, y: 286 },
          { s: "bedroom", x: 590, y: 286 },
          { s: "sweep", x: 718, y: 286 },
        ]
      : [
          { s: "tea", x: 58, y: 112 },
          { s: "dress", x: 152, y: 112 },
          { s: "garden", x: 248, y: 112 },
          { s: "kitchen", x: 342, y: 112 },
          { s: "pets", x: 58, y: 300 },
          { s: "bath", x: 152, y: 300 },
          { s: "toys", x: 248, y: 300 },
          { s: "puzzle", x: 342, y: 300 },
          { s: "dishes", x: 58, y: 500 },
          { s: "pond", x: 152, y: 500 },
          { s: "bedroom", x: 248, y: 500 },
          { s: "sweep", x: 342, y: 500 },
        ];
    const R = wide ? 48 : 40;
    const icon = (s: Screen): ReactNode => {
      if (s === "tea")
        return (
          <g transform="scale(0.78)">
            <Teapot color="#FF7FAE" dark="#D94C82" />
          </g>
        );
      if (s === "garden")
        return (
          <g transform="scale(0.92)">
            <GardenGateIcon />
          </g>
        );
      if (s === "dress")
        return (
          <g transform="translate(0 -22) scale(0.30)">
            <DollBody look={look} wave={146} />
            <Face guest={doll} happy={true} chewing={false} blink={false} time={0} look={look} />
          </g>
        );
      if (s === "bath")
        return (
          <g transform="scale(0.78)" stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
            <path d="M -44 -8 L 44 -8 Q 44 26 20 30 L -20 30 Q -44 26 -44 -8 Z" fill="#FFFFFF" />
            <path d="M -44 -8 L -44 -20 Q -44 -28 -36 -28" fill="none" />
            <path d="M -20 30 L -24 38 M 20 30 L 24 38" />
            <circle cx={-20} cy={-22} r={9} fill="#FFFFFF" stroke="#BFE0F5" />
            <circle cx={2} cy={-32} r={12} fill="#FFFFFF" stroke="#BFE0F5" />
            <circle cx={24} cy={-20} r={7} fill="#FFFFFF" stroke="#BFE0F5" />
            <g transform="translate(16 6) scale(0.7)">
              <BathThingArt id="duck" />
            </g>
          </g>
        );
      if (s === "toys")
        return (
          <g transform="translate(0 10) scale(0.62)">
            <Teddy fixed={true} t={t} />
          </g>
        );
      if (s === "pets") return <g transform="scale(0.82)"><PetsIcon /></g>;
      if (s === "kitchen") return <g transform="translate(0 6) scale(0.72)"><StoveIcon /></g>;
      if (s === "dishes") return <g transform="translate(0 6) scale(0.72)"><DishesIcon /></g>;
      if (s === "pond") return <g transform="scale(0.82)"><PondIcon /></g>;
      if (s === "bedroom") return <g transform="scale(0.92)"><BedIcon /></g>;
      if (s === "sweep") return <g transform="scale(0.92)"><BroomArt /></g>;
      return (
        <g transform="scale(0.78)" stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
          <path d="M -36 -36 L -4 -36 Q -4 -50 8 -50 Q 20 -50 20 -36 L 36 -36 L 36 -4 Q 50 -4 50 8 Q 50 20 36 20 L 36 36 L -36 36 Z" fill="#B79CF2" />
          <path d="M 0 -30 L 0 30" stroke="#9B7BE0" />
          <circle cx={-16} cy={-12} r={7} fill="#FFD3E3" stroke="none" />
          <path d={STAR} transform="translate(14 14) scale(0.8)" fill="#FFC94D" stroke="none" />
        </g>
      );
    };
    const fills: Record<string, string> = { tea: "#FFE0EC", dress: "#EDE6FF", bath: "#DDF3FF", toys: "#FFF0CC", puzzle: "#DFF5E4", garden: "#DDF5D0", pets: "#FFE8CC", dishes: "#DDF0FF", kitchen: "#FFE3D0", pond: "#D4F1FF", bedroom: "#FFE6F2", sweep: "#FFF4D6" };
    return (
      <div style={wrapStyle}>
        <svg viewBox={"0 0 " + W + " " + H} role="application" aria-label="Sunni's Tea Party. Pick a game: tea party, dress up, garden, kitchen, pets, bathroom, toy hospital, puzzles, dishes, pond, bedroom, or sweep." style={svgStyle}>
          <defs>
            <clipPath id="homeBtnClip" clipPathUnits="userSpaceOnUse">
              <circle r={R - 6} />
            </clipPath>
          </defs>
          <rect width={W} height={H} fill="#FFF3E6" />
          {Array.from({ length: 40 }, (_, i) => (
            <path key={i} d={i % 2 ? HEART : STAR} transform={"translate(" + (((i * 83) % W) + 8) + " " + (((i * 47) % H) + 10) + ") scale(0.55)"} fill={i % 2 ? "#FFE0D2" : "#FFE6B8"} />
          ))}
          {spots.map((q, i) => (
            <g
              key={q.s}
              data-home={q.s}
              role="button"
              aria-label={q.s}
              transform={"translate(" + q.x + " " + (q.y + Math.sin(t * 2 + i) * 3) + ")"}
              onPointerDown={() => go(q.s)}
              style={{ cursor: "pointer" }}
            >
              <circle r={R + 10} fill="transparent" />
              <circle r={R} cy={6} fill="#F0C9A8" />
              <circle r={R} fill={fills[q.s]} stroke="#FFFFFF" strokeWidth={7} />
              <circle r={R} fill="none" stroke="#F2B48C" strokeWidth={3} />
              <g clipPath="url(#homeBtnClip)" transform={"scale(" + R / 78 + ")"}>{icon(q.s)}</g>
            </g>
          ))}
          {muteBtn(W - 30, 30)}
        {nudgeRef.current && t - nudgeRef.current.at < 6 && t >= nudgeRef.current.at && (
          <g data-nudge={nudgeRef.current.kind} transform={"translate(" + W / 2 + " " + (screen === "tea" ? (wide ? 150 : 300) : H / 2) + ") scale(" + (wide ? 0.9 : 1) + ")"} pointerEvents="none">
            <rect x={-180} y={-62} width={360} height={124} rx={34} fill="#FFFFFF" fillOpacity={0.95} stroke="#FF5C8D" strokeWidth={5} />
            <g transform="translate(-124 8)"><GrownUpArt /></g>
            <g transform="translate(-72 8)"><KidArt /></g>
            <g transform="translate(-8 0)">
              <path d={HEART} transform="scale(1.3)" fill="#FF8FB8" stroke="#E85C8A" strokeWidth={2} />
            </g>
            <circle cx={92} cy={0} r={44} fill="#FFF3E6" stroke="#F2B48C" strokeWidth={3} />
            <NudgeIcon kind={nudgeRef.current.kind} />
            <g transform="translate(92 -44) scale(0.9)">
              <circle r={15} fill="#5FB35A" stroke="#FFFFFF" strokeWidth={3} />
              <path d="M -7 1 L -2 6 L 8 -5" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        )}
        </svg>
      </div>
    );
  }

  if (screen === "dress" && daisyWeave) {
    const spots = wide ? DAISY_SPOTS_WIDE : DAISY_SPOTS_TALL;
    const linked = daisyPicked.filter(Boolean).length;
    const chainY = wide ? 250 : 430;
    const joinReady = linked >= DAISY_NEED;
    return (
      <div style={wrapStyle}>
        <svg
          viewBox={"0 0 " + W + " " + H}
          role="application"
          aria-label="Make a daisy chain. Tap daisies to weave them, then join the chain into a flower crown."
          data-screen="daisy"
          data-daisy-linked={linked}
          style={svgStyle}
        >
          <rect width={W} height={H} fill="#DDF6C8" />
          <ellipse cx={W / 2} cy={H - 20} rx={W * 0.55} ry={36} fill="#B7E39A" />
          {spots.map((spot, i) =>
            daisyPicked[i] ? null : (
              <g
                key={i}
                data-daisy-pick={i}
                role="button"
                aria-label="daisy"
                transform={"translate(" + spot.x + " " + spot.y + ")"}
                onPointerDown={() => {
                  startSound();
                  const next = daisyPicked.slice();
                  next[i] = true;
                  setDaisyPicked(next);
                  note(640 + i * 30, 0, 0.12, 0.16, 920);
                }}
                style={{ cursor: "pointer" }}
              >
                <circle r={34} fill="transparent" />
                <path d="M 0 28 L 0 8" stroke="#4F8F3E" strokeWidth={4} strokeLinecap="round" />
                <g transform="translate(0 -6) scale(1.7)">
                  <DaisyBloom />
                </g>
              </g>
            )
          )}
          <g data-daisy-chain={linked} transform={"translate(" + W / 2 + " " + chainY + ")"}>
            {Array.from({ length: linked }, (_, i) => {
              const x = (i - (linked - 1) / 2) * (wide ? 46 : 40);
              return (
                <g key={i}>
                  {i > 0 && <path d={"M " + (x - (wide ? 46 : 40) + 16) + " 10 Q " + (x - (wide ? 23 : 20)) + " 22 " + (x - 16) + " 10"} fill="none" stroke="#4F8F3E" strokeWidth={4} />}
                  <g transform={"translate(" + x + " 0) scale(1.35)"}>
                    <DaisyBloom />
                  </g>
                </g>
              );
            })}
          </g>
          {joinReady && (
            <g
              data-daisy-join="1"
              role="button"
              aria-label="Make a flower crown"
              transform={"translate(" + W / 2 + " " + (wide ? 330 : 540) + ")"}
              onPointerDown={() => {
                startSound();
                setLook({ ...look, daisyCrown: 1, head: 4 });
                setDaisyWeave(false);
                setCrownMenu(false);
                twirlAt.current = time.current;
                sparkleSound();
              }}
              style={{ cursor: "pointer" }}
            >
              <circle r={42} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={5} />
              <g transform="translate(0 4) scale(1.15)">
                <Headwear kind={4} />
              </g>
            </g>
          )}
          {linked > 0 && joinReady && <Sparkles x={W / 2} y={chainY} t={t} n={8} spread={70} />}
          <g
            data-go="dress"
            role="button"
            aria-label="Back to dress up"
            transform={"translate(" + (W - 46) + " " + 46 + ")"}
            onPointerDown={() => {
              startSound();
              setDaisyWeave(false);
            }}
            style={{ cursor: "pointer" }}
          >
            <circle r={28} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={4} />
            <g transform="translate(0 -8) scale(0.22)">
              <DollBody look={look} wave={0} />
              <Face guest={doll} happy={true} chewing={false} blink={false} time={0} look={look} />
            </g>
          </g>
          {homeBtn(38, 38, 27)}
          {muteBtn(W - 30, wide ? 100 : 110)}
        </svg>
      </div>
    );
  }

  if (screen === "dress") {
    const since = t - twirlAt.current;
    const pop = since < 0.5 ? 1 + 0.06 * Math.sin((since / 0.5) * Math.PI) : 1;
    const glad = since < 1.4;
    const trayX = wide ? 400 : 0;
    const trayY = wide ? 0 : 420;
    const count = part === "head" && look.daisyCrown ? 5 : PART_COUNT[part];
    const rolePos = (i: number) => (wide ? { x: trayX + 50 + i * 75, y: 48 } : { x: 44 + i * 78, y: trayY + 36 });
    const clothY = wide ? 118 : trayY + 86;
    const lookY = wide ? 168 : trayY + 132;
    const choiceY = wide ? 248 : trayY + 188;
    const partOn = (p: Part, k: number) => (p === "purse" ? (look.purse < 0 ? k === 5 : look.purse === k) : look[p] === k);
    const tabIcon = (p: Part) => {
      if (p === "shirt") return <g transform="scale(1.15)"><ShirtIcon kind={Math.max(0, look.shirt)} /></g>;
      if (p === "pants") return <g transform="scale(1.15)"><PantsIcon kind={Math.max(0, look.pants)} /></g>;
      if (p === "dress") return <g transform="scale(1.15)"><DressIcon kind={Math.max(0, look.dress)} /></g>;
      if (p === "purse") return <g transform="scale(1.05)"><PurseArt kind={look.purse < 0 ? 0 : look.purse} /></g>;
      return partArt(p, Math.max(0, look[p]));
    };
    return (
      <div style={wrapStyle}>
        <svg
          viewBox={"0 0 " + W + " " + H}
          role="application"
          aria-label="Dress up the doll. Pick a role, then shirts, pants, dresses, purses, hair, hats, glasses and shoes. Tap the crown to decorate it."
          data-screen="dress"
          data-head={look.head}
          data-crown-color={look.crownColor}
          data-crown-pattern={look.crownPattern}
          data-jewel-style={look.jewelStyle}
          data-jewel-color={look.jewelColor}
          data-daisy-crown={look.daisyCrown}
          data-crown-menu={crownMenu ? "yes" : "no"}
          style={svgStyle}
        >
          <defs>
            <clipPath id="dressChoiceClip" clipPathUnits="userSpaceOnUse">
              <circle r={28} />
            </clipPath>
            <clipPath id="dressTabClip" clipPathUnits="userSpaceOnUse">
              <circle r={22} />
            </clipPath>
          </defs>
          <rect width={W} height={H} fill="#EDE6FF" />
          {Array.from({ length: 30 }, (_, i) => (
            <path key={i} d={HEART} transform={"translate(" + (((i * 83) % W) + 8) + " " + (((i * 47) % 400) + 12) + ") scale(0.6)"} fill="#DCD0FA" />
          ))}
          <ellipse cx={wide ? 200 : 168} cy={wide ? 352 : 392} rx={150} ry={26} fill="#FFC4D8" stroke="#F29DBB" strokeWidth={3} />
          <g
            data-doll="dress"
            data-shirt={look.shirt}
            data-pants={look.pants}
            data-dress={look.dress}
            data-purse={look.purse}
            data-head={look.head}
            transform={"translate(" + (wide ? 200 : 168) + " " + (wide ? 108 : 124) + ") scale(" + ((wide ? 1.55 : 1.32) * pop) + ")"}
            onPointerDown={() => {
              startSound();
              if (crownMenu) setCrownMenu(false);
              twirlAt.current = time.current;
              for (let i = 0; i < 4; i++) note(670 + i * 25, i * 0.1, 0.09, 0.14, 900);
            }}
            style={{ cursor: "pointer" }}
          >
            {(look.hair === 1 || look.hair === 4) && (
              <g stroke={INK} strokeWidth={2.5}>
                <HairBack style={look.hair} />
              </g>
            )}
            <DollBody look={look} wave={glad ? Math.sin(t * 12) * 14 : 0} />
            <g transform={"rotate(" + Math.sin(t * 1.6) * 2 + ")"}>
              <Face guest={doll} happy={glad} chewing={false} blink={t % 3.7 < 0.14} time={t} look={look} paint={makeup.current} />
              {!hairNeat.current && (
                <g stroke={HAIRS[look.hair]} strokeWidth={3} strokeLinecap="round" fill="none" data-messy-hair="1">
                  <path d="M -28 -28 Q -40 -8 -30 10" />
                  <path d="M 26 -30 Q 42 -6 32 12" />
                  <path d="M -8 -36 Q 0 -48 10 -34" />
                </g>
              )}
            </g>
            {(look.head === 1 || look.head === 4) && (
              <g
                data-crown-hit="1"
                transform="translate(0 -37)"
                onPointerDown={(e: PointerEvent<SVGGElement>) => {
                  e.stopPropagation();
                  startSound();
                  setCrownMenu(!crownMenu);
                  note(740, 0, 0.12, 0.16, 980);
                }}
                style={{ cursor: "pointer" }}
              >
                <circle r={28} fill="transparent" />
                {!crownMenu && <circle r={24} fill="none" stroke="#FFF3B8" strokeWidth={2.4} opacity={0.45 + 0.35 * Math.sin(t * 4)} />}
              </g>
            )}
          </g>

          <rect x={trayX} y={trayY} width={W - trayX} height={H - trayY} fill="#FFD9A8" />
          {crownMenu && (look.head === 1 || look.head === 4) ? (
            <g data-crown-menu="1">
              {CROWN_COLORS.map((c, i) => (
                <g
                  key={"cc" + i}
                  data-crown-color={i}
                  role="button"
                  aria-label={"crown color " + (i + 1)}
                  transform={"translate(" + (trayX + (wide ? 70 + i * 86 : 52 + i * 78)) + " " + (wide ? 58 : trayY + 30) + ")"}
                  onPointerDown={() => decorateCrown({ crownColor: i })}
                  style={{ cursor: "pointer" }}
                >
                  <circle r={wide ? 28 : 25} fill={c} stroke={look.crownColor === i && look.head === 1 ? "#FF5C8D" : INK} strokeWidth={look.crownColor === i && look.head === 1 ? 4 : 2.5} />
                </g>
              ))}
              {[0, 1, 2, 3].map((i) => (
                <g
                  key={"cp" + i}
                  data-crown-pattern={i}
                  role="button"
                  aria-label={"crown pattern " + (i + 1)}
                  transform={"translate(" + (trayX + (wide ? 70 + i * 86 : 52 + i * 78)) + " " + (wide ? 128 : trayY + 86) + ")"}
                  onPointerDown={() => decorateCrown({ crownPattern: i })}
                  style={{ cursor: "pointer" }}
                >
                  <circle r={wide ? 28 : 25} fill={look.crownPattern === i && look.head === 1 ? "#FFE0EC" : "#FFFFFF"} stroke={look.crownPattern === i && look.head === 1 ? "#FF5C8D" : "#EBD3B4"} strokeWidth={look.crownPattern === i && look.head === 1 ? 4 : 2} />
                  <g transform="translate(0 4) scale(0.72)">
                    <Headwear kind={1} look={{ ...look, crownPattern: i, head: 1 }} />
                  </g>
                </g>
              ))}
              {[0, 1, 2, 3].map((i) => (
                <g
                  key={"js" + i}
                  data-jewel-style={i}
                  role="button"
                  aria-label={"jewel style " + (i + 1)}
                  transform={"translate(" + (trayX + (wide ? 70 + i * 86 : 52 + i * 78)) + " " + (wide ? 198 : trayY + 142) + ")"}
                  onPointerDown={() => decorateCrown({ jewelStyle: i })}
                  style={{ cursor: "pointer" }}
                >
                  <circle r={wide ? 28 : 25} fill={look.jewelStyle === i && look.head === 1 ? "#FFE0EC" : "#FFFFFF"} stroke={look.jewelStyle === i && look.head === 1 ? "#FF5C8D" : "#EBD3B4"} strokeWidth={look.jewelStyle === i && look.head === 1 ? 4 : 2} />
                  <g transform="scale(1.7)">
                    <Jewel style={i} color={JEWEL_COLORS[look.jewelColor] || JEWEL_COLORS[0]} r={7} />
                  </g>
                </g>
              ))}
              {JEWEL_COLORS.map((c, i) => (
                <g
                  key={"jc" + i}
                  data-jewel-color={i}
                  role="button"
                  aria-label={"jewel color " + (i + 1)}
                  transform={"translate(" + (trayX + (wide ? 52 + i * 70 : 40 + i * 64)) + " " + (wide ? 272 : trayY + 198) + ")"}
                  onPointerDown={() => decorateCrown({ jewelColor: i })}
                  style={{ cursor: "pointer" }}
                >
                  <circle r={wide ? 26 : 25} fill={c} stroke={look.jewelColor === i && look.head === 1 ? "#FF5C8D" : INK} strokeWidth={look.jewelColor === i && look.head === 1 ? 4 : 2.5} />
                </g>
              ))}
              <g
                data-daisy-start="1"
                role="button"
                aria-label="Make a daisy chain flower crown"
                transform={"translate(" + (trayX + (wide ? 340 : 328)) + " " + (wide ? 272 : trayY + 198) + ")"}
                onPointerDown={() => {
                  startSound();
                  setDaisyPicked([false, false, false, false, false, false]);
                  setDaisyWeave(true);
                  setCrownMenu(false);
                  note(660, 0, 0.14, 0.16, 920);
                }}
                style={{ cursor: "pointer" }}
              >
                <circle r={28} fill="#FFFFFF" stroke="#5FB35A" strokeWidth={4} />
                <g transform="translate(0 -2) scale(1.35)">
                  <DaisyBloom />
                </g>
              </g>
            </g>
          ) : (
            <>
          {ROLE_NAMES.map((name, i) => {
            const rp = rolePos(i);
            const on = look.role === i;
            return (
              <g
                key={name}
                data-role={i}
                role="button"
                aria-label={name}
                transform={"translate(" + rp.x + " " + rp.y + ")"}
                onPointerDown={() => pickRole(i)}
                style={{ cursor: "pointer" }}
              >
                <circle r={on ? 34 : 31} fill={on ? "#FFFFFF" : "#FFE9CC"} stroke={on ? "#8E63D9" : "#E0AC72"} strokeWidth={on ? 4 : 2} />
                <g transform="scale(0.95)">
                  <RoleIcon role={i} />
                </g>
              </g>
            );
          })}
          {CLOTH_PARTS.map((p, i) => (
            <g
              key={p}
              data-part={p}
              role="button"
              aria-label={p}
              transform={"translate(" + (trayX + 58 + i * 90) + " " + clothY + ")"}
              onPointerDown={() => {
                startSound();
                setPart(p);
                note(520 + i * 40, 0, 0.1, 0.14);
              }}
              style={{ cursor: "pointer" }}
            >
              <circle r={26} fill={p === part ? "#FFFFFF" : "#FFE9CC"} stroke={p === part ? "#FF5C8D" : "#E0AC72"} strokeWidth={p === part ? 4 : 2} />
              <g clipPath="url(#dressTabClip)">{tabIcon(p)}</g>
            </g>
          ))}
          {LOOK_PARTS.map((p, i) => (
            <g
              key={p}
              data-part={p}
              role="button"
              aria-label={p}
              transform={"translate(" + (trayX + 48 + i * 74) + " " + lookY + ")"}
              onPointerDown={() => {
                startSound();
                setPart(p);
                note(520 + i * 40, 0, 0.1, 0.14);
              }}
              style={{ cursor: "pointer" }}
            >
              <circle r={24} fill={p === part ? "#FFFFFF" : "#FFE9CC"} stroke={p === part ? "#FF5C8D" : "#E0AC72"} strokeWidth={p === part ? 4 : 2} />
              <g clipPath="url(#dressTabClip)" transform="scale(0.7)">{tabIcon(p)}</g>
            </g>
          ))}
          <rect x={trayX + 12} y={choiceY - 42} width={376} height={84} rx={24} fill="#FFF6EC" />
          {Array.from({ length: count }, (_, k) => (
            <g
              key={look.role + part + k}
              data-choice={k}
              role="button"
              aria-label={part + " " + (k + 1)}
              transform={"translate(" + (trayX + 200 + (k - (count - 1) / 2) * (count > 5 ? 58 : 70)) + " " + choiceY + ")"}
              onPointerDown={() => wear(part, k)}
              style={{ cursor: "pointer" }}
            >
              <circle r={count > 5 ? 28 : 31} fill={partOn(part, k) ? "#FFE0EC" : "#FFFFFF"} stroke={partOn(part, k) ? "#FF5C8D" : "#EBD3B4"} strokeWidth={partOn(part, k) ? 4 : 2} />
              <g clipPath="url(#dressChoiceClip)">{partArt(part, k)}</g>
            </g>
          ))}
            </>
          )}

          <g
            data-go="tea"
            role="button"
            aria-label="Go to the tea party"
            transform={"translate(" + (wide ? 712 : 348) + " " + (wide ? 342 : 56) + ") scale(" + (1 + 0.05 * Math.sin(t * 4)) + ")"}
            onPointerDown={() => go("tea")}
            style={{ cursor: "pointer" }}
          >
            <circle r={42} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={5} />
            <g transform="translate(0 3) scale(0.74)">
              <Teapot color="#FF7FAE" dark="#D94C82" />
            </g>
          </g>
          <g data-go="comb" role="button" aria-label="Comb the doll's hair" transform={"translate(" + (wide ? 520 : 332) + " " + (wide ? 352 : 128) + ")"} onPointerDown={() => go("comb")} style={{ cursor: "pointer" }}>
            <circle r={28} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={4} />
            <g transform="scale(0.7)"><CombArt /></g>
          </g>
          <g data-go="makeup" role="button" aria-label="Doll makeup vanity" transform={"translate(" + (wide ? 590 : 332) + " " + (wide ? 352 : 196) + ")"} onPointerDown={() => go("makeup")} style={{ cursor: "pointer" }}>
            <circle r={28} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={4} />
            <circle cy={2} r={10} fill="#FF8FB1" />
            <circle cx={-8} cy={-6} r={4} fill="#C7B0F5" />
            <circle cx={8} cy={-6} r={4} fill="#9CC9F5" />
          </g>
          {homeBtn(wide ? 440 : 46, wide ? 352 : 50, 28)}
        {nudgeRef.current && t - nudgeRef.current.at < 6 && t >= nudgeRef.current.at && (
          <g data-nudge={nudgeRef.current.kind} transform={"translate(" + W / 2 + " " + (screen === "tea" ? (wide ? 150 : 300) : H / 2) + ") scale(" + (wide ? 0.9 : 1) + ")"} pointerEvents="none">
            <rect x={-180} y={-62} width={360} height={124} rx={34} fill="#FFFFFF" fillOpacity={0.95} stroke="#FF5C8D" strokeWidth={5} />
            <g transform="translate(-124 8)"><GrownUpArt /></g>
            <g transform="translate(-72 8)"><KidArt /></g>
            <g transform="translate(-8 0)">
              <path d={HEART} transform="scale(1.3)" fill="#FF8FB8" stroke="#E85C8A" strokeWidth={2} />
            </g>
            <circle cx={92} cy={0} r={44} fill="#FFF3E6" stroke="#F2B48C" strokeWidth={3} />
            <NudgeIcon kind={nudgeRef.current.kind} />
            <g transform="translate(92 -44) scale(0.9)">
              <circle r={15} fill="#5FB35A" stroke="#FFFFFF" strokeWidth={3} />
              <path d="M -7 1 L -2 6 L 8 -5" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        )}
        </svg>
      </div>
    );
  }

  if (screen === "bath") {
    if (!bath.current) bath.current = makeBath(wide);
    const b = bath.current;
    const c = carry.current;
    const sponge = wide ? { x: 560, y: 372 } : { x: 348, y: 560 };
    const done = b.doneAt >= 0;
    const tile = (x0: number, y0: number, w: number, h: number, key: string) => (
      <g key={key}>
        <rect x={x0} y={y0} width={w} height={h} fill="#DDF3FF" />
        {Array.from({ length: Math.ceil(w / 40) * Math.ceil(h / 40) }, (_, i) => {
          const cx = x0 + (i % Math.ceil(w / 40)) * 40;
          const cy = y0 + Math.floor(i / Math.ceil(w / 40)) * 40;
          return <rect key={i} x={cx + 1} y={cy + 1} width={38} height={38} rx={4} fill="#EAF8FF" stroke="#C9E6F7" strokeWidth={1.5} />;
        })}
      </g>
    );
    const dirt = (surf: number) =>
      b.spots
        .filter((s) => s.surf === surf && s.clean < 1)
        .map((s, i) => (
          <g key={i} transform={"translate(" + s.x + " " + s.y + ") rotate(" + s.rot + ")"} opacity={0.85 * (1 - s.clean)} pointerEvents="none">
            <ellipse rx={s.rx} ry={s.ry} fill="#9C7A55" />
            <ellipse cx={s.rx * 0.6} cy={-s.ry * 0.4} rx={s.rx * 0.5} ry={s.ry * 0.5} fill="#8A6844" />
            <ellipse cx={-s.rx * 0.5} cy={s.ry * 0.3} rx={s.rx * 0.4} ry={s.ry * 0.45} fill="#7A5A3A" />
          </g>
        ));
    const mirror = wide ? { x: 535, y: 26, w: 160, h: 150 } : { x: 190, y: 24, w: 180, h: 150 };
    const sink = wide ? { x: 520, y: 204 } : { x: 176, y: 206 };
    const tub = wide ? { x: 40, y: 206, w: 440 } : { x: 24, y: 330, w: 352 };
    const floorY = wide ? 330 : 520;
    const targetRing = (th: BathThing) =>
      !th.placed && (
        <g pointerEvents="none">
          <circle cx={th.tx} cy={th.ty} r={34 + 3 * Math.sin(t * 4)} fill="#FFFFFF" fillOpacity={0.35} stroke="#7CC4F0" strokeWidth={3} strokeDasharray="8 7" />
          <g transform={"translate(" + th.tx + " " + th.ty + ")"} opacity={0.28}>
            <BathThingArt id={th.id} />
          </g>
        </g>
      );
    return (
      <div style={wrapStyle}>
        <svg
          viewBox={"0 0 " + W + " " + H}
          role="application"
          aria-label="Bathroom. Scrub the dirt with the sponge and put things away."
          style={svgStyle}
          onPointerDown={down}
          onPointerMove={moving}
          onPointerUp={up}
          onPointerCancel={() => {
            carry.current = null;
          }}
        >
          <defs>
            <clipPath id="tubclip">
              <path d={"M " + (tub.x + 22) + " " + (tub.y + 36) + " L " + (tub.x + tub.w - 22) + " " + (tub.y + 36) + " L " + (tub.x + tub.w - 34) + " " + (tub.y + 104) + " Q " + (tub.x + tub.w / 2) + " " + (tub.y + 118) + " " + (tub.x + 34) + " " + (tub.y + 104) + " Z"} />
            </clipPath>
            <clipPath id="mirrorclip">
              <rect x={mirror.x + 12} y={mirror.y + 12} width={mirror.w - 24} height={mirror.h - 24} rx={18} />
            </clipPath>
          </defs>
          {tile(0, 0, W, floorY, "wall")}
          <rect y={floorY} width={W} height={H - floorY} fill="#FBE3F0" />
          {Array.from({ length: Math.ceil(W / 50) }, (_, i) => (
            <path key={i} d={"M " + i * 50 + " " + floorY + " L " + i * 50 + " " + H} stroke="#F3CFE2" strokeWidth={2} />
          ))}
          <path d={"M 0 " + floorY + " L " + W + " " + floorY} stroke="#E7B4CE" strokeWidth={4} />
          {dirt(3)}

          {/* toilet (v1.2.0) */}
          <g data-toilet="1" transform={"translate(" + toiletPos(wide).x + " " + toiletPos(wide).y + ")"}>
            <ToiletArt />
          </g>
          {dirt(4)}

          {/* towel rail */}
          {!wide && (
            <g stroke={INK} strokeWidth={3} strokeLinecap="round">
              <path d="M 36 150 L 116 150" stroke="#B9C6DE" strokeWidth={6} />
            </g>
          )}
          {wide && (
            <g stroke="#B9C6DE" strokeWidth={6} strokeLinecap="round">
              <path d="M 216 76 L 308 76" />
            </g>
          )}

          {/* mirror */}
          <g stroke={INK} strokeWidth={3} strokeLinejoin="round">
            <rect x={mirror.x} y={mirror.y} width={mirror.w} height={mirror.h} rx={26} fill="#FFFFFF" />
            <rect x={mirror.x + 12} y={mirror.y + 12} width={mirror.w - 24} height={mirror.h - 24} rx={18} fill="#DDF3FF" />
            <path d={"M " + (mirror.x + 30) + " " + (mirror.y + mirror.h - 40) + " L " + (mirror.x + 70) + " " + (mirror.y + 30) + " L " + (mirror.x + 90) + " " + (mirror.y + 60)} fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" />
          </g>
          <g clipPath="url(#mirrorclip)">{dirt(0)}</g>

          {/* sink */}
          <g stroke={INK} strokeWidth={3} strokeLinejoin="round">
            <path d={"M " + (sink.x + 84) + " " + (sink.y + 4) + " L " + (sink.x + 84) + " " + (sink.y - 22) + " Q " + (sink.x + 84) + " " + (sink.y - 32) + " " + (sink.x + 72) + " " + (sink.y - 30)} fill="none" stroke="#9FB3CC" strokeWidth={7} />
            <path d={"M " + (sink.x + 4) + " " + (sink.y) + " L " + (sink.x + 164) + " " + sink.y + " Q " + (sink.x + 160) + " " + (sink.y + 50) + " " + (sink.x + 130) + " " + (sink.y + 52) + " L " + (sink.x + 38) + " " + (sink.y + 52) + " Q " + (sink.x + 8) + " " + (sink.y + 50) + " " + (sink.x + 4) + " " + sink.y + " Z"} fill="#FFFFFF" />
            <ellipse cx={sink.x + 84} cy={sink.y + 2} rx={66} ry={12} fill="#EAF8FF" />
            <path d={"M " + (sink.x + 66) + " " + (sink.y + 52) + " L " + (sink.x + 62) + " " + (sink.y + 104) + " L " + (sink.x + 106) + " " + (sink.y + 104) + " L " + (sink.x + 102) + " " + (sink.y + 52)} fill="#FFFFFF" />
          </g>
          {dirt(1)}

          {/* tub */}
          <g stroke={INK} strokeWidth={3} strokeLinejoin="round">
            <path d={"M " + (tub.x + 50) + " " + (tub.y + 100) + " L " + (tub.x + 42) + " " + (tub.y + 126) + " M " + (tub.x + tub.w - 50) + " " + (tub.y + 100) + " L " + (tub.x + tub.w - 42) + " " + (tub.y + 126)} strokeWidth={6} />
            <path d={"M " + (tub.x + 14) + " " + (tub.y + 30) + " Q " + (tub.x + 4) + " " + (tub.y + 112) + " " + (tub.x + 60) + " " + (tub.y + 118) + " L " + (tub.x + tub.w - 60) + " " + (tub.y + 118) + " Q " + (tub.x + tub.w - 4) + " " + (tub.y + 112) + " " + (tub.x + tub.w - 14) + " " + (tub.y + 30) + " Z"} fill="#FFFFFF" />
            <path d={"M " + (tub.x + 22) + " " + (tub.y + 36) + " L " + (tub.x + tub.w - 22) + " " + (tub.y + 36) + " L " + (tub.x + tub.w - 34) + " " + (tub.y + 104) + " Q " + (tub.x + tub.w / 2) + " " + (tub.y + 118) + " " + (tub.x + 34) + " " + (tub.y + 104) + " Z"} fill="#CFEAFA" stroke="none" />
            <rect x={tub.x} y={tub.y + 18} width={tub.w} height={20} rx={10} fill="#FFFFFF" />
            <path d={"M " + (tub.x + tub.w - 40) + " " + (tub.y + 18) + " L " + (tub.x + tub.w - 40) + " " + (tub.y - 6) + " Q " + (tub.x + tub.w - 40) + " " + (tub.y - 18) + " " + (tub.x + tub.w - 54) + " " + (tub.y - 16)} fill="none" stroke="#9FB3CC" strokeWidth={7} />
          </g>
          <g clipPath="url(#tubclip)">{dirt(2)}</g>

          {b.things.map((th) => <Fragment key={th.id}>{targetRing(th)}</Fragment>)}
          {b.things.map((th, i) => (
            <g
              key={th.id}
              data-thing={th.id}
              transform={"translate(" + th.x + " " + th.y + ") scale(" + (c && c.kind === "thing" && c.id === i ? 1.12 : 1) + ")"}
              style={{ cursor: "grab" }}
            >
              <circle r={40} fill="transparent" />
              <BathThingArt id={th.id} />
            </g>
          ))}

          {b.bubbles
            .filter((bb) => t - bb.born < 1.3)
            .map((bb, i) => {
              const age = t - bb.born;
              return <circle key={i} cx={bb.x + Math.sin(age * 5 + i) * 4} cy={bb.y - age * 26} r={bb.r * (1 - age * 0.3)} fill="#FFFFFF" fillOpacity={0.55 * (1 - age / 1.3)} stroke="#BFE0F5" strokeWidth={2} pointerEvents="none" />;
            })}

          {!done && (
            <g data-btools="1">
              {bathTools(wide).map((tl) => {
                const held = c !== null && c.kind === tl.id && Math.hypot(c.x - tl.x, c.y - tl.y) > 12;
                const on = bathTool.current === tl.id;
                return (
                  <g key={tl.id} data-btool={tl.id} transform={"translate(" + tl.x + " " + tl.y + ")"} opacity={held ? 0.3 : 1}>
                    <circle r={36} cy={3} fill="#F0C9A8" />
                    <circle r={34} fill="#FFFFFF" stroke={on ? "#FF5C8D" : "#F2B48C"} strokeWidth={on ? 5 : 3} />
                    <g transform="scale(0.72)">{tl.id === "sponge" ? <SpongeArt /> : tl.id === "cloth" ? <ClothArt /> : <MopArt />}</g>
                  </g>
                );
              })}
            </g>
          )}
          {bathFx.current
            .filter((bb) => t - bb.born < 1.0)
            .map((bb, i) => {
              const age = t - bb.born;
              return <path key={"fx" + i} d={SPARK} transform={"translate(" + bb.x + " " + (bb.y - age * 18) + ") scale(0.45)"} fill="#FFFFFF" opacity={0.9 * (1 - age)} pointerEvents="none" />;
            })}

          {!done && c && (c.kind === "sponge" || c.kind === "cloth" || c.kind === "mop") && (
            <g
              data-sponge="1"
              transform={"translate(" + (c ? c.x : sponge.x) + " " + (c ? c.y : sponge.y) + ") rotate(-12) scale(1.05)"}
              pointerEvents="none"
            >
              {c && c.kind === "cloth" ? <ClothArt /> : c && c.kind === "mop" ? <MopArt /> : bathTool.current === "sponge" || !c ? <SpongeArt /> : bathTool.current === "cloth" ? <ClothArt /> : <MopArt />}
            </g>
          )}


          {done && (
            <g pointerEvents="none">
              <Sparkles x={mirror.x + mirror.w / 2} y={mirror.y + mirror.h / 2} t={t} n={8} spread={70} />
              <Sparkles x={sink.x + 84} y={sink.y + 20} t={t + 0.4} n={7} spread={70} />
              <Sparkles x={tub.x + tub.w / 2} y={tub.y + 60} t={t + 0.8} n={10} spread={120} />
              <Sparkles x={toiletPos(wide).x} y={toiletPos(wide).y - 10} t={t + 1.2} n={6} spread={50} />
            </g>
          )}
          {done && t - b.doneAt > 3.2 && (
            <g
              data-again="bath"
              role="button"
              aria-label="Play again"
              transform={"translate(" + W / 2 + " " + (floorY - 4) + ") scale(" + (1 + 0.06 * Math.sin(t * 5)) + ")"}
              onPointerDown={(e: PointerEvent<SVGGElement>) => {
                e.stopPropagation();
                bath.current = makeBath(wide);
                startSound();
                sparkleSound();
              }}
              style={{ cursor: "pointer" }}
            >
              <circle r={40} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={5} />
              <path d="M 16 -10 A 19 19 0 1 0 19 8" fill="none" stroke="#FF5C8D" strokeWidth={6} strokeLinecap="round" />
              <path d="M 8 -20 L 19 -10 L 6 -3 Z" fill="#FF5C8D" />
            </g>
          )}
          <g data-go="brush" role="button" aria-label="Brush the doll's teeth" transform={"translate(" + (W - 78) + " " + (wide ? 340 : 500) + ")"} onPointerDown={(e: PointerEvent<SVGGElement>) => { e.stopPropagation(); go("brush"); }} style={{ cursor: "pointer" }}>
            <circle r={32} fill="#FFFFFF" stroke="#5BAEE0" strokeWidth={4} />
            <g transform="scale(0.85)"><ToothbrushArt /></g>
          </g>
          {homeBtn(38, 38, 27)}
          {muteBtn(W - 30, 32)}
        {nudgeRef.current && t - nudgeRef.current.at < 6 && t >= nudgeRef.current.at && (
          <g data-nudge={nudgeRef.current.kind} transform={"translate(" + W / 2 + " " + (screen === "tea" ? (wide ? 150 : 300) : H / 2) + ") scale(" + (wide ? 0.9 : 1) + ")"} pointerEvents="none">
            <rect x={-180} y={-62} width={360} height={124} rx={34} fill="#FFFFFF" fillOpacity={0.95} stroke="#FF5C8D" strokeWidth={5} />
            <g transform="translate(-124 8)"><GrownUpArt /></g>
            <g transform="translate(-72 8)"><KidArt /></g>
            <g transform="translate(-8 0)">
              <path d={HEART} transform="scale(1.3)" fill="#FF8FB8" stroke="#E85C8A" strokeWidth={2} />
            </g>
            <circle cx={92} cy={0} r={44} fill="#FFF3E6" stroke="#F2B48C" strokeWidth={3} />
            <NudgeIcon kind={nudgeRef.current.kind} />
            <g transform="translate(92 -44) scale(0.9)">
              <circle r={15} fill="#5FB35A" stroke="#FFFFFF" strokeWidth={3} />
              <path d="M -7 1 L -2 6 L 8 -5" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        )}
        </svg>
      </div>
    );
  }

  const againBtn = (x: number, y: number, id: string, onTap: () => void) => (
    <g
      data-again={id}
      role="button"
      aria-label="Play again"
      transform={"translate(" + x + " " + y + ") scale(" + (1 + 0.06 * Math.sin(t * 5)) + ")"}
      onPointerDown={(e: PointerEvent<SVGGElement>) => {
        e.stopPropagation();
        startSound();
        onTap();
      }}
      style={{ cursor: "pointer" }}
    >
      <circle r={38} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={5} />
      <path d="M 16 -10 A 19 19 0 1 0 19 8" fill="none" stroke="#FF5C8D" strokeWidth={6} strokeLinecap="round" />
      <path d="M 8 -20 L 19 -10 L 6 -3 Z" fill="#FF5C8D" />
    </g>
  );

  if (screen === "toys") {
    if (!toys.current) toys.current = makeToys(wide);
    const w = toys.current;
    const c = carry.current;
    const tools = ["bandaid", "needle", "wheel", "gear"];
    const pos = toolPos();
    const shelfY = wide ? 282 : 512;
    const done = w.doneAt >= 0 && t > w.doneAt;
    const heldToy = c && c.kind === "tool" ? w.toys.find((q) => q.tool === tools[c.id]) : undefined;
    return (
      <div style={wrapStyle}>
        <svg
          viewBox={"0 0 " + W + " " + H}
          role="application"
          aria-label="Toy hospital. Drag the right tool to each broken toy, or tap the tool."
          style={svgStyle}
          onPointerDown={down}
          onPointerMove={moving}
          onPointerUp={up}
          onPointerCancel={() => {
            carry.current = null;
          }}
        >
          <rect width={W} height={H} fill="#EAF7F4" />
          {Array.from({ length: 26 }, (_, i) => (
            <g key={i} transform={"translate(" + (((i * 97) % W) + 10) + " " + (((i * 61) % (shelfY - 20)) + 10) + ")"} fill="#D3EEE7">
              <rect x={-4} y={-12} width={8} height={24} rx={2} />
              <rect x={-12} y={-4} width={24} height={8} rx={2} />
            </g>
          ))}
          {w.toys.map((toy) => {
            const glow = heldToy === toy && !toy.fixed;
            const bounce = toy.fixed && t - toy.fixedAt < 1.2 ? -10 * Math.abs(Math.sin((t - toy.fixedAt) * 8)) : 0;
            const tg = toyTarget(toy);
            return (
              <g key={toy.kind} data-toy={toy.kind} transform={"translate(" + toy.x + " " + (toy.y + bounce) + ")"}>
                <ellipse cy={wide ? 78 : 80} rx={70} ry={12} fill="#D3EEE7" />
                {glow && <circle r={86} fill="#FFF3B8" opacity={0.6 + 0.3 * Math.sin(t * 6)} />}
                <ToyArt kind={toy.kind} fixed={toy.fixed} t={t} />
                {!toy.fixed && (
                  <g transform={"translate(" + (tg.x - toy.x + (toy.kind === "car" ? 44 : 40)) + " " + (tg.y - toy.y - (toy.kind === "bunny" ? 40 : 58)) + ")"} pointerEvents="none">
                    <circle cx={-12} cy={22} r={4} fill="#FFFFFF" stroke="#E7A9BE" strokeWidth={2} />
                    <circle r={27} fill="#FFFFFF" stroke="#E7A9BE" strokeWidth={2.5} />
                    <g transform="scale(0.62)">
                      <ToolArt tool={toy.tool} />
                    </g>
                  </g>
                )}
                {toy.fixed && t - toy.fixedAt < 2.5 && (
                  <g pointerEvents="none">
                    {[0, 1, 2].map((k) => {
                      const p = ((t - toy.fixedAt) * 0.6 + k / 3) % 1;
                      return <path key={k} d={HEART} transform={"translate(" + (-24 + k * 24) + " " + (-70 - p * 50) + ") scale(" + (0.8 + k * 0.1) + ")"} opacity={1 - p} fill="#FF5C8D" />;
                    })}
                  </g>
                )}
              </g>
            );
          })}

          <rect y={shelfY} width={W} height={H - shelfY} fill="#FFD9A8" />
          <rect y={shelfY} width={W} height={7} fill="#F0B878" />
          {tools.map((tool, i) => {
            const used = w.toys.find((q) => q.tool === tool)?.fixed;
            const held = c !== null && c.kind === "tool" && c.id === i;
            return (
              <g key={tool} data-tool={tool} transform={"translate(" + pos[i].x + " " + pos[i].y + ")"} opacity={held ? 0.25 : used ? 0.45 : 1} style={{ cursor: "grab" }}>
                <circle r={wide ? 48 : 42} fill="#FFFFFF" stroke="#E0AC72" strokeWidth={2.5} />
                <g transform={"scale(" + (wide ? 1.15 : 1) + ")"}>
                  <ToolArt tool={tool} />
                </g>
              </g>
            );
          })}
          {c && c.kind === "tool" && (
            <g transform={"translate(" + c.x + " " + (c.y - 10) + ") scale(1.25)"} pointerEvents="none">
              <ToolArt tool={tools[c.id]} />
            </g>
          )}
          {done && <Confetti W={W} H={H} t={t} />}
          {done && t - w.doneAt > 2.5 &&
            againBtn(W / 2, shelfY + 4, "toys", () => {
              toys.current = makeToys(wide);
              sparkleSound();
            })}
          {homeBtn(38, 38, 27)}
          {muteBtn(W - 30, 32)}
        {nudgeRef.current && t - nudgeRef.current.at < 6 && t >= nudgeRef.current.at && (
          <g data-nudge={nudgeRef.current.kind} transform={"translate(" + W / 2 + " " + (screen === "tea" ? (wide ? 150 : 300) : H / 2) + ") scale(" + (wide ? 0.9 : 1) + ")"} pointerEvents="none">
            <rect x={-180} y={-62} width={360} height={124} rx={34} fill="#FFFFFF" fillOpacity={0.95} stroke="#FF5C8D" strokeWidth={5} />
            <g transform="translate(-124 8)"><GrownUpArt /></g>
            <g transform="translate(-72 8)"><KidArt /></g>
            <g transform="translate(-8 0)">
              <path d={HEART} transform="scale(1.3)" fill="#FF8FB8" stroke="#E85C8A" strokeWidth={2} />
            </g>
            <circle cx={92} cy={0} r={44} fill="#FFF3E6" stroke="#F2B48C" strokeWidth={3} />
            <NudgeIcon kind={nudgeRef.current.kind} />
            <g transform="translate(92 -44) scale(0.9)">
              <circle r={15} fill="#5FB35A" stroke="#FFFFFF" strokeWidth={3} />
              <path d="M -7 1 L -2 6 L 8 -5" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        )}
        </svg>
      </div>
    );
  }

  if (screen === "puzzle") {
    if (!puzzle.current) puzzle.current = makePuzzle(wide, puzzleNext.current);
    const pz = puzzle.current;
    const g = puzzleGeom(wide, pz.which);
    const c = carry.current;
    const done = pz.doneAt >= 0;
    const bw = g.cols * g.pw;
    const bh = g.rows * g.ph;
    const piece = (pc: PPiece, i: number) => {
      const held = c !== null && c.kind === "piece" && c.id === i;
      return (
        <g
          key={pc.col + "-" + pc.row}
          data-piece={i}
          data-placed={pc.placed ? "1" : "0"}
          transform={"translate(" + pc.x + " " + pc.y + ") scale(" + (held ? 1.08 : 1) + ")"}
          style={{ cursor: pc.placed ? "default" : "grab" }}
        >
          <svg x={-g.pw / 2} y={-g.ph / 2} width={g.pw} height={g.ph} viewBox={pc.col * g.pw + " " + pc.row * g.ph + " " + g.pw + " " + g.ph} overflow="hidden">
            <g transform={"scale(" + g.pw / 112 + ")"}>
              <PuzzleArt which={pz.which} />
            </g>
          </svg>
          <rect x={-g.pw / 2} y={-g.ph / 2} width={g.pw} height={g.ph} rx={10} fill="none" stroke={pc.placed ? "#FFFFFF" : INK} strokeWidth={pc.placed ? 2 : 3} />
        </g>
      );
    };
    const order = pz.pieces.map((pc, i) => ({ pc, i })).sort((a, b2) => (c && c.kind === "piece" && c.id === a.i ? 1 : 0) - (c && c.kind === "piece" && c.id === b2.i ? 1 : 0));
    return (
      <div style={wrapStyle}>
        <svg
          viewBox={"0 0 " + W + " " + H}
          role="application"
          aria-label="Puzzle. Drag each piece onto the picture, or tap a piece."
          style={svgStyle}
          onPointerDown={down}
          onPointerMove={moving}
          onPointerUp={up}
          onPointerCancel={() => {
            carry.current = null;
          }}
        >
          <rect width={W} height={H} fill="#FFF6DC" />
          {Array.from({ length: 30 }, (_, i) => (
            <circle key={i} cx={((i * 89) % W) + 10} cy={((i * 53) % H) + 10} r={5} fill="#FFEBBB" />
          ))}
          <rect x={g.bx - 10} y={g.by - 10} width={bw + 20} height={bh + 20} rx={16} fill="#FFFFFF" stroke="#E8C98A" strokeWidth={3} />
          <g opacity={0.22} transform={"translate(" + g.bx + " " + g.by + ") scale(" + g.pw / 112 + ")"}>
            <PuzzleArt which={pz.which} />
          </g>
          {Array.from({ length: g.cols - 1 }, (_, i) => (
            <path key={"v" + i} d={"M " + (g.bx + (i + 1) * g.pw) + " " + g.by + " L " + (g.bx + (i + 1) * g.pw) + " " + (g.by + bh)} stroke="#E8C98A" strokeWidth={2} strokeDasharray="6 6" />
          ))}
          {Array.from({ length: g.rows - 1 }, (_, i) => (
            <path key={"h" + i} d={"M " + g.bx + " " + (g.by + (i + 1) * g.ph) + " L " + (g.bx + bw) + " " + (g.by + (i + 1) * g.ph)} stroke="#E8C98A" strokeWidth={2} strokeDasharray="6 6" />
          ))}
          {order.filter((o) => o.pc.placed).map((o) => piece(o.pc, o.i))}
          {order.filter((o) => !o.pc.placed).map((o) => piece(o.pc, o.i))}

          {/* puzzle picker */}
          {PUZZLES.map((_, i) => {
            const px = wide ? 520 + i * 110 : 110 + i * 90;
            const py = wide ? 356 : 36;
            return (
              <g
                key={i}
                data-puzzle={i}
                role="button"
                aria-label={"puzzle " + (i + 1)}
                transform={"translate(" + px + " " + py + ")"}
                onPointerDown={(e: PointerEvent<SVGGElement>) => {
                  e.stopPropagation();
                  carry.current = null;
                  startSound();
                  note(600 + i * 80, 0, 0.14, 0.16);
                  puzzleNext.current = i;
                  puzzle.current = makePuzzle(wide, i);
                }}
                style={{ cursor: "pointer" }}
              >
                <rect x={-40} y={-28} width={80} height={56} rx={10} fill="#FFFFFF" stroke={pz.which === i ? "#FF5C8D" : "#E8C98A"} strokeWidth={pz.which === i ? 4 : 2.5} />
                <svg x={-34} y={-23} width={68} height={46} viewBox={i === 0 ? "0 0 224 224" : "0 0 336 224"} preserveAspectRatio="xMidYMid slice">
                  <PuzzleArt which={i} />
                </svg>
              </g>
            );
          })}

          {done && <Confetti W={W} H={H} t={t} />}
          {done && t - pz.doneAt > 2.2 && (
            <g
              data-next="puzzle"
              role="button"
              aria-label="Next puzzle"
              transform={"translate(" + (g.bx + bw / 2) + " " + (g.by + bh / 2) + ") scale(" + (1 + 0.06 * Math.sin(t * 5)) + ")"}
              onPointerDown={(e: PointerEvent<SVGGElement>) => {
                e.stopPropagation();
                carry.current = null;
                startSound();
                sparkleSound();
                puzzle.current = makePuzzle(wide, puzzleNext.current);
              }}
              style={{ cursor: "pointer" }}
            >
              <circle r={42} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={5} />
              <path d="M -16 0 L 12 0 M 0 -13 L 14 0 L 0 13" fill="none" stroke="#FF5C8D" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )}
          {homeBtn(38, wide ? 38 : 36, 27)}
          {muteBtn(W - 30, wide ? 32 : 36)}
        {nudgeRef.current && t - nudgeRef.current.at < 6 && t >= nudgeRef.current.at && (
          <g data-nudge={nudgeRef.current.kind} transform={"translate(" + W / 2 + " " + (screen === "tea" ? (wide ? 150 : 300) : H / 2) + ") scale(" + (wide ? 0.9 : 1) + ")"} pointerEvents="none">
            <rect x={-180} y={-62} width={360} height={124} rx={34} fill="#FFFFFF" fillOpacity={0.95} stroke="#FF5C8D" strokeWidth={5} />
            <g transform="translate(-124 8)"><GrownUpArt /></g>
            <g transform="translate(-72 8)"><KidArt /></g>
            <g transform="translate(-8 0)">
              <path d={HEART} transform="scale(1.3)" fill="#FF8FB8" stroke="#E85C8A" strokeWidth={2} />
            </g>
            <circle cx={92} cy={0} r={44} fill="#FFF3E6" stroke="#F2B48C" strokeWidth={3} />
            <NudgeIcon kind={nudgeRef.current.kind} />
            <g transform="translate(92 -44) scale(0.9)">
              <circle r={15} fill="#5FB35A" stroke="#FFFFFF" strokeWidth={3} />
              <path d="M -7 1 L -2 6 L 8 -5" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        )}
        </svg>
      </div>
    );
  }



  if (screen === "pets") {
    const P = pets.current;
    const L = petsLayout(wide);
    const qc = qcarry.current;
    const itemArt = (id: string): ReactNode => (id === "kibble" ? <KibbleArt /> : id === "fish" ? <FishFoodArt /> : id === "bone" ? <BoneArt /> : <PitcherArt />);
    return (
      <div style={wrapStyle}>
        <svg
          viewBox={"0 0 " + W + " " + H}
          role="application"
          aria-label="Pets. Pick food or water and fill the bowls. The cat and dog come and eat."
          data-screen="pets"
          onPointerDown={petsDown}
          onPointerMove={questMove}
          onPointerUp={petsUp}
          onPointerCancel={() => {
            qcarry.current = null;
          }}
          style={svgStyle}
        >
          <rect width={W} height={H} fill="#FFEFD9" />
          <rect y={L.floorY} width={W} height={H - L.floorY} fill="#F2C99A" />
          <path d={"M 0 " + L.floorY + " L " + W + " " + L.floorY} stroke="#DDA974" strokeWidth={4} />
          {/* window */}
          <g stroke={INK} strokeWidth={3}>
            <rect x={W / 2 - 60} y={wide ? 30 : 80} width={120} height={90} rx={12} fill="#CFEAFA" />
            <path d={"M " + W / 2 + " " + (wide ? 30 : 80) + " L " + W / 2 + " " + (wide ? 120 : 170) + " M " + (W / 2 - 60) + " " + (wide ? 75 : 125) + " L " + (W / 2 + 60) + " " + (wide ? 75 : 125)} />
          </g>
          {/* rug */}
          <ellipse cx={W / 2} cy={L.floorY + (wide ? 30 : 50)} rx={wide ? 260 : 170} ry={wide ? 26 : 40} fill="#FFD3E3" stroke="#F2A8C4" strokeWidth={3} />

          {P.pets.map((pet) => {
            const face = pet.kind === "cat" ? 1 : -1;
            const eating = pet.eating !== null;
            const happy = t < pet.happyUntil;
            return (
              <g key={pet.kind} data-pet={pet.kind} data-eating={eating ? pet.eating : "no"} data-happy={happy ? "yes" : "no"} transform={"translate(" + pet.x + " " + (L.petY + (happy && !eating ? -6 * Math.abs(Math.sin(t * 7)) : 0)) + ")"}>
                <ellipse cy={50} rx={46} ry={8} fill="#000000" opacity={0.08} />
                <PetArt kind={pet.kind} t={t} eating={eating} happy={happy} face={face} />
              </g>
            );
          })}

          <g data-bowl="food" data-level={P.food.toFixed(2)} transform={"translate(" + L.foodBowl.x + " " + L.foodBowl.y + ")"}>
            <circle r={58} fill="transparent" />
            <PetBowlArt kind="food" level={P.food} />
          </g>
          <g data-bowl="water" data-level={P.water.toFixed(2)} transform={"translate(" + L.waterBowl.x + " " + L.waterBowl.y + ")"}>
            <circle r={58} fill="transparent" />
            <PetBowlArt kind="water" level={P.water} />
          </g>

          {P.hearts.map((h, i) => {
            const a = t - h.born;
            if (a < 0) return null;
            return <path key={i} d={HEART} transform={"translate(" + h.x + " " + (h.y - a * 30) + ") scale(1.1)"} fill="#FF5C8D" opacity={1 - a / 2} pointerEvents="none" />;
          })}

          {/* tray */}
          <rect x={wide ? 60 : 10} y={L.trayY - 52} width={wide ? 680 : 380} height={104} rx={26} fill="#FFF6E6" stroke="#E0AC72" strokeWidth={3} />
          {L.items.map((it) => {
            const held = qc !== null && qc.kind === it.id;
            const on = P.sel === it.id;
            return (
              <g key={it.id} data-petitem={it.id} role="button" aria-label={it.id} transform={"translate(" + it.x + " " + L.trayY + ")"} opacity={held ? 0.3 : 1} style={{ cursor: "grab" }}>
                <circle r={54} fill="transparent" />
                <circle r={44} cy={4} fill="#F0C9A8" />
                <circle r={44} fill="#FFFFFF" stroke={on ? "#FF5C8D" : "#F2B48C"} strokeWidth={on ? 5 : 3} />
                <g transform="scale(1.05)">{itemArt(it.id)}</g>
              </g>
            );
          })}
          {qc && (
            <g transform={"translate(" + qc.x + " " + (qc.y - 26) + ") scale(1.3)"} pointerEvents="none">
              {itemArt(qc.kind)}
            </g>
          )}
          {homeBtn(38, 38, 27)}
          {muteBtn(W - 30, 36)}
        {nudgeRef.current && t - nudgeRef.current.at < 6 && t >= nudgeRef.current.at && (
          <g data-nudge={nudgeRef.current.kind} transform={"translate(" + W / 2 + " " + (screen === "tea" ? (wide ? 150 : 300) : H / 2) + ") scale(" + (wide ? 0.9 : 1) + ")"} pointerEvents="none">
            <rect x={-180} y={-62} width={360} height={124} rx={34} fill="#FFFFFF" fillOpacity={0.95} stroke="#FF5C8D" strokeWidth={5} />
            <g transform="translate(-124 8)"><GrownUpArt /></g>
            <g transform="translate(-72 8)"><KidArt /></g>
            <g transform="translate(-8 0)">
              <path d={HEART} transform="scale(1.3)" fill="#FF8FB8" stroke="#E85C8A" strokeWidth={2} />
            </g>
            <circle cx={92} cy={0} r={44} fill="#FFF3E6" stroke="#F2B48C" strokeWidth={3} />
            <NudgeIcon kind={nudgeRef.current.kind} />
            <g transform="translate(92 -44) scale(0.9)">
              <circle r={15} fill="#5FB35A" stroke="#FFFFFF" strokeWidth={3} />
              <path d="M -7 1 L -2 6 L 8 -5" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        )}
        </svg>
      </div>
    );
  }

  if (screen === "dishes") {
    const D = dishes.current;
    const L = dishesLayout(wide);
    const qc = qcarry.current;
    const done = D.doneAt >= 0;
    const posOf = (i: number) => {
      const st = D.dishes[i].stage;
      return st >= 4 ? L.shelfPos[i] : st === 3 ? L.rackPos[i] : L.dishPos[i];
    };
    return (
      <div style={wrapStyle}>
        <svg
          viewBox={"0 0 " + W + " " + H}
          role="application"
          aria-label="Dishes. Scrub with bubbles, rinse, dry, and put away."
          data-screen="dishes"
          data-done={done ? "yes" : "no"}
          onPointerDown={dishesDown}
          onPointerMove={questMove}
          onPointerUp={dishesUp}
          onPointerCancel={() => {
            qcarry.current = null;
          }}
          style={svgStyle}
        >
          <rect width={W} height={H} fill="#EAF6FF" />
          {Array.from({ length: Math.ceil(W / 40) * 12 }, (_, i) => (
            <rect key={i} x={(i % Math.ceil(W / 40)) * 40 + 1} y={Math.floor(i / Math.ceil(W / 40)) * 40 + 1} width={38} height={38} rx={4} fill="#F2FAFF" stroke="#D6ECF9" strokeWidth={1.5} />
          ))}
          {/* shelf */}
          <g data-shelf="1" stroke={INK} strokeWidth={3} strokeLinejoin="round">
            <rect x={L.shelf.x} y={L.shelf.y} width={L.shelf.w} height={L.shelf.h} rx={10} fill="#F3DDB5" />
            <rect x={L.shelf.x + 10} y={L.shelf.y + 10} width={L.shelf.w - 20} height={L.shelf.h - 20} rx={6} fill="#FFF1D6" />
            {wide ? <path d={"M " + (L.shelf.x + 10) + " " + (L.shelf.y + L.shelf.h / 2) + " L " + (L.shelf.x + L.shelf.w - 10) + " " + (L.shelf.y + L.shelf.h / 2)} stroke="#D9B27A" strokeWidth={5} /> : null}
          </g>
          {/* sink */}
          <g stroke={INK} strokeWidth={3} strokeLinejoin="round">
            <path d={"M " + (L.sink.x + L.sink.w / 2) + " " + (L.sink.y + 4) + " L " + (L.sink.x + L.sink.w / 2) + " " + (L.sink.y - 30) + " Q " + (L.sink.x + L.sink.w / 2) + " " + (L.sink.y - 44) + " " + (L.sink.x + L.sink.w / 2 - 18) + " " + (L.sink.y - 40)} fill="none" stroke="#9FB3CC" strokeWidth={8} />
            <rect x={L.sink.x} y={L.sink.y} width={L.sink.w} height={L.sink.h} rx={22} fill="#FFFFFF" />
            <rect x={L.sink.x + 16} y={L.sink.y + 16} width={L.sink.w - 32} height={L.sink.h - 32} rx={16} fill="#CFEAFA" />
          </g>
          {/* drying rack */}
          <g stroke={INK} strokeWidth={3} strokeLinejoin="round">
            <rect x={L.rack.x} y={L.rack.y} width={L.rack.w} height={L.rack.h} rx={12} fill="#FFFFFF" fillOpacity={0.55} stroke="#9FB3CC" />
            {Array.from({ length: 6 }, (_, k) => (
              <path key={k} d={"M " + (L.rack.x + 14 + k * ((L.rack.w - 28) / 5)) + " " + (L.rack.y + 8) + " L " + (L.rack.x + 14 + k * ((L.rack.w - 28) / 5)) + " " + (L.rack.y + L.rack.h - 8)} stroke="#C9D6E8" strokeWidth={2} />
            ))}
          </g>

          {D.dishes.map((dsh, i) => {
            const p = posOf(i);
            return (
              <g key={i} data-dish={i} data-stage={dsh.stage} transform={"translate(" + p.x + " " + p.y + ") scale(" + (dsh.kind === "plate" ? 1.15 : 1.25) + ")"} style={{ cursor: "pointer" }}>
                <circle r={40} fill="transparent" />
                <DishArt kind={dsh.kind} stage={dsh.stage} />
              </g>
            );
          })}

          {D.bubbles
            .filter((bb) => t - bb.born < 1.6)
            .map((bb, i) => {
              const age = t - bb.born;
              return <circle key={i} cx={bb.x + Math.sin(age * 5 + i) * 4} cy={bb.y - age * 26} r={bb.r * (1 - age * 0.25)} fill="#FFFFFF" fillOpacity={0.6 * (1 - age / 1.6)} stroke="#BFE0F5" strokeWidth={2} pointerEvents="none" />;
            })}

          {/* tools */}
          <rect x={wide ? 60 : 10} y={L.tools[0].y - 54} width={wide ? 680 : 380} height={108} rx={26} fill="#FFF6E6" stroke="#E0AC72" strokeWidth={3} />
          {L.tools.map((tl, k) => {
            const held = qc !== null && qc.kind === tl.id;
            const nextStage = k;
            const needed = !done && D.dishes.some((q) => q.stage === nextStage);
            const on = D.sel === tl.id;
            return (
              <g key={tl.id} data-dtool={tl.id} role="button" aria-label={tl.id} transform={"translate(" + tl.x + " " + tl.y + ")"} opacity={held ? 0.3 : 1} style={{ cursor: "grab" }}>
                <circle r={54} fill="transparent" />
                {needed && !on && <circle r={48} fill="#FFF3B8" opacity={0.45 + 0.3 * Math.sin(t * 6)} />}
                <circle r={44} cy={4} fill="#F0C9A8" />
                <circle r={44} fill="#FFFFFF" stroke={on ? "#FF5C8D" : "#F2B48C"} strokeWidth={on ? 5 : 3} />
                <g transform="scale(1.05)">
                  <DishToolArt id={tl.id} />
                </g>
              </g>
            );
          })}
          {qc && (
            <g transform={"translate(" + qc.x + " " + (qc.y - 26) + ") scale(1.3)"} pointerEvents="none">
              <DishToolArt id={qc.kind} />
            </g>
          )}
          {done && (
            <g pointerEvents="none">
              <Sparkles x={L.shelf.x + L.shelf.w / 2} y={L.shelf.y + L.shelf.h / 2} t={t} n={8} spread={70} />
              <Confetti W={W} H={H} t={t} />
            </g>
          )}
          {done && t - D.doneAt > 3 && againBtn(W / 2, wide ? 200 : 276, "dishes", () => {
            dishes.current = makeDishes();
            sparkleSound();
          })}
          {homeBtn(38, 38, 27)}
          {muteBtn(W - 30, 36)}
        {nudgeRef.current && t - nudgeRef.current.at < 6 && t >= nudgeRef.current.at && (
          <g data-nudge={nudgeRef.current.kind} transform={"translate(" + W / 2 + " " + (screen === "tea" ? (wide ? 150 : 300) : H / 2) + ") scale(" + (wide ? 0.9 : 1) + ")"} pointerEvents="none">
            <rect x={-180} y={-62} width={360} height={124} rx={34} fill="#FFFFFF" fillOpacity={0.95} stroke="#FF5C8D" strokeWidth={5} />
            <g transform="translate(-124 8)"><GrownUpArt /></g>
            <g transform="translate(-72 8)"><KidArt /></g>
            <g transform="translate(-8 0)">
              <path d={HEART} transform="scale(1.3)" fill="#FF8FB8" stroke="#E85C8A" strokeWidth={2} />
            </g>
            <circle cx={92} cy={0} r={44} fill="#FFF3E6" stroke="#F2B48C" strokeWidth={3} />
            <NudgeIcon kind={nudgeRef.current.kind} />
            <g transform="translate(92 -44) scale(0.9)">
              <circle r={15} fill="#5FB35A" stroke="#FFFFFF" strokeWidth={3} />
              <path d="M -7 1 L -2 6 L 8 -5" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        )}
        </svg>
      </div>
    );
  }

  if (screen === "quest") {
    const Q = quest.current;
    const L = questLayout();
    const qc = qcarry.current;
    const gd = garden.current;
    const drying = questDrying();
    const dryP = Q.step > 2 ? 1 : Q.step === 2 && Q.dryingAt > -1 ? Math.min(1, (t - Q.dryingAt) / DRY_TIME) : 0;
    const brewing = questBrewing();
    const brewP = Q.step >= 5 ? 1 : brewing ? Math.min(1, (t - Q.brewAt) / BREW_TIME) : 0;
    const cured = Q.step > 2 || (Q.step === 2 && !drying);
    const teaGrowing = gd.plots.some((p) => p.crop === "tea" && (p.stage === "seed" || p.stage === "growing" || p.stage === "ripe"));
    const celebrating = Q.celebAt > -1 && t - Q.celebAt < 4;
    const stepDone = (i: number) => (i === 0 ? Q.step >= 1 || teaGrowing : Q.step > i + (i >= 1 ? 0 : 0) && false) || (i === 1 ? Q.step >= 2 : i === 2 ? Q.step >= 3 : i === 3 ? Q.step >= 4 : i === 4 ? Q.step >= 5 : Q.step >= 6);
    const pileVisible = Q.step >= 1 && Q.step <= 4 && !(Q.step === 4 && Q.brewAt > -1) && !(Q.step === 2 && drying);
    const trackW = wide ? 520 : 340;
    const tx0 = W / 2 - trackW / 2;
    return (
      <div style={wrapStyle}>
        <svg
          viewBox={"0 0 " + W + " " + H}
          role="application"
          aria-label="Tea quest. Grow tea, pick the leaves, dry them, put them in a jar, brew, and serve."
          data-screen="quest"
          data-step={Q.step}
          onPointerDown={questDown}
          onPointerMove={questMove}
          onPointerUp={questUp}
          onPointerCancel={() => {
            qcarry.current = null;
          }}
          style={svgStyle}
        >
          <rect width={W} height={H} fill="#BFE6FA" />
          <circle cx={wide ? 700 : 340} cy={wide ? 130 : 160} r={26} fill="#FFE27A" stroke="#F2C14E" strokeWidth={3} />
          <rect y={L.groundY} width={W} height={H - L.groundY} fill="#8FD36F" />
          <path d={"M 0 " + (L.groundY - 30) + " Q " + W * 0.3 + " " + (L.groundY - 60) + " " + W * 0.55 + " " + (L.groundY - 30) + " T " + W + " " + (L.groundY - 30) + " L " + W + " " + L.groundY + " L 0 " + L.groundY + " Z"} fill="#A9DD8A" />

          {/* picture-step tracker */}
          <g data-tracker="1" pointerEvents="none">
            <rect x={tx0 - 14} y={L.trackerY - 30} width={trackW + 28} height={60} rx={30} fill="#FFFFFF" fillOpacity={0.85} stroke="#E0AC72" strokeWidth={3} />
            <path d={"M " + tx0 + " " + L.trackerY + " L " + (tx0 + trackW) + " " + L.trackerY} stroke="#E0AC72" strokeWidth={4} strokeDasharray="6 6" />
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const x = tx0 + (i * trackW) / 5;
              const dn = stepDone(i);
              const cur = !dn && (i === 0 || stepDone(i - 1));
              return (
                <g key={i} data-qstep={i} data-done={dn ? "yes" : "no"} transform={"translate(" + x + " " + L.trackerY + ")"}>
                  <circle r={cur ? 27 + 2 * Math.sin(t * 5) : 26} fill={dn ? "#DFF5D0" : "#FFFFFF"} stroke={dn ? "#5FB35A" : cur ? "#FF5C8D" : "#E0AC72"} strokeWidth={cur ? 5 : 3} />
                  <StepIcon i={i} done={dn || cur} />
                  {dn && (
                    <g transform="translate(17 -17)">
                      <circle r={9} fill="#5FB35A" stroke="#FFFFFF" strokeWidth={2} />
                      <path d="M -4 0 L -1 3 L 4 -3" fill="none" stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" />
                    </g>
                  )}
                </g>
              );
            })}
          </g>

          {/* drying rack */}
          <g data-qrack="1" data-dry={dryP.toFixed(2)}>
            <g stroke={INK} strokeWidth={3} strokeLinejoin="round">
              <path d={"M " + (L.rack.x - (wide ? 120 : 150)) + " " + (L.rack.y - 50) + " L " + (L.rack.x - (wide ? 135 : 170)) + " " + (L.rack.y + 120) + " M " + (L.rack.x + (wide ? 120 : 150)) + " " + (L.rack.y - 50) + " L " + (L.rack.x + (wide ? 135 : 170)) + " " + (L.rack.y + 120)} stroke="#B9803F" strokeWidth={7} />
              <path d={"M " + (L.rack.x - (wide ? 128 : 160)) + " " + (L.rack.y - 50) + " L " + (L.rack.x + (wide ? 128 : 160)) + " " + (L.rack.y - 50)} stroke="#C99A5B" strokeWidth={6} />
            </g>
            {Q.step >= 2 &&
              [-2, -1, 0, 1, 2].map((k) => (
                <g key={k} transform={"translate(" + (L.rack.x + k * (wide ? 50 : 58)) + " " + (L.rack.y - 44) + ") rotate(180) scale(1.1)"}>
                  <LeafSprig dry={Q.step > 2 ? 1 : dryP} />
                </g>
              ))}
            {drying && (
              <g pointerEvents="none">
                <circle cx={L.rack.x} cy={L.rack.y + 70} r={22} fill="#FFFFFF" stroke="#F2C14E" strokeWidth={3} />
                <path d={"M " + L.rack.x + " " + (L.rack.y + 70) + " L " + L.rack.x + " " + (L.rack.y + 58)} stroke={INK} strokeWidth={3} strokeLinecap="round" transform={"rotate(" + dryP * 360 + " " + L.rack.x + " " + (L.rack.y + 70) + ")"} />
              </g>
            )}
            {Q.step === 2 && !drying && (
              <g transform={"translate(" + L.rack.x + " " + (L.rack.y + 70) + ") scale(" + (1 + 0.08 * Math.sin(t * 5)) + ")"} pointerEvents="none">
                <circle r={16} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={3} />
                <path d="M -7 1 L -2 6 L 8 -5" fill="none" stroke="#FF5C8D" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </g>

          {/* jar */}
          <g data-qjar="1" transform={"translate(" + L.jar.x + " " + L.jar.y + ") scale(1.5)"} style={{ cursor: "pointer" }}>
            <circle r={40} fill="transparent" />
            <JarArt fill={Q.step >= 4 ? 1 : Q.step === 3 ? 0.35 : 0} />
          </g>
          {/* teapot */}
          <g data-qpot="1" data-brew={brewP.toFixed(2)} transform={"translate(" + L.pot.x + " " + L.pot.y + ") scale(1.6)"} style={{ cursor: "pointer" }}>
            <circle r={42} fill="transparent" />
            <Teapot color={Q.step >= 5 ? "#D9A441" : "#FF7FAE"} dark={Q.step >= 5 ? "#9A6A1E" : "#D94C82"} />
            {brewing &&
              [0, 1, 2].map((k) => {
                const f = (t * 0.9 + k / 3) % 1;
                return <path key={k} d="M 0 0 Q 6 -8 0 -16 Q -6 -24 0 -32" transform={"translate(" + ((k - 1) * 12) + " " + (-30 - f * 20) + ")"} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={1 - f} />;
              })}
          </g>

          {/* leaf pile / carried leaves */}
          {pileVisible && !(qc && (qc.kind === "pile")) && (
            <g data-qpile="1" transform={"translate(" + L.pile.x + " " + L.pile.y + ")"} style={{ cursor: "grab" }}>
              <circle r={62} fill="transparent" />
              <ellipse rx={70} ry={26} fill="#FFF6E6" stroke="#E0AC72" strokeWidth={3} />
              {[-1, 0, 1].map((k) => (
                <g key={k} transform={"translate(" + k * 30 + " " + (k === 0 ? -12 : -4) + ") scale(1.2)"}>
                  <LeafSprig dry={Q.step >= 3 || cured ? 1 : 0} />
                </g>
              ))}
            </g>
          )}
          {qc && (
            <g transform={"translate(" + qc.x + " " + (qc.y - 20) + ") scale(1.3)"} pointerEvents="none">
              {qc.kind === "jar" ? <JarArt fill={1} /> : [-1, 0, 1].map((k) => (
                <g key={k} transform={"translate(" + k * 22 + " 0)"}>
                  <LeafSprig dry={Q.step >= 3 || cured ? 1 : 0} />
                </g>
              ))}
            </g>
          )}

          {Q.step >= 5 && (
            <g
              data-go="tea"
              role="button"
              aria-label="Serve the homegrown tea at the tea party"
              transform={"translate(" + (wide ? 650 : 200) + " " + (wide ? 335 : 590) + ") scale(" + (1 + 0.06 * Math.sin(t * 5)) + ")"}
              onPointerDown={(e: PointerEvent<SVGGElement>) => {
                e.stopPropagation();
                go("tea");
              }}
              style={{ cursor: "pointer" }}
            >
              <circle r={44} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={5} />
              <g transform="translate(0 3) scale(0.78)">
                <Teapot color="#D9A441" dark="#9A6A1E" />
              </g>
            </g>
          )}

          {celebrating && (
            <g pointerEvents="none">
              <Confetti W={W} H={H} t={t} />
              <Sparkles x={L.pot.x} y={L.pot.y - 40} t={t} n={8} spread={70} />
            </g>
          )}

          {homeBtn(38, 38, 27)}
          {muteBtn(W - 30, 36)}
          <g
            data-go="garden"
            role="button"
            aria-label="Back to the garden"
            transform={"translate(" + (W - 104) + " 38)"}
            onPointerDown={(e: PointerEvent<SVGGElement>) => {
              e.stopPropagation();
              go("garden");
            }}
            style={{ cursor: "pointer" }}
          >
            <circle r={42} fill="transparent" />
            <circle r={31} fill="#FFFFFF" stroke="#5FB35A" strokeWidth={5} />
            <g transform="scale(0.66)">
              <GardenGateIcon />
            </g>
          </g>
        {nudgeRef.current && t - nudgeRef.current.at < 6 && t >= nudgeRef.current.at && (
          <g data-nudge={nudgeRef.current.kind} transform={"translate(" + W / 2 + " " + (screen === "tea" ? (wide ? 150 : 300) : H / 2) + ") scale(" + (wide ? 0.9 : 1) + ")"} pointerEvents="none">
            <rect x={-180} y={-62} width={360} height={124} rx={34} fill="#FFFFFF" fillOpacity={0.95} stroke="#FF5C8D" strokeWidth={5} />
            <g transform="translate(-124 8)"><GrownUpArt /></g>
            <g transform="translate(-72 8)"><KidArt /></g>
            <g transform="translate(-8 0)">
              <path d={HEART} transform="scale(1.3)" fill="#FF8FB8" stroke="#E85C8A" strokeWidth={2} />
            </g>
            <circle cx={92} cy={0} r={44} fill="#FFF3E6" stroke="#F2B48C" strokeWidth={3} />
            <NudgeIcon kind={nudgeRef.current.kind} />
            <g transform="translate(92 -44) scale(0.9)">
              <circle r={15} fill="#5FB35A" stroke="#FFFFFF" strokeWidth={3} />
              <path d="M -7 1 L -2 6 L 8 -5" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        )}
        </svg>
      </div>
    );
  }

  if (screen === "kitchen") {
    const K = kitchen.current || (kitchen.current = { vegs: [{ crop: "corn", stage: 0 }, { crop: "tomato", stage: 0 }], starter: true, cookAt: -9, cooked: false, plated: false, platedAt: -9, fx: [], nudged: false });
    const L = kitchenLayout(wide);
    const kc = kcarry.current;
    const cooking = K.cookAt >= 0 && !K.cooked;
    const inBasket = K.vegs.some((v) => v.stage === 0);
    const washedWaiting = K.vegs.some((v) => v.stage === 1);
    const step = K.plated ? 3 : K.vegs.every((v) => v.stage >= 1) ? (K.vegs.every((v) => v.stage === 2) ? 2 : 1) : 0;
    const gardenBtn = (x: number, y: number) => (
      <g
        data-go="garden"
        role="button"
        aria-label="Go to the garden to pick vegetables"
        transform={"translate(" + x + " " + y + ") scale(" + (1 + 0.06 * Math.sin(t * 4)) + ")"}
        onPointerDown={(e: PointerEvent<SVGGElement>) => {
          e.stopPropagation();
          go("garden");
        }}
        style={{ cursor: "pointer" }}
      >
        <circle r={42} fill="transparent" />
        <circle r={32} cy={4} fill="#F0C9A8" />
        <circle r={32} fill="#FFFFFF" stroke="#5FB35A" strokeWidth={5} />
        <circle r={38} fill="none" stroke="#FFF3B8" strokeWidth={5} opacity={0.5 + 0.4 * Math.sin(t * 6)} />
        <g transform="scale(0.8)">
          <GardenGateIcon />
        </g>
      </g>
    );
    return (
      <div style={wrapStyle}>
        <svg
          viewBox={"0 0 " + W + " " + H}
          role="application"
          aria-label="Kitchen. Wash the vegetables in the sink, cook them in the pot, and put them on a plate."
          data-screen="kitchen"
          data-step={step}
          data-starter={K.starter ? "yes" : "no"}
          data-plated={K.plated ? "yes" : "no"}
          onPointerDown={kitchenDown}
          onPointerMove={kitchenMove}
          onPointerUp={kitchenUp}
          onPointerCancel={() => {
            kcarry.current = null;
          }}
          style={svgStyle}
        >
          <rect width={W} height={H} fill="#FFF1DE" />
          {/* wall tiles */}
          {Array.from({ length: Math.ceil(W / 40) * 8 }, (_, i) => (
            <rect key={i} x={(i % Math.ceil(W / 40)) * 40 + 1} y={Math.floor(i / Math.ceil(W / 40)) * 40 + 1} width={38} height={38} rx={4} fill="#FFF7EC" stroke="#F3DDC2" strokeWidth={1.5} />
          ))}
          {/* step pictures */}
          <g transform={"translate(" + W / 2 + " 40)"}>
            <rect x={-118} y={-24} width={236} height={48} rx={24} fill="#FFFFFF" stroke="#F2B48C" strokeWidth={3} />
            {[0, 1, 2].map((k) => (
              <g key={k} data-kstep={k} transform={"translate(" + (-76 + k * 76) + " 0)"}>
                <circle r={20} fill={step > k ? "#DDF5D0" : "#FFF6E6"} stroke={step === k ? "#FF5C8D" : "#E0AC72"} strokeWidth={step === k ? 4 : 2.5} />
                {k === 0 && (
                  <g transform="scale(0.42)">
                    <CropArt crop="tomato" />
                  </g>
                )}
                {k === 1 && (
                  <g transform="translate(0 4) scale(0.3)">
                    <PotArt food={1} cooked={false} t={0} cooking={false} />
                  </g>
                )}
                {k === 2 && (
                  <g transform="scale(0.34)">
                    <StewPlateArt />
                  </g>
                )}
                {step > k && (
                  <g transform="translate(13 -13)">
                    <circle r={8} fill="#5FB35A" stroke="#FFFFFF" strokeWidth={2} />
                    <path d="M -4 0 L -1 3 L 4 -3" fill="none" stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" />
                  </g>
                )}
              </g>
            ))}
          </g>

          {/* sink */}
          <g data-ksink="1" stroke={INK} strokeWidth={3} strokeLinejoin="round">
            {inBasket && <rect x={L.sink.x - 8} y={L.sink.y - 8} width={L.sink.w + 16} height={L.sink.h + 16} rx={28} fill="#FFF3B8" opacity={0.45 + 0.3 * Math.sin(t * 6)} stroke="none" />}
            <path d={"M " + (L.sink.x + L.sink.w / 2) + " " + (L.sink.y + 6) + " L " + (L.sink.x + L.sink.w / 2) + " " + (L.sink.y - 22) + " Q " + (L.sink.x + L.sink.w / 2) + " " + (L.sink.y - 36) + " " + (L.sink.x + L.sink.w / 2 - 18) + " " + (L.sink.y - 32)} fill="none" stroke="#9FB3CC" strokeWidth={8} />
            <rect x={L.sink.x} y={L.sink.y} width={L.sink.w} height={L.sink.h} rx={22} fill="#FFFFFF" />
            <rect x={L.sink.x + 16} y={L.sink.y + 16} width={L.sink.w - 32} height={L.sink.h - 32} rx={16} fill="#CFEAFA" />
          </g>

          {/* stove */}
          <g data-kstove="1" stroke={INK} strokeWidth={3} strokeLinejoin="round">
            {washedWaiting && <rect x={L.stove.x - 8} y={L.stove.y - 50} width={L.stove.w + 16} height={L.stove.h + 58} rx={26} fill="#FFF3B8" opacity={0.4 + 0.3 * Math.sin(t * 6)} stroke="none" />}
            {cooking && <ellipse cx={L.pot.x} cy={L.stove.y + 20} rx={L.stove.w / 2 + 10} ry={L.stove.h / 2 + 20} fill="#FFD98A" opacity={0.35 + 0.15 * Math.sin(t * 5)} stroke="none" />}
            <rect x={L.stove.x} y={L.stove.y} width={L.stove.w} height={L.stove.h} rx={14} fill="#FFFFFF" />
            <rect x={L.stove.x} y={L.stove.y} width={L.stove.w} height={18} rx={8} fill="#F2B48C" />
            <circle cx={L.stove.x + L.stove.w * 0.3} cy={L.stove.y + L.stove.h * 0.62} r={12} fill="#5A4A6A" />
            <circle cx={L.stove.x + L.stove.w * 0.7} cy={L.stove.y + L.stove.h * 0.62} r={12} fill="#5A4A6A" />
            <ellipse cx={L.pot.x} cy={L.stove.y + 4} rx={70} ry={10} fill="#6B5A7A" />
          </g>
          <g data-kpot="1" data-cooking={cooking ? "yes" : "no"} data-cooked={K.cooked ? "yes" : "no"} transform={"translate(" + L.pot.x + " " + L.pot.y + ")"} style={{ cursor: K.cooked && !K.plated ? "pointer" : "default" }}>
            {K.cooked && !K.plated && <circle r={72} fill="#FFF3B8" opacity={0.5 + 0.3 * Math.sin(t * 6)} />}
            <PotArt food={K.plated ? 0 : K.vegs.filter((v) => v.stage === 2).length} cooked={K.cooked && !K.plated} t={t} cooking={cooking} />
          </g>

          {/* counter */}
          {!wide && <rect x={0} y={404} width={W} height={14} fill="#E0AC72" />}
          {wide && <rect x={30} y={262} width={210} height={120} rx={18} fill="#F3DDB5" stroke="#C9925A" strokeWidth={3} />}
          {wide && <rect x={540} y={262} width={230} height={120} rx={18} fill="#F3DDB5" stroke="#C9925A" strokeWidth={3} />}

          {/* basket */}
          {K.vegs.some((v) => v.stage === 0) && (
            <g data-kbasket="1" transform={"translate(" + L.basket.x + " " + (L.basket.y + 14) + ") scale(" + (wide ? 1.5 : 1.9) + ")"} pointerEvents="none">
              <BasketArt basket={{ tea: 0, corn: 0, tomato: 0 }} />
            </g>
          )}

          {/* vegetables */}
          {K.vegs.map((v, i) => {
            if (v.stage >= 2) return null;
            const q = kitchenVegPos(i);
            const held = kc !== null && kc.i === i;
            const x = held ? kc.x : q.x;
            const y = held ? kc.y - (kc.moved ? 20 : 0) : q.y;
            const fresh = !K.starter;
            return (
              <g key={i} data-kveg={i} data-crop={v.crop} data-stage={v.stage} data-fresh={fresh ? "yes" : "no"} transform={"translate(" + x + " " + y + ")"} style={{ cursor: "grab" }}>
                <circle r={40} fill="transparent" />
                {fresh && v.stage === 0 && <circle r={32} fill="#FFF3B8" opacity={0.5 + 0.3 * Math.sin(t * 6 + i)} />}
                <g transform={"scale(" + (held ? 1.25 : 1.05) + ")"}>
                  <CropArt crop={v.crop} />
                </g>
                {v.stage === 1 && (
                  <g transform="translate(18 -18)">
                    <path d={STAR} transform="scale(0.55)" fill="#FFFFFF" stroke="#8FC8EE" strokeWidth={2} />
                  </g>
                )}
              </g>
            );
          })}

          {/* splashes and sparkles */}
          {K.fx
            .filter((f) => t - f.born < 1.2)
            .map((f, i) => {
              const age = t - f.born;
              if (f.kind === "splash") return <circle key={i} cx={f.x} cy={f.y - Math.sin(age * Math.PI) * 30} r={5 * (1 - age / 1.4)} fill="#9FD3F5" opacity={1 - age / 1.2} pointerEvents="none" />;
              return <path key={i} d={STAR} transform={"translate(" + f.x + " " + f.y + ") scale(" + (0.6 * (1 - age / 1.2) + 0.2) + ")"} fill="#FFFFFF" stroke="#FFD34D" strokeWidth={2} opacity={1 - age / 1.2} pointerEvents="none" />;
            })}

          {/* plate */}
          <g data-kplate="1" transform={"translate(" + L.plate.x + " " + L.plate.y + ")"} style={{ cursor: K.cooked && !K.plated ? "pointer" : "default" }}>
            <circle r={64} fill="transparent" />
            {K.cooked && !K.plated && <ellipse rx={66} ry={34} fill="#FFF3B8" opacity={0.5 + 0.3 * Math.sin(t * 6)} />}
            {K.plated ? <StewPlateArt s={1.25} /> : (
              <g stroke={INK} strokeWidth={2.5}>
                <ellipse rx={60} ry={22} fill="#FFFFFF" />
                <ellipse rx={42} ry={14} fill="#F4F8FC" stroke="#D6E2EE" strokeWidth={2} />
              </g>
            )}
          </g>

          {K.plated && (
            <g pointerEvents="none">
              <Sparkles x={L.plate.x} y={L.plate.y - 10} t={t} n={8} spread={70} />
              {t - K.platedAt < 5 && <Confetti W={W} H={H} t={t} />}
            </g>
          )}

          {/* starter: go to the garden to pick vegetables */}
          {K.starter && !K.plated && gardenBtn(wide ? 300 : 64, wide ? 322 : 572)}

          {/* carry the cooked dish to the tea party */}
          {K.plated && (
            <g
              data-go="tea"
              data-carry-dish="1"
              role="button"
              aria-label="Take the veggie dish to the tea party"
              transform={"translate(" + (wide ? 300 : 336) + " " + (wide ? 322 : 572) + ") scale(" + (1 + 0.06 * Math.sin(t * 4)) + ")"}
              onPointerDown={(e: PointerEvent<SVGGElement>) => {
                e.stopPropagation();
                go("tea");
              }}
              style={{ cursor: "pointer" }}
            >
              <circle r={44} fill="transparent" />
              <circle r={34} cy={4} fill="#F0C9A8" />
              <circle r={34} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={5} />
              <g transform="translate(-8 4) scale(0.5)">
                <Teapot color="#FF7FAE" dark="#D94C82" />
              </g>
              <g transform="translate(12 8) scale(0.36)">
                <StewPlateArt />
              </g>
            </g>
          )}

          {homeBtn(38, 38, 27)}
          {muteBtn(W - 30, 36)}
        {nudgeRef.current && t - nudgeRef.current.at < 6 && t >= nudgeRef.current.at && (
          <g data-nudge={nudgeRef.current.kind} transform={"translate(" + W / 2 + " " + (screen === "tea" ? (wide ? 150 : 300) : H / 2) + ") scale(" + (wide ? 0.9 : 1) + ")"} pointerEvents="none">
            <rect x={-180} y={-62} width={360} height={124} rx={34} fill="#FFFFFF" fillOpacity={0.95} stroke="#FF5C8D" strokeWidth={5} />
            <g transform="translate(-124 8)"><GrownUpArt /></g>
            <g transform="translate(-72 8)"><KidArt /></g>
            <g transform="translate(-8 0)">
              <path d={HEART} transform="scale(1.3)" fill="#FF8FB8" stroke="#E85C8A" strokeWidth={2} />
            </g>
            <circle cx={92} cy={0} r={44} fill="#FFF3E6" stroke="#F2B48C" strokeWidth={3} />
            <NudgeIcon kind={nudgeRef.current.kind} />
            <g transform="translate(92 -44) scale(0.9)">
              <circle r={15} fill="#5FB35A" stroke="#FFFFFF" strokeWidth={3} />
              <path d="M -7 1 L -2 6 L 8 -5" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        )}
        </svg>
      </div>
    );
  }

  if (screen === "garden") {
    const gd = garden.current;
    const pos = plotPos(wide);
    const tools = gardenToolPos(wide);
    const gc = gcarry.current;
    const groundY = wide ? 236 : 380;
    const pw = wide ? 170 : 108;
    const ph = wide ? 50 : 44;
    const hint = t - gd.hintAt < 1.6;
    const needed = (id: string): boolean => {
      if (!hint) return false;
      if (id === "shovel") return gd.plots.some((p) => p.stage === "grass");
      if (id.startsWith("seed_")) return gd.plots.some((p) => p.stage === "dug");
      if (id === "can") return gd.plots.some((p) => p.stage === "seed" || p.stage === "growing");
      if (id === "basket") return gd.plots.some((p) => p.stage === "ripe");
      return false;
    };
    const overPlot = gc && gc.moved ? plotAt(gc.x, gc.y) : -1;
    const toolArt = (id: string): ReactNode => {
      if (id === "shovel") return <ShovelArt />;
      if (id === "can") return <WateringCanArt />;
      if (id === "basket") return <BasketArt basket={gd.basket} />;
      if (id === "seed_flower") return <SeedPacketArt crop={FLOWERS[gd.nextFlower % FLOWERS.length]} />;
      return <SeedPacketArt crop={id.slice(5) as Crop} />;
    };
    const flyP = gd.flyCrop ? (t - gd.flyAt) / 0.9 : 2;
    const basketP = tools.basket;
    return (
      <div style={wrapStyle}>
        <svg
          viewBox={"0 0 " + W + " " + H}
          role="application"
          aria-label="Garden. Dig with the shovel, plant seeds, water them, and pick the harvest into the basket."
          onPointerDown={gardenDown}
          onPointerMove={gardenMove}
          onPointerUp={gardenUp}
          onPointerCancel={() => {
            gcarry.current = null;
          }}
          style={svgStyle}
        >
          <rect width={W} height={H} fill="#BFE6FA" />
          <circle cx={wide ? 500 : 248} cy={wide ? 58 : 78} r={wide ? 28 : 24} fill="#FFE27A" stroke="#F2C14E" strokeWidth={3} />
          {[
            { x: 70, y: wide ? 50 : 100, s: 1 },
            { x: wide ? 330 : 190, y: wide ? 40 : 80, s: 0.8 },
          ].map((c, i) => (
            <g key={i} transform={"translate(" + (c.x + Math.sin(t * 0.3 + i) * 8) + " " + c.y + ") scale(" + c.s + ")"} fill="#FFFFFF" opacity={0.9}>
              <ellipse rx={34} ry={14} />
              <circle cx={-12} cy={-8} r={14} />
              <circle cx={10} cy={-12} r={17} />
            </g>
          ))}
          <path d={"M 0 " + (groundY - 40) + " Q " + W * 0.25 + " " + (groundY - 80) + " " + W * 0.5 + " " + (groundY - 44) + " T " + W + " " + (groundY - 40) + " L " + W + " " + H + " L 0 " + H + " Z"} fill="#A9DD8A" />
          <rect y={groundY} width={W} height={H - groundY} fill="#8FD36F" />
          {Array.from({ length: 26 }, (_, i) => (
            <g key={i} transform={"translate(" + (((i * 71) % W) + 12) + " " + (groundY + 14 + ((i * 37) % Math.max(10, H - groundY - 24))) + ")"}>
              <path d="M 0 0 Q -3 -7 -6 -9 M 0 0 Q 0 -9 1 -12 M 0 0 Q 4 -7 7 -8" fill="none" stroke="#6BBF59" strokeWidth={2} strokeLinecap="round" />
            </g>
          ))}
          {/* fence */}
          <g stroke={INK} strokeWidth={2} strokeLinejoin="round">
            <rect x={0} y={groundY - 62} width={W} height={7} fill="#F3DDB5" />
            <rect x={0} y={groundY - 38} width={W} height={7} fill="#F3DDB5" />
            {Array.from({ length: Math.ceil(W / 60) + 1 }, (_, i) => i * 60 - 8 > W ? null : (
              <path key={i} d={"M " + (i * 60 - 8) + " " + (groundY - 26) + " L " + (i * 60 - 8) + " " + (groundY - 70) + " L " + (i * 60) + " " + (groundY - 80) + " L " + (i * 60 + 8) + " " + (groundY - 70) + " L " + (i * 60 + 8) + " " + (groundY - 26) + " Z"} fill="#FFF1D6" />
            ))}
          </g>

          {gd.plots.map((p, i) => {
            const q = pos[i];
            const g = growthOf(p, t);
            const wet = t < p.wetUntil || p.stage === "growing";
            const soil = p.stage !== "grass";
            const glow = overPlot === i;
            return (
              <g key={i} data-plot={i} data-stage={p.stage} data-crop={p.crop || ""} transform={"translate(" + q.x + " " + q.y + ")"}>
                {glow && <ellipse rx={pw / 2 + 12} ry={ph / 2 + 12} fill="#FFF3B8" opacity={0.8} />}
                <ellipse rx={pw / 2 + 5} ry={ph / 2 + 5} cy={4} fill="#6BBF59" />
                {!soil ? (
                  <g>
                    <ellipse rx={pw / 2} ry={ph / 2} fill="#7BCB62" stroke={INK} strokeWidth={2.5} />
                    {[-0.3, 0, 0.3].map((k, j) => (
                      <g key={j} transform={"translate(" + k * pw + " " + (j === 1 ? -4 : 4) + ")"}>
                        <path d="M 0 6 Q -4 -4 -9 -8 M 0 6 Q 0 -6 2 -12 M 0 6 Q 5 -3 10 -6" fill="none" stroke="#4F8F3E" strokeWidth={2.5} strokeLinecap="round" />
                      </g>
                    ))}
                    <Flower x={-pw * 0.32} y={6} s={0.55} c="#FF9EC2" />
                    <Flower x={pw * 0.34} y={-2} s={0.5} c="#FFFFFF" />
                  </g>
                ) : (
                  <g>
                    <ellipse rx={pw / 2} ry={ph / 2} fill={wet && p.stage !== "dug" ? "#7A4E30" : "#9A6640"} stroke={INK} strokeWidth={2.5} />
                    {p.stage === "dug" && (
                      <g>
                        <ellipse rx={pw * 0.26} ry={ph * 0.26} cy={2} fill="#6E4527" />
                        <circle cx={-pw * 0.3} cy={-6} r={4} fill="#7A4E30" />
                        <circle cx={pw * 0.32} cy={4} r={5} fill="#7A4E30" />
                      </g>
                    )}
                    {wet && p.stage !== "dug" && (
                      <g fill="#5E3A22" opacity={0.6}>
                        <ellipse cx={-pw * 0.28} cy={5} rx={9} ry={4} />
                        <ellipse cx={pw * 0.3} cy={-3} rx={8} ry={3.5} />
                      </g>
                    )}
                    <g stroke="#7A4E30" strokeWidth={2} strokeLinecap="round">
                      <path d={"M " + -pw * 0.36 + " -8 L " + -pw * 0.2 + " -10"} />
                      <path d={"M " + pw * 0.22 + " 10 L " + pw * 0.38 + " 8"} />
                    </g>
                  </g>
                )}
                {(p.stage === "seed" || p.stage === "growing" || p.stage === "ripe") && (
                  <g transform="translate(0 2)">
                    <PlantArt crop={p.crop} stage={p.stage} g={g} t={t + i} wet={wet} />
                  </g>
                )}
                {p.stage === "ripe" && (
                  <g transform={"translate(0 " + (wide ? -118 : -104) + ") scale(" + (1 + 0.08 * Math.sin(t * 5)) + ")"} pointerEvents="none">
                    <circle r={15} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={3} />
                    <path d="M -7 1 L -2 6 L 8 -5" fill="none" stroke="#FF5C8D" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                )}
                {t < p.wetUntil && (
                  <g fill="#7CCBF2" stroke="#4A9FD0" strokeWidth={1.5}>
                    {[0, 1, 2].map((k) => {
                      const f = (t * 1.6 + k / 3) % 1;
                      return <path key={k} d="M 0 -6 Q 4 0 0 4 Q -4 0 0 -6 Z" transform={"translate(" + ((k - 1) * 22) + " " + (-80 + f * 60) + ")"} opacity={1 - f * 0.6} />;
                    })}
                  </g>
                )}
              </g>
            );
          })}

          {/* v1.3.0: friends plant the garden by themselves */}
          {(() => {
            const Hs = helpers.current;
            const guestsL = guests.current;
            const order = [...Hs.list].sort((a, b) => a.y - b.y);
            return (
              <g data-helpers={Hs.auto ? "on" : "off"}>
                {order.map((h) => {
                  const g = guestsL[h.i];
                  const tool = h.act === "dig" ? "shovel" : h.act === "plant" ? "seed_" + h.crop : h.act === "water" ? "can" : null;
                  return (
                    <g key={h.i} data-helper={g.name} data-act={h.act} transform={"translate(" + h.x + " " + h.y + ") scale(" + (wide ? 0.72 : 0.66) + ")"} style={{ cursor: "pointer" }}>
                      <ellipse cy={2} rx={26} ry={6} fill="#5FA85A" opacity={0.35} />
                      <rect x={-40} y={-125} width={80} height={130} fill="transparent" />
                      <GardenFriend guest={g} look={look} t={t} act={h.act} actT={t - h.actAt} walk={h.walkPhase} face={h.face} tool={tool} />
                    </g>
                  );
                })}
              </g>
            );
          })()}

          {/* tool shelf */}
          <rect x={wide ? 16 : 10} y={wide ? 278 : 412} width={wide ? 768 : 380} height={wide ? 108 : 224} rx={26} fill="#FFF1D6" stroke="#E0AC72" strokeWidth={3} />

          {Object.keys(tools).map((id) => {
            const tp = tools[id];
            const held = gc !== null && gc.kind === id;
            const r = wide ? 40 : 40;
            return (
              <g key={id} data-gtool={id} role="button" aria-label={id} transform={"translate(" + tp.x + " " + tp.y + ")"} opacity={held ? 0.3 : 1} style={{ cursor: "grab" }}>
                <circle r={r + 8} fill="transparent" />
                {needed(id) && <circle r={r + 6} fill="#FFF3B8" opacity={0.6 + 0.35 * Math.sin(t * 7)} />}
                <circle r={r} cy={4} fill="#F0C9A8" />
                <circle r={r} fill="#FFFFFF" stroke={needed(id) ? "#FF5C8D" : "#F2B48C"} strokeWidth={needed(id) ? 5 : 3} />
                <g transform={"scale(" + (id === "basket" ? 1.15 : 1.2) + ")"}>{toolArt(id)}</g>
                {id === "basket" && CROPS.reduce((a, k) => a + gd.basket[k], 0) > 0 && (
                  <g transform={"translate(" + r * 0.72 + " " + (-r * 0.72) + ")"}>
                    <circle r={15} fill="#FF5C8D" stroke="#FFFFFF" strokeWidth={3} />
                    <text textAnchor="middle" y={6} fontSize={18} fontWeight={700} fill="#FFFFFF" fontFamily="sans-serif">
                      {CROPS.reduce((a, k) => a + gd.basket[k], 0)}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {gd.fx.map((f, i) => {
            const a = Math.max(0, t - f.born);
            if (f.kind === "dirt") return <circle key={i} cx={f.x} cy={f.y - a * 40 + a * a * 60} r={4} fill="#7A4E30" opacity={Math.max(0, 1 - a)} />;
            return null;
          })}

          {gd.flyCrop && flyP < 1 && flyP >= 0 && (
            <g
              transform={
                "translate(" +
                (gd.flyFrom.x + (basketP.x - gd.flyFrom.x) * ease(flyP)) +
                " " +
                (gd.flyFrom.y + (basketP.y - 20 - gd.flyFrom.y) * ease(flyP) - Math.sin(flyP * Math.PI) * 60) +
                ") scale(" + (1 - 0.4 * flyP) + ")"
              }
              pointerEvents="none"
            >
              <CropArt crop={gd.flyCrop} />
            </g>
          )}

          {gc && (
            <g transform={"translate(" + gc.x + " " + (gc.y - 26) + ") scale(1.35)"} pointerEvents="none">
              {toolArt(gc.kind)}
            </g>
          )}

          {garden.current.basket.corn + garden.current.basket.tomato > 0 && (
            <g
              data-go="kitchen"
              role="button"
              aria-label="Take the vegetables to the kitchen"
              transform={"translate(" + (wide ? 160 : 118) + " 38) scale(" + (1 + 0.06 * Math.sin(t * 4)) + ")"}
              onPointerDown={(e: PointerEvent<SVGGElement>) => {
                e.stopPropagation();
                go("kitchen");
              }}
              style={{ cursor: "pointer" }}
            >
              <circle r={42} fill="transparent" />
              <circle r={31} fill="#FFF3B8" stroke="#E8763A" strokeWidth={5} />
              <g transform="scale(0.72)">
                <BasketToKitchenIcon />
              </g>
            </g>
          )}
          <g data-go="craft" role="button" aria-label="Go to the craft table" transform={"translate(" + (wide ? 668 : 356) + " " + (wide ? 112 : 128) + ")"} onPointerDown={(e: PointerEvent<SVGGElement>) => { e.stopPropagation(); go("craft"); }} style={{ cursor: "pointer" }}>
            <circle r={30} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={4} />
            <rect x={-12} y={-10} width={24} height={20} rx={3} fill="#FFF6EC" stroke={INK} strokeWidth={2} />
            <path d={HEART} transform="scale(0.45)" fill="#FF8FB8" />
          </g>
          {gd.bouquet > 0 && (
            <g data-bouquet={gd.bouquet} transform={"translate(" + (wide ? 700 : 366) + " " + (wide ? 228 : 356) + ") scale(1.15)"}>
              <ellipse cy={18} rx={22} ry={8} fill="#E8B87A" stroke={INK} strokeWidth={2} />
              <path d="M -20 8 L 20 8 L 14 28 L -14 28 Z" fill="#F2C99A" stroke={INK} strokeWidth={2.2} />
              <path d="M -16 8 Q 0 -2 16 8" fill="none" stroke="#C9925A" strokeWidth={3} />
              <g transform="translate(-10 -6) scale(0.55)"><CropArt crop="daisy" /></g>
              <g transform="translate(10 -10) scale(0.55)"><CropArt crop="rose" /></g>
              <g transform="translate(0 -18) scale(0.5)"><CropArt crop="sunflower" /></g>
              <g transform="translate(-2 -2) scale(0.42)"><CropArt crop="tulip" /></g>
            </g>
          )}
          {homeBtn(38, 38, 27)}
          <g
            data-ghelp="1"
            role="button"
            aria-label="Friends plant the garden"
            transform={"translate(" + (wide ? 744 : 44) + " " + (wide ? 112 : 112) + ") scale(" + (1 + (helpers.current.auto ? 0 : 0.05 * Math.sin(t * 4))) + ")"}
            onPointerDown={(e: PointerEvent<SVGGElement>) => {
              e.stopPropagation();
              startSound();
              startHelpers();
            }}
            style={{ cursor: "pointer" }}
          >
            <circle r={34} fill="transparent" />
            <circle r={28} fill="#FFFFFF" stroke={helpers.current.auto ? "#FF5C8D" : "#5FB35A"} strokeWidth={helpers.current.auto ? 5 : 4} />
            <g transform="scale(0.8)">
              <HelperButtonIcon />
            </g>
          </g>
          {muteBtn(W - 30, 36)}
          <g
            data-go="quest"
            role="button"
            aria-label="Tea quest"
            transform={"translate(" + W / 2 + " 38) scale(" + (1 + 0.05 * Math.sin(t * 4)) + ")"}
            onPointerDown={(e: PointerEvent<SVGGElement>) => {
              e.stopPropagation();
              go("quest");
            }}
            style={{ cursor: "pointer" }}
          >
            <circle r={42} fill="transparent" />
            <circle r={31} fill="#FFFFFF" stroke="#D9A441" strokeWidth={5} />
            <g transform="scale(0.8)">
              <QuestIcon />
            </g>
            {quest.current.step >= 5 && quest.current.step < 6 && (
              <g transform="translate(22 -22)">
                <path d={STAR} transform="scale(0.8)" fill="#FFC94D" stroke="#D99416" strokeWidth={2} />
              </g>
            )}
          </g>
          <g
            data-go="tea"
            role="button"
            aria-label="Go to the tea party"
            transform={"translate(" + (W - 104) + " 38) scale(" + (1 + 0.05 * Math.sin(t * 4)) + ")"}
            onPointerDown={(e: PointerEvent<SVGGElement>) => {
              e.stopPropagation();
              go("tea");
            }}
            style={{ cursor: "pointer" }}
          >
            <circle r={42} fill="transparent" />
            <circle r={31} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={5} />
            <g transform="translate(0 3) scale(0.56)">
              <Teapot color="#FF7FAE" dark="#D94C82" />
            </g>
          </g>
        {nudgeRef.current && t - nudgeRef.current.at < 6 && t >= nudgeRef.current.at && (
          <g data-nudge={nudgeRef.current.kind} transform={"translate(" + W / 2 + " " + (screen === "tea" ? (wide ? 150 : 300) : H / 2) + ") scale(" + (wide ? 0.9 : 1) + ")"} pointerEvents="none">
            <rect x={-180} y={-62} width={360} height={124} rx={34} fill="#FFFFFF" fillOpacity={0.95} stroke="#FF5C8D" strokeWidth={5} />
            <g transform="translate(-124 8)"><GrownUpArt /></g>
            <g transform="translate(-72 8)"><KidArt /></g>
            <g transform="translate(-8 0)">
              <path d={HEART} transform="scale(1.3)" fill="#FF8FB8" stroke="#E85C8A" strokeWidth={2} />
            </g>
            <circle cx={92} cy={0} r={44} fill="#FFF3E6" stroke="#F2B48C" strokeWidth={3} />
            <NudgeIcon kind={nudgeRef.current.kind} />
            <g transform="translate(92 -44) scale(0.9)">
              <circle r={15} fill="#5FB35A" stroke="#FFFFFF" strokeWidth={3} />
              <path d="M -7 1 L -2 6 L 8 -5" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        )}
        </svg>
      </div>
    );
  }

  if (screen === "makeup") {
    const M = makeup.current;
    const pick = (kind: string, k: number) => {
      startSound();
      if (kind === "blush") M.blush = !M.blush;
      if (kind === "shadow") M.shadow = M.shadow === k ? -1 : k;
      if (kind === "gloss") M.gloss = M.gloss === k ? -1 : k;
      if (kind === "sticker") M.sticker = M.sticker === k ? -1 : k;
      if (kind === "wash") {
        M.blush = false;
        M.shadow = -1;
        M.gloss = -1;
        M.sticker = -1;
      }
      note(620, 0, 0.12, 0.14, 880);
    };
    return (
      <div style={wrapStyle}>
        <svg viewBox={"0 0 " + W + " " + H} role="application" aria-label="Doll makeup. Tap blush, eyeshadow, lip gloss, and stickers. Wash cloth wipes it clean." data-screen="makeup" data-blush={M.blush ? "yes" : "no"} data-shadow={M.shadow} data-sticker={M.sticker} style={svgStyle}>
          <rect width={W} height={H} fill="#FFEAF3" />
          <g transform={"translate(" + W / 2 + " " + (wide ? 150 : 230) + ") scale(" + (wide ? 2.0 : 2.3) + ")"}>
            <Face guest={doll} happy={true} chewing={false} blink={false} time={t} look={look} paint={M} />
          </g>
          <g data-makeup="blush" transform={"translate(" + (wide ? 120 : 48) + " " + (wide ? 300 : 430) + ")"} onPointerDown={() => pick("blush", 0)} style={{ cursor: "pointer" }}>
            <circle r={26} fill="#FFD3E3" stroke="#FF5C8D" strokeWidth={3} />
            <ellipse rx={12} ry={8} fill="#FF8FB1" />
          </g>
          {SHADOW_COLORS.map((c, i) => (
            <g key={c} data-makeup={"shadow" + i} transform={"translate(" + (wide ? 210 + i * 68 : 112 + i * 58) + " " + (wide ? 300 : 430) + ")"} onPointerDown={() => pick("shadow", i)} style={{ cursor: "pointer" }}>
              <circle r={24} fill={c} stroke={M.shadow === i ? "#FF5C8D" : INK} strokeWidth={3} />
            </g>
          ))}
          {GLOSS_COLORS.map((c, i) => (
            <g key={c} data-makeup={"gloss" + i} transform={"translate(" + (wide ? 160 + i * 64 : 56 + i * 56) + " " + (wide ? 352 : 508) + ")"} onPointerDown={() => pick("gloss", i)} style={{ cursor: "pointer" }}>
              <rect x={-10} y={-18} width={20} height={36} rx={8} fill={c} stroke={M.gloss === i ? "#FF5C8D" : INK} strokeWidth={2.5} />
            </g>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <g key={i} data-makeup={"sticker" + i} transform={"translate(" + (wide ? 340 + i * 64 : 188 + i * 52) + " " + (wide ? 352 : 508) + ")"} onPointerDown={() => pick("sticker", i)} style={{ cursor: "pointer" }}>
              <circle r={22} fill="#FFFFFF" stroke="#F2B48C" strokeWidth={3} />
              {i === 0 && <path d={HEART} transform="scale(0.8)" fill="#FF7FAE" />}
              {i === 1 && <path d={STAR} transform="scale(0.7)" fill="#FFC94D" />}
              {i === 2 && <ellipse rx={10} ry={6} fill="#C7B0F5" />}
              {i === 3 && <Flower x={0} y={0} s={1.4} c="#FF9EBB" />}
            </g>
          ))}
          <g data-makeup="wash" transform={"translate(" + (wide ? 700 : 200) + " " + (wide ? 340 : 590) + ")"} onPointerDown={() => pick("wash", 0)} style={{ cursor: "pointer" }}>
            <circle r={28} fill="#FFFFFF" stroke="#5BAEE0" strokeWidth={4} />
            <rect x={-14} y={-10} width={28} height={20} rx={6} fill="#DDF3FF" stroke={INK} strokeWidth={2} />
          </g>
          {homeBtn(38, 38, 27)}
          {muteBtn(W - 30, 36)}
        </svg>
      </div>
    );
  }

  if (screen === "craft") {
    const C = craft.current;
    const place = (x: number, y: number) => {
      if (!C.pick) return;
      C.bits.push({ kind: C.pick, x, y, color: C.color });
      note(700, 0, 0.1, 0.14, 980);
    };
    return (
      <div style={wrapStyle}>
        <svg
          viewBox={"0 0 " + W + " " + H}
          role="application"
          aria-label="Craft table. Pick a sticker or flower, then tap the card or crown."
          data-screen="craft"
          data-craft-bits={C.bits.length}
          style={svgStyle}
          onPointerDown={(e: PointerEvent<SVGSVGElement>) => {
            const p = scenePoint(e);
            const card = wide ? { x: 400, y: 190 } : { x: 200, y: 250 };
            if (Math.hypot(p.x - card.x, p.y - card.y) < 110) place(p.x - card.x, p.y - card.y);
          }}
        >
          <rect width={W} height={H} fill="#FFF1DE" />
          <rect x={wide ? 80 : 24} y={wide ? 70 : 120} width={wide ? 640 : 352} height={wide ? 250 : 280} rx={24} fill="#F6D7C3" stroke="#E0AC72" strokeWidth={3} />
          <g data-craft-card="1" transform={"translate(" + (wide ? 400 : 200) + " " + (wide ? 190 : 250) + ")"}>
            {C.mode === "card" ? (
              <rect x={-90} y={-70} width={180} height={140} rx={12} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
            ) : (
              <path d="M -80 40 L -80 -10 L -50 -40 L -20 -10 L 0 -50 L 20 -10 L 50 -40 L 80 -10 L 80 40 Z" fill="#FFE08A" stroke={INK} strokeWidth={3} />
            )}
            {C.bits.map((b, i) => (
              <g key={i} transform={"translate(" + b.x + " " + b.y + ")"}>
                {b.kind === "heart" && <path d={HEART} fill={b.color} />}
                {b.kind === "star" && <path d={STAR} fill={b.color} />}
                {b.kind === "flower" && <Flower x={0} y={0} s={1.6} c={b.color} />}
                {b.kind === "daisy" && <g transform="scale(0.55)"><CropArt crop="daisy" /></g>}
                {b.kind === "rose" && <g transform="scale(0.5)"><CropArt crop="rose" /></g>}
              </g>
            ))}
          </g>
          {[
            { id: "heart", x: wide ? 120 : 42 },
            { id: "star", x: wide ? 190 : 100 },
            { id: "flower", x: wide ? 260 : 158 },
            { id: "daisy", x: wide ? 330 : 216 },
            { id: "rose", x: wide ? 400 : 274 },
          ].map((s) => (
            <g key={s.id} data-sticker={s.id} transform={"translate(" + s.x + " " + (wide ? 350 : 470) + ")"} onPointerDown={(e: PointerEvent<SVGGElement>) => { e.stopPropagation(); C.pick = s.id; }} style={{ cursor: "pointer" }}>
              <circle r={24} fill={C.pick === s.id ? "#FFE0EC" : "#FFFFFF"} stroke="#FF5C8D" strokeWidth={3} />
              {s.id === "heart" && <path d={HEART} transform="scale(0.7)" fill={C.color} />}
              {s.id === "star" && <path d={STAR} transform="scale(0.65)" fill={C.color} />}
              {s.id === "flower" && <Flower x={0} y={0} s={1.3} c={C.color} />}
              {s.id === "daisy" && <g transform="scale(0.4)"><CropArt crop="daisy" /></g>}
              {s.id === "rose" && <g transform="scale(0.38)"><CropArt crop="rose" /></g>}
            </g>
          ))}
          {["#FF8FB8", "#7CCBF2", "#FFC94D", "#B79CF2"].map((c, i) => (
            <g key={c} data-crayon={i} transform={"translate(" + (wide ? 500 + i * 50 : 50 + i * 48) + " " + (wide ? 350 : 540) + ")"} onPointerDown={(e: PointerEvent<SVGGElement>) => { e.stopPropagation(); C.color = c; }} style={{ cursor: "pointer" }}>
              <rect x={-8} y={-18} width={16} height={36} rx={4} fill={c} stroke={INK} strokeWidth={2} />
            </g>
          ))}
          <g data-craft-mode="1" transform={"translate(" + (wide ? 694 : 348) + " " + (wide ? 350 : 470) + ")"} onPointerDown={(e: PointerEvent<SVGGElement>) => { e.stopPropagation(); C.mode = C.mode === "card" ? "crown" : "card"; C.bits = []; }} style={{ cursor: "pointer" }}>
            <circle r={24} fill="#FFFFFF" stroke="#8E63D9" strokeWidth={3} />
            <path d="M -12 8 L -12 -4 L -4 2 L 0 -10 L 4 2 L 12 -4 L 12 8 Z" fill="#FFE08A" stroke={INK} strokeWidth={1.6} />
          </g>
          <g data-craft-reset="1" transform={"translate(" + (wide ? 756 : 340) + " " + (wide ? 350 : 600) + ")"} onPointerDown={(e: PointerEvent<SVGGElement>) => { e.stopPropagation(); C.bits = []; C.pick = null; }} style={{ cursor: "pointer" }}>
            <circle r={24} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={3} />
            <path d="M -8 2 A 10 10 0 1 1 6 -6" fill="none" stroke="#FF5C8D" strokeWidth={3} />
          </g>
          {homeBtn(38, 38, 27)}
          {muteBtn(W - 30, 36)}
        </svg>
      </div>
    );
  }

  if (screen === "brush" || screen === "comb" || screen === "sweep") {
    const brush = screen === "brush";
    const comb = screen === "comb";
    const clean = brush ? teethClean.current : comb ? hairProg.current : sweep.current.crumbs.filter((c) => c.gone).length / sweep.current.crumbs.length;
    const hc = habitCarry.current;
    return (
      <div style={wrapStyle}>
        <svg
          viewBox={"0 0 " + W + " " + H}
          role="application"
          aria-label={brush ? "Brush teeth. Tap or drag the toothbrush to make foam and sparkles." : comb ? "Comb hair. Tap or drag the comb to smooth messy hair." : "Sweep. Tap or drag the broom to sweep crumbs into the dustpan."}
          data-screen={screen}
          data-progress={clean.toFixed(2)}
          onPointerDown={habitDown}
          onPointerMove={habitMove}
          onPointerUp={habitUp}
          onPointerCancel={habitUp}
          style={svgStyle}
        >
          <rect width={W} height={H} fill={brush ? "#DDF3FF" : comb ? "#EDE6FF" : "#FFF4D6"} />
          {brush && (
            <g>
              <g transform={"translate(" + W / 2 + " " + (wide ? 180 : 270) + ") scale(" + (wide ? 2.1 : 2.4) + ")"}>
                <Face guest={doll} happy={false} chewing={false} blink={false} time={t} look={look} />
                <g data-brush-smile="1">
                  <ellipse cx={0} cy={16} rx={20} ry={10} fill={SKINS[look.skin]} stroke="none" />
                  <path d="M -18 13 Q 0 32 18 13 Q 0 21 -18 13 Z" fill="#E36B86" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
                  <path d="M -14 15 Q 0 19 14 15" fill="none" stroke="#C94B6A" strokeWidth={1.1} />
                  {clean > 0.05 && clean < 1 && [-16, -11, 12, 17, -8, 9].map((x, i) => (
                    <circle key={"foam" + i} cx={x} cy={18 + (i % 2) * 5 + Math.sin(t * 7 + i) * 0.8} r={2.4 + (i % 3) * 0.4} fill="#FFFFFF" stroke="#C5E4F4" strokeWidth={0.6} opacity={0.95} />
                  ))}
                  {[-11, -6.5, -2.2, 2.2, 6.5, 11].map((x) => (
                    <ellipse key={x} data-tooth="1" cx={x} cy={15.4 + Math.abs(x) * 0.12} rx={2.05} ry={2.7} fill={clean >= 1 ? "#FFFFFF" : "#FFF8EE"} stroke="#E7D3C4" strokeWidth={0.6} />
                  ))}
                </g>
              </g>
              {clean > 0.05 && clean < 1 && [0, 1, 2, 3, 4, 5].map((i) => (
                <circle key={i} cx={W / 2 + (i < 3 ? -78 : 42) + (i % 3) * 16} cy={(wide ? 248 : 348) + Math.sin(t * 6 + i) * 4} r={8 + (i % 3)} fill="#FFFFFF" stroke="#BFE0F5" strokeWidth={2} opacity={0.92} />
              ))}
              {clean >= 1 && <Sparkles x={W / 2} y={wide ? 200 : 290} t={t} n={12} spread={86} />}
              <g transform={"translate(" + (hc ? hc.x : W / 2 + 90) + " " + (hc ? hc.y : (wide ? 300 : 460)) + ") rotate(-20)"}>
                <ToothbrushArt />
              </g>
            </g>
          )}
          {comb && (
            <g>
              <g transform={"translate(" + W / 2 + " " + (wide ? 180 : 280) + ") scale(" + (wide ? 2.2 : 2.5) + ")"}>
                <Face guest={doll} happy={hairNeat.current} chewing={false} blink={false} time={t} look={look} />
                {!hairNeat.current && (
                  <g stroke={HAIRS[look.hair]} strokeWidth={3} fill="none" strokeLinecap="round" data-messy-hair="1">
                    <path d="M -30 -26 Q -46 -4 -32 16" />
                    <path d="M 28 -28 Q 46 -2 34 18" />
                    <path d="M -10 -38 Q 4 -52 16 -34" />
                  </g>
                )}
              </g>
              {hairNeat.current && <Sparkles x={W / 2} y={wide ? 160 : 250} t={t} n={10} spread={70} />}
              <g transform={"translate(" + (hc ? hc.x : W / 2 + 100) + " " + (hc ? hc.y : (wide ? 310 : 470)) + ")"}>
                <CombArt />
              </g>
            </g>
          )}
          {screen === "sweep" && (
            <g>
              <rect y={wide ? 120 : 160} width={W} height={H} fill="#F6D7C3" />
              {sweep.current.crumbs.map((c, i) =>
                c.gone ? null : (
                  <g key={i} data-crumb={i} transform={"translate(" + c.x + " " + c.y + ")"}>
                    <ellipse rx={10} ry={7} fill="#C4A484" stroke={INK} strokeWidth={2} />
                    <circle cx={4} cy={-2} r={3} fill="#A88868" />
                  </g>
                )
              )}
              <g data-dustpan="1" transform={"translate(" + (wide ? 620 : 236) + " " + (wide ? 320 : 548) + ") scale(1.35)"}>
                <path d="M -28 0 L 28 0 L 22 22 L -22 22 Z" fill="#E8A0C0" stroke={INK} strokeWidth={2.5} />
                {sweep.current.dustpan > 0 && <circle r={6} fill="#C4A484" />}
              </g>
              {sweep.current.papers.map((paper, i) =>
                paper.gone ? null : (
                  <g key={"paper" + i} data-paper={i} transform={"translate(" + paper.x + " " + paper.y + ") rotate(-18)"}>
                    <rect x={-12} y={-9} width={24} height={18} rx={2} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
                    <path d="M -6 -2 L 6 -2 M -6 3 L 4 3" stroke="#E0AC72" strokeWidth={1.6} />
                  </g>
                )
              )}
              <g data-trash="1" transform={"translate(" + (wide ? 700 : 328) + " " + (wide ? 250 : 458) + ") scale(1.28)"}>
                <rect x={-22} y={-8} width={44} height={48} rx={6} fill="#B8C4D4" stroke={INK} strokeWidth={2.5} />
                <rect x={-26} y={-18} width={52} height={12} rx={4} fill="#8FA3C8" stroke={INK} strokeWidth={2.5} transform={t < sweep.current.trashOpenUntil ? "rotate(-28 -26 -12)" : undefined} />
                {t < sweep.current.trashOpenUntil && <Sparkles x={0} y={-8} t={t} n={5} spread={28} />}
              </g>
              {sweep.current.doneAt >= 0 && <Sparkles x={W / 2} y={H / 2} t={t} n={12} spread={90} />}
              <g transform={"translate(" + (hc ? hc.x : 80) + " " + (hc ? hc.y : (wide ? 300 : 520)) + ")"}>
                <BroomArt />
              </g>
              <g data-sweep-reset="1" transform={"translate(" + (wide ? 740 : 340) + " " + (wide ? 60 : 600) + ")"} onPointerDown={(e: PointerEvent<SVGGElement>) => { e.stopPropagation(); sweep.current = makeSweep(wide); }} style={{ cursor: "pointer" }}>
                <circle r={26} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={4} />
                <path d="M -8 2 A 10 10 0 1 1 7 -7" fill="none" stroke="#FF5C8D" strokeWidth={3} />
              </g>
            </g>
          )}
          {homeBtn(38, 38, 27)}
          {muteBtn(W - 30, 36)}
          {nudgeRef.current && t - nudgeRef.current.at < 6 && t >= nudgeRef.current.at && (
            <g data-nudge={nudgeRef.current.kind} transform={"translate(" + W / 2 + " " + H / 2 + ") scale(" + (wide ? 0.9 : 1) + ")"} pointerEvents="none">
              <rect x={-180} y={-62} width={360} height={124} rx={34} fill="#FFFFFF" fillOpacity={0.95} stroke="#FF5C8D" strokeWidth={5} />
              <g transform="translate(-124 8)"><GrownUpArt /></g>
              <g transform="translate(-72 8)"><KidArt /></g>
              <g transform="translate(-8 0)">
                <path d={HEART} transform="scale(1.3)" fill="#FF8FB8" stroke="#E85C8A" strokeWidth={2} />
              </g>
              <circle cx={92} cy={0} r={44} fill="#FFF3E6" stroke="#F2B48C" strokeWidth={3} />
              <NudgeIcon kind={nudgeRef.current.kind} />
              <g transform="translate(92 -44) scale(0.9)">
                <circle r={15} fill="#5FB35A" stroke="#FFFFFF" strokeWidth={3} />
                <path d="M -7 1 L -2 6 L 8 -5" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
          )}
        </svg>
      </div>
    );
  }

  if (screen === "bedroom") {
    const B = bedroom.current || (bedroom.current = makeBedroom());
    const L = bedroomLayout(wide);
    const smooth = B.blanket >= 2;
    const smoothing = B.blanket === 1;
    const pull = smoothing ? Math.min(1, (t - B.blanketAt) / 0.8) : smooth ? 1 : 0;
    const done = B.doneAt >= 0;
    const pillowPos = (which: number) => {
      if (B.pillows > 0) return which === 0 ? L.pillowA : L.pillowB;
      return which === 0 ? L.pillowMessA : L.pillowMessB;
    };
    const plush = B.plushHome ? L.plushBed : B.plushX ? { x: B.plushX, y: B.plushY } : L.plushFloor;
    return (
      <div style={wrapStyle}>
        <svg
          viewBox={"0 0 " + W + " " + H}
          role="application"
          aria-label="Bedroom. Smooth the blanket, fluff the pillows, and tuck the bunny on the bed."
          data-screen="bedroom"
          data-blanket={B.blanket}
          data-pillows={B.pillows}
          data-plush={B.plushHome ? "bed" : "floor"}
          data-bed-done={done ? "yes" : "no"}
          onPointerDown={bedDown}
          onPointerMove={bedMove}
          onPointerUp={bedUp}
          onPointerCancel={() => {
            bedCarry.current = null;
          }}
          style={svgStyle}
        >
          <rect width={W} height={H} fill="#FFEAF3" />
          <rect y={wide ? 250 : 470} width={W} height={H} fill="#F6D7C3" />
          {/* window */}
          <g stroke={INK} strokeWidth={3}>
            <rect x={L.window.x} y={L.window.y} width={L.window.w} height={L.window.h} rx={12} fill="#CFEAFA" />
            <path d={"M " + (L.window.x + L.window.w / 2) + " " + L.window.y + " L " + (L.window.x + L.window.w / 2) + " " + (L.window.y + L.window.h)} />
            <path d={"M " + L.window.x + " " + (L.window.y + L.window.h / 2) + " L " + (L.window.x + L.window.w) + " " + (L.window.y + L.window.h / 2)} />
            <path d={"M " + (L.window.x - 8) + " " + L.window.y + " Q " + (L.window.x - 20) + " " + (L.window.y + L.window.h / 2) + " " + (L.window.x - 4) + " " + (L.window.y + L.window.h + 4)} fill="#FFD3E3" />
            <path d={"M " + (L.window.x + L.window.w + 8) + " " + L.window.y + " Q " + (L.window.x + L.window.w + 20) + " " + (L.window.y + L.window.h / 2) + " " + (L.window.x + L.window.w + 4) + " " + (L.window.y + L.window.h + 4)} fill="#FFD3E3" />
          </g>
          <circle cx={L.window.x + L.window.w - 22} cy={L.window.y + 22} r={12} fill={bedroom.current.asleep ? "#F4F1C8" : "#FFE27A"} stroke="#F2C14E" strokeWidth={2} />
          {bedroom.current.asleep && (
            <g>
              <rect width={W} height={H} fill="#2C3358" opacity={0.45} pointerEvents="none" />
              {[0, 1, 2, 3, 4].map((i) => (
                <path key={i} d={STAR} transform={"translate(" + (L.window.x + 18 + i * 18) + " " + (L.window.y + 18 + (i % 2) * 16) + ") scale(0.45)"} fill="#FFF3B8" />
              ))}
            </g>
          )}
          {/* nightstand and lamp */}
          <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
            <rect x={wide ? 22 : 16} y={wide ? 228 : 188} width={64} height={50} rx={8} fill="#F2C99A" />
            <rect x={wide ? 48 : 42} y={wide ? 186 : 146} width={10} height={44} fill="#E0AC72" />
            <path d={"M " + (wide ? 34 : 28) + " " + (wide ? 186 : 146) + " L " + (wide ? 72 : 66) + " " + (wide ? 186 : 146) + " L " + (wide ? 64 : 58) + " " + (wide ? 164 : 124) + " L " + (wide ? 42 : 36) + " " + (wide ? 164 : 124) + " Z"} fill="#FFE08A" />
          </g>
          {/* rug */}
          <ellipse cx={W / 2} cy={wide ? 340 : 548} rx={wide ? 180 : 140} ry={wide ? 28 : 30} fill="#FFD3E3" stroke="#F2A8C4" strokeWidth={3} />

          {/* bed */}
          <g data-bed="1">
            <rect x={L.bed.x} y={L.bed.y} width={L.bed.w} height={L.bed.h} rx={16} fill="#F2C99A" stroke={INK} strokeWidth={3} />
            <rect x={L.bed.x + 10} y={L.bed.y + 10} width={L.bed.w - 20} height={L.bed.h - 20} rx={12} fill="#FFF6EC" stroke={INK} strokeWidth={2.5} />
            <g data-blanket="1" style={{ cursor: "pointer" }}>
              {smooth || smoothing ? (
                <path
                  d={"M " + (L.bed.x + 16) + " " + (L.bed.y + 70 - pull * 8) + " L " + (L.bed.x + L.bed.w - 16) + " " + (L.bed.y + 70 - pull * 8) + " L " + (L.bed.x + L.bed.w - 18) + " " + (L.bed.y + L.bed.h - 18) + " L " + (L.bed.x + 18) + " " + (L.bed.y + L.bed.h - 18) + " Z"}
                  fill="#FF9EBB"
                  stroke={INK}
                  strokeWidth={2.5}
                />
              ) : (
                <path
                  d={"M " + (L.bed.x + 24) + " " + (L.bed.y + 88) + " Q " + (L.bed.x + 80) + " " + (L.bed.y + 60) + " " + (L.bed.x + 140) + " " + (L.bed.y + 100) + " Q " + (L.bed.x + 210) + " " + (L.bed.y + 140) + " " + (L.bed.x + L.bed.w - 30) + " " + (L.bed.y + 96) + " L " + (L.bed.x + L.bed.w - 28) + " " + (L.bed.y + L.bed.h - 24) + " Q " + (L.bed.x + 160) + " " + (L.bed.y + L.bed.h - 8) + " " + (L.bed.x + 30) + " " + (L.bed.y + L.bed.h - 30) + " Z"}
                  fill="#FF9EBB"
                  stroke={INK}
                  strokeWidth={2.5}
                />
              )}
            </g>
            {[0, 1].map((i) => {
              const p = pillowPos(i);
              return (
                <g key={i} data-pillow={i} transform={"translate(" + p.x + " " + p.y + ") rotate(" + (B.pillows > 0 ? 0 : i === 0 ? -18 : 14) + ")"} style={{ cursor: "pointer" }}>
                  <rect x={-34} y={-16} width={68} height={32} rx={12} fill="#FFFFFF" stroke={INK} strokeWidth={2.5} />
                </g>
              );
            })}
          </g>

          {/* plush bunny */}
          <g data-plush="1" transform={"translate(" + plush.x + " " + plush.y + ")"} style={{ cursor: "pointer" }}>
            <circle r={36} fill="transparent" />
            <ellipse cy={10} rx={16} ry={14} fill="#F6EDFB" stroke={INK} strokeWidth={2.4} />
            <circle cy={-8} r={13} fill="#F6EDFB" stroke={INK} strokeWidth={2.4} />
            <ellipse cx={-7} cy={-24} rx={4} ry={12} fill="#F6EDFB" stroke={INK} strokeWidth={2} />
            <ellipse cx={7} cy={-24} rx={4} ry={12} fill="#F6EDFB" stroke={INK} strokeWidth={2} />
            <circle cx={-4} cy={-9} r={1.6} fill={INK} />
            <circle cx={4} cy={-9} r={1.6} fill={INK} />
          </g>

          {smoothing && <Sparkles x={L.bed.x + L.bed.w / 2} y={L.bed.y + 90} t={t} n={8} spread={70} />}
          {done && !bedroom.current.asleep && (
            <g>
              <Sparkles x={L.bed.x + L.bed.w / 2} y={L.bed.y + 40} t={t} n={10} spread={80} />
              <g data-bed-doll="1" transform={"translate(" + L.doll.x + " " + L.doll.y + ") scale(0.62)"}>
                <DollBody look={look} wave={Math.sin(t * 10) * 14} />
                <Face guest={doll} happy={true} chewing={false} blink={t % 3.7 < 0.14} time={t} look={look} />
              </g>
            </g>
          )}

          <g data-sleep="1" transform={"translate(" + L.sleep.x + " " + L.sleep.y + ")"} style={{ cursor: "pointer" }}>
            <circle r={30} fill="#FFFFFF" stroke="#8E63D9" strokeWidth={4} />
            <path d="M 6 -12 A 14 14 0 1 0 6 12 A 10 10 0 1 1 6 -12" fill="#FFE08A" stroke={INK} strokeWidth={2} />
          </g>
          <g data-vanity="1" transform={"translate(" + L.vanity.x + " " + L.vanity.y + ")"}>
            <rect x={-54} y={16} width={108} height={14} rx={4} fill="#F2C99A" stroke={INK} strokeWidth={2.5} />
            <rect x={-44} y={30} width={9} height={32} fill="#E0AC72" stroke={INK} strokeWidth={2} />
            <rect x={35} y={30} width={9} height={32} fill="#E0AC72" stroke={INK} strokeWidth={2} />
            <ellipse cy={-16} rx={30} ry={34} fill="#E8F6FF" stroke={INK} strokeWidth={3} />
            <ellipse cy={-16} rx={20} ry={24} fill="#FFFFFF" opacity={0.55} />
            <g data-go="comb" transform="translate(-24 8) scale(0.5)"><CombArt /></g>
            <g data-go="makeup" transform="translate(6 4)">
              <rect x={-8} y={-6} width={16} height={12} rx={3} fill="#FF8FB1" stroke={INK} strokeWidth={1.6} />
              <rect x={12} y={-4} width={8} height={14} rx={3} fill="#FF9EBB" stroke={INK} strokeWidth={1.6} />
              <path d={STAR} transform="translate(26 2) scale(0.38)" fill="#FFC94D" stroke={INK} strokeWidth={1.4} />
            </g>
          </g>
          {bedroom.current.asleep && (
            <g data-sleeping="1" pointerEvents="none">
              <g transform={"translate(" + (L.bed.x + L.bed.w / 2) + " " + (L.bed.y + 70) + ") scale(0.7)"}>
                <Face guest={doll} happy={false} chewing={false} blink={true} time={t} look={look} />
              </g>
              <text x={L.bed.x + L.bed.w / 2 + 36} y={L.bed.y + 28} fill="#FFE08A" stroke="#C9A6FF" strokeWidth={1.2} fontSize={30} fontFamily="sans-serif" fontWeight={700}>Zzz</text>
            </g>
          )}

          <g data-bed-reset="1" transform={"translate(" + L.reset.x + " " + L.reset.y + ")"} style={{ cursor: "pointer" }}>
            <circle r={28} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={4} />
            <path d="M -10 2 A 12 12 0 1 1 8 -8" fill="none" stroke="#FF5C8D" strokeWidth={3} strokeLinecap="round" />
            <path d="M 4 -14 L 12 -8 L 4 -4" fill="#FF5C8D" />
          </g>

          {homeBtn(38, 38, 27)}
          {muteBtn(W - 30, 36)}
          {nudgeRef.current && t - nudgeRef.current.at < 6 && t >= nudgeRef.current.at && (
            <g data-nudge={nudgeRef.current.kind} transform={"translate(" + W / 2 + " " + H / 2 + ") scale(" + (wide ? 0.9 : 1) + ")"} pointerEvents="none">
              <rect x={-180} y={-62} width={360} height={124} rx={34} fill="#FFFFFF" fillOpacity={0.95} stroke="#FF5C8D" strokeWidth={5} />
              <g transform="translate(-124 8)"><GrownUpArt /></g>
              <g transform="translate(-72 8)"><KidArt /></g>
              <g transform="translate(-8 0)">
                <path d={HEART} transform="scale(1.3)" fill="#FF8FB8" stroke="#E85C8A" strokeWidth={2} />
              </g>
              <circle cx={92} cy={0} r={44} fill="#FFF3E6" stroke="#F2B48C" strokeWidth={3} />
              <NudgeIcon kind={nudgeRef.current.kind} />
              <g transform="translate(92 -44) scale(0.9)">
                <circle r={15} fill="#5FB35A" stroke="#FFFFFF" strokeWidth={3} />
                <path d="M -7 1 L -2 6 L 8 -5" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
          )}
        </svg>
      </div>
    );
  }

  if (screen === "pond") {
    const P = pond.current;
    const L = pondLayout(wide);
    const boat = { x: L.boat0.x + (L.boat1.x - L.boat0.x) * P.boatP, y: L.boat0.y + (L.boat1.y - L.boat0.y) * P.boatP };
    const onIsland = !P.boarded && (P.phase === "island" || P.boatP > 0.5);
    const dollScale = onIsland ? (wide ? 0.62 : 0.58) : wide ? 0.72 : 0.68;
    const dollAt = P.boarded
      ? { x: boat.x, y: boat.y - 62 }
      : onIsland
        ? L.dollIsland
        : L.dollDock;
    const dip = P.phase === "bite" ? 10 + Math.sin(t * 14) * 6 : Math.sin(t * 3) * 3;
    const rodTip = pondRodTip(dollAt, dollScale);
    const fishing = P.phase === "dock" || P.phase === "wait" || P.phase === "bite";
    return (
      <div style={wrapStyle}>
        <svg
          viewBox={"0 0 " + W + " " + H}
          role="application"
          aria-label="Pond. Fish from the dock, then row the little boat to picnic island."
          data-screen="pond"
          data-pond-phase={P.phase}
          data-catch={P.phase === "caught" ? P.catchKind : -1}
          data-boat={P.boatP.toFixed(2)}
          data-boarded={P.boarded ? "yes" : "no"}
          onPointerDown={pondDown}
          onPointerMove={pondMove}
          onPointerUp={pondUp}
          onPointerCancel={() => {
            pondCarry.current = null;
          }}
          style={svgStyle}
        >
          <defs>
            <clipPath id="boatSitClip" clipPathUnits="userSpaceOnUse">
              <rect x={-110} y={-100} width={220} height={214} />
            </clipPath>
          </defs>
          <rect width={W} height={H} fill="#BFE6FA" />
          <circle cx={wide ? 620 : 330} cy={wide ? 58 : 78} r={wide ? 28 : 26} fill="#FFE27A" stroke="#F2C14E" strokeWidth={3} />
          {[0, 1].map((i) => (
            <g key={i} transform={"translate(" + (70 + i * 160 + Math.sin(t * 0.3 + i) * 8) + " " + (wide ? 48 : 70) + ")"} fill="#FFFFFF" opacity={0.9}>
              <ellipse rx={34} ry={14} />
              <ellipse cx={18} cy={4} rx={20} ry={12} />
            </g>
          ))}
          <ellipse cx={W / 2} cy={L.waterY + (H - L.waterY) / 2} rx={W * 0.62} ry={(H - L.waterY) * 0.62} fill="#6EC4EA" />
          <ellipse cx={W / 2} cy={L.waterY + 40} rx={W * 0.5} ry={28} fill="#8ED4F2" opacity={0.55} />
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx={((i * 97 + t * 18) % (W + 40)) - 20} cy={L.waterY + 50 + (i % 3) * 36} rx={18} ry={5} fill="#D8F3FF" opacity={0.45} />
          ))}
          {[0, 1, 2].map((i) => (
            <g key={"fishshadow" + i} transform={"translate(" + (80 + ((t * 30 + i * 140) % (W - 80))) + " " + (L.waterY + 90 + i * 28) + ")"} opacity={0.28}>
              <PondFishArt kind={i} />
            </g>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <g key={"lily" + i} transform={"translate(" + (wide ? 300 + i * 70 : 180 + (i % 2) * 70) + " " + (L.waterY + 70 + Math.floor(i / 2) * 50) + ")"}>
              <ellipse rx={16} ry={8} fill="#5FB35A" stroke={INK} strokeWidth={2} />
              <Flower x={0} y={-4} s={0.9} c="#FF9EBB" />
            </g>
          ))}
          {[0, 1, 2].map((i) => (
            <path key={"reed" + i} d={"M " + (24 + i * 16) + " " + (L.waterY + 80) + " Q " + (18 + i * 16) + " " + (L.waterY + 20) + " " + (30 + i * 16) + " " + (L.waterY - 10)} fill="none" stroke="#4F9E5C" strokeWidth={4} strokeLinecap="round" />
          ))}

          {/* picnic island */}
          <g data-island="1" transform={"translate(" + L.island.x + " " + L.island.y + ")"}>
            <ellipse cy={28} rx={wide ? 124 : 112} ry={wide ? 42 : 44} fill="#8FCB6A" stroke={INK} strokeWidth={2.5} />
            <ellipse cx={-28} cy={8} rx={22} ry={28} fill="#5FA85A" />
            <rect x={-34} y={8} width={12} height={28} fill="#8A5A32" />
            <rect x={-36} y={36} width={70} height={18} rx={4} fill="#FFD3E3" stroke={INK} strokeWidth={2} />
            <circle cx={-10} cy={42} r={6} fill="#FFC94D" />
            <circle cx={8} cy={44} r={5} fill="#FF8FB8" />
            <Flower x={40} y={18} s={1.1} c="#FFE08A" />
            <g transform={"translate(48 8) scale(0.55)"}>
              <PondFishArt kind={5} />
            </g>
            {[0, 1].map((i) => (
              <g key={i} transform={"translate(" + (-50 + i * 20) + " " + (-10 + Math.sin(t * 3 + i) * 4) + ")"}>
                <ellipse rx={7} ry={4} fill="#C7B0F5" />
                <ellipse cx={6} rx={7} ry={4} fill="#FF9EBB" />
              </g>
            ))}
          </g>

          {/* dock */}
          <g data-dock="1">
            <rect x={L.dock.x} y={L.dock.y} width={L.dock.w} height={L.dock.h} fill="#C9925A" stroke={INK} strokeWidth={3} />
            {Array.from({ length: 6 }, (_, i) => (
              <path key={i} d={"M " + L.dock.x + " " + (L.dock.y + 18 + i * 22) + " L " + (L.dock.x + L.dock.w) + " " + (L.dock.y + 18 + i * 22)} stroke="#A87440" strokeWidth={3} />
            ))}
            <rect x={L.dock.x + L.dock.w - 10} y={L.dock.y - 18} width={12} height={40} rx={3} fill="#8A5A32" stroke={INK} strokeWidth={2} />
          </g>

          {/* fishing tap target on the doll's rod */}
          {P.phase === "dock" && (
            <g data-rod="1" transform={"translate(" + (L.dollDock.x + 28) + " " + (L.dollDock.y + 20) + ")"} style={{ cursor: "pointer" }}>
              <circle r={42} fill="transparent" />
            </g>
          )}

          {(P.phase === "wait" || P.phase === "bite") && (
            <g data-bobber="1" transform={"translate(" + P.bobX + " " + (P.bobY + dip) + ")"}>
              <circle r={28} fill="transparent" />
              <circle r={10} fill="#FF5C8D" stroke={INK} strokeWidth={2.5} />
              <circle cy={-6} r={6} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
              {P.phase === "bite" && <circle r={22} fill="none" stroke="#FFF3B8" strokeWidth={4} opacity={0.7 + 0.3 * Math.sin(t * 10)} />}
            </g>
          )}

          {P.fx.map((f, i) => {
            const a = t - f.born;
            return <circle key={i} cx={f.x} cy={f.y} r={8 + a * 28} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={1 - a / 1.2} />;
          })}

          {/* boat back rim, then doll, then front hull so she sits inside */}
          {P.boatP < 0.08 && (
            <path d={"M " + (L.dock.x + L.dock.w - 4) + " " + (L.dock.y - 8) + " Q " + (boat.x - 30) + " " + (boat.y - 18) + " " + (boat.x - 20) + " " + boat.y} fill="none" stroke="#C9A06A" strokeWidth={3} strokeLinecap="round" />
          )}
          <g data-rowboat="1" transform={"translate(" + boat.x + " " + boat.y + ")"} style={{ cursor: "pointer" }}>
            <circle r={58} fill="transparent" />
            <RowboatArt t={t} paddling={P.phase === "rowing"} layer={P.boarded ? "back" : "full"} />
          </g>

          <g data-pond-doll="1" transform={"translate(" + dollAt.x + " " + dollAt.y + ") scale(" + dollScale + ")"} clipPath={P.boarded ? "url(#boatSitClip)" : undefined}>
            {(look.hair === 1 || look.hair === 4) && (
              <g stroke={INK} strokeWidth={2.5}>
                <HairBack style={look.hair} />
              </g>
            )}
            <DollBody look={look} wave={P.friends && P.boarded ? Math.sin(t * 8) * 12 : 0} hold={P.boarded ? "oar" : fishing ? "rod" : null} />
            <Face guest={doll} happy={true} chewing={false} blink={t % 3.7 < 0.14} time={t} look={look} />
          </g>
          {P.boarded && (
            <g transform={"translate(" + boat.x + " " + boat.y + ")"} pointerEvents="none">
              <RowboatArt t={t} paddling={P.phase === "rowing"} layer="front" />
            </g>
          )}
          {P.boarded && [-1, 1].map((side) => {
            const wave = P.friends ? Math.sin(t * 8) * 12 : 0;
            const rot = (((side === 1 ? -118 + wave : 28) * Math.PI) / 180);
            const hx = side * 23 - 44 * Math.sin(rot);
            const hy = 44 + 44 * Math.cos(rot);
            const x = dollAt.x + hx * dollScale;
            const y = dollAt.y + hy * dollScale;
            const ang = side === 1 ? -46 : 46;
            return (
              <g key={side} data-held-oar="1" transform={"translate(" + x + " " + y + ") rotate(" + ang + ")"} pointerEvents="none">
                <path d="M 0 -8 L 0 48" stroke="#8A5A32" strokeWidth={5.2} strokeLinecap="round" />
                <ellipse cy={58} rx={10} ry={15} fill="#C9925A" stroke={INK} strokeWidth={2.2} />
              </g>
            );
          })}
          {(P.phase === "wait" || P.phase === "bite") && (
            <g pointerEvents="none">
              <path data-fish-line="1" d={"M " + rodTip.x + " " + rodTip.y + " Q " + ((rodTip.x + P.bobX) / 2) + " " + (Math.min(rodTip.y, P.bobY) - 18) + " " + P.bobX + " " + (P.bobY + dip)} fill="none" stroke="#E8A06A" strokeWidth={2.2} />
              <circle data-rod-tip="1" cx={rodTip.x} cy={rodTip.y} r={2.6} fill="#C9925A" stroke={INK} strokeWidth={1.2} />
            </g>
          )}

          {P.friends && P.phase !== "rowing" && (
            <g transform={"translate(" + (P.phase === "island" ? L.island.x - 78 : L.dock.x + 40) + " " + (P.phase === "island" ? L.island.y + 52 : L.dock.y + 86) + ") scale(0.48)"} pointerEvents="none">
              <GardenFriend guest={guests.current[1]} look={look} t={t} act="cheer" actT={t} walk={0} face={1} tool={null} />
            </g>
          )}

          {P.phase === "caught" && (
            <g data-caught="1">
              <rect x={W / 2 - 156} y={H / 2 - 96} width={312} height={192} rx={28} fill="#FFFFFF" stroke="#FF5C8D" strokeWidth={5} />
              <g transform={"translate(" + W / 2 + " " + (H / 2 - 22) + ") scale(1.6)"}>
                <PondFishArt kind={P.catchKind} />
              </g>
              <g data-release="1" transform={"translate(" + (W / 2 - 70) + " " + (H / 2 + 58) + ")"} style={{ cursor: "pointer" }}>
                <circle r={30} fill="#DDF3FF" stroke="#5BAEE0" strokeWidth={4} />
                <path d="M -16 6 Q -8 -2 0 6 Q 8 14 16 6" fill="none" stroke="#5BAEE0" strokeWidth={3} strokeLinecap="round" />
                <path d="M 0 -12 L 0 2 M -6 -4 L 0 3 L 6 -4" fill="none" stroke="#2F8FC4" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
              </g>
              <g data-keep="1" transform={"translate(" + (W / 2 + 70) + " " + (H / 2 + 58) + ")"} style={{ cursor: "pointer" }}>
                <circle r={30} fill="#FFE8CC" stroke="#E0AC72" strokeWidth={4} />
                <g transform="translate(-8 -2) scale(0.28)">
                  <PetArt kind="cat" t={0} eating={false} happy={true} face={1} />
                </g>
                <g transform="translate(10 8) scale(0.28)">
                  <PetBowlArt kind="food" level={1} />
                </g>
              </g>
            </g>
          )}

          {P.phase === "island" && (
            <g data-row-back="1" transform={"translate(" + (wide ? 80 : 70) + " " + (wide ? 340 : 600) + ")"} style={{ cursor: "pointer" }} onPointerDown={(e: PointerEvent<SVGGElement>) => { e.stopPropagation(); pondRow(false); }}>
              <circle r={32} fill="#FFFFFF" stroke="#5BAEE0" strokeWidth={4} />
              <g transform="scale(0.55)">
                <RowboatArt t={0} paddling={false} />
              </g>
            </g>
          )}

          {homeBtn(38, 38, 27)}
          {muteBtn(W - 30, 36)}
          {nudgeRef.current && t - nudgeRef.current.at < 6 && t >= nudgeRef.current.at && (
            <g data-nudge={nudgeRef.current.kind} transform={"translate(" + W / 2 + " " + H / 2 + ") scale(" + (wide ? 0.9 : 1) + ")"} pointerEvents="none">
              <rect x={-180} y={-62} width={360} height={124} rx={34} fill="#FFFFFF" fillOpacity={0.95} stroke="#FF5C8D" strokeWidth={5} />
              <g transform="translate(-124 8)"><GrownUpArt /></g>
              <g transform="translate(-72 8)"><KidArt /></g>
              <g transform="translate(-8 0)">
                <path d={HEART} transform="scale(1.3)" fill="#FF8FB8" stroke="#E85C8A" strokeWidth={2} />
              </g>
              <circle cx={92} cy={0} r={44} fill="#FFF3E6" stroke="#F2B48C" strokeWidth={3} />
              <NudgeIcon kind={nudgeRef.current.kind} />
              <g transform="translate(92 -44) scale(0.9)">
                <circle r={15} fill="#5FB35A" stroke="#FFFFFF" strokeWidth={3} />
                <path d="M -7 1 L -2 6 L 8 -5" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
          )}
        </svg>
      </div>
    );
  }

  let held: ReactNode = null;
  if (d) {
    const pouringAt = d.item.kind === "tea" && d.over !== null ? cellAt(d.over) : null;
    const x = pouringAt ? pouringAt.x + 97 : d.x;
    const y = pouringAt ? pouringAt.y + 104 : d.y - 18;
    held = (
      <g transform={`translate(${x} ${y}) rotate(${pouringAt ? -35 : 0}) scale(1.08)`} pointerEvents="none">
        <ItemArt item={d.item} />
      </g>
    );
  }

  return (
    <div style={{ background: theme.bg.base, display: "flex", justifyContent: "center", padding: 4 }}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        role="application"
        aria-label="Tea party. Drag a teapot or a treat to a friend."
        onPointerMove={move}
        onPointerUp={letGo}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onPointerLeave={letGo}
        style={{
          width: "100%",
          maxWidth: wide ? 1100 : 480,
          height: "auto",
          // Fit short landscape screens too: never taller than the window.
          maxHeight: "calc(100vh - 8px)",
          overflow: "hidden",
          clipPath: "inset(0 round 20px)",
          display: "block",
          borderRadius: 20,
          touchAction: "none",
          userSelect: "none",
          WebkitUserSelect: "none",
        }}
      >
        <rect width={W} height={H} fill="#FFE8F1" />
        {Array.from({ length: 36 }, (_, i) => (
          <circle key={i} cx={((i * 83) % W) + 10} cy={((i * 47) % (shelfY - 20)) + 10} r={4} fill="#FFD3E3" />
        ))}

        {guests.current.map((g, i) => {
          const c = cellAt(i);
          const isDoll = g.animal === "doll";
          const happy = g.happyUntil > t || party || (g.sipAt > -1 && t - g.sipAt >= 1.9);
          const sway = Math.sin(t * 1.6 + i * 1.7) * 2.5;
          const blink = (t + i * 1.3) % 3.7 < 0.14;
          const tea = g.tea === "gardentea" ? GARDEN_TEA : g.tea === "homegrown" ? HOMEGROWN_TEA : ITEMS.find((it) => it.id === g.tea);
          const sipE = g.sipAt > -1 ? t - g.sipAt : -1;
          const sipping = sipE >= 0;
          let lift = 0;
          if (sipping) {
            if (sipE < 0.7) lift = ease(sipE / 0.7);
            else if (sipE < 2.2) lift = 1;
            else lift = 1 - ease((sipE - 2.2) / 0.8);
          }
          // No happy hop while the cup is up, so the cup stays at the mouth.
          const hop = happy && lift < 0.05 ? -7 * Math.abs(Math.sin(t * 7 + i)) : 0;
          const level = g.fill * 24;
          const armCol = isDoll ? dollArmColors(look) : { upper: g.fur, fore: g.fur, hand: g.fur };
          const isPouring = d !== null && d.item.kind === "tea" && d.over === i && g.fill < 1 && !g.drinking;
          const glow = d !== null && g.wish !== null && g.wish.id === d.item.id;
          return (
            <g key={g.name} data-guest={g.name} data-shirt={isDoll ? look.shirt : undefined} data-pants={isDoll ? look.pants : undefined} data-dress={isDoll ? look.dress : undefined} data-purse={isDoll ? look.purse : undefined} transform={`translate(${c.x} ${c.y})`} onPointerDown={() => tickle(g)} style={{ cursor: "pointer" }}>
              <rect width={200} height={200} fill="transparent" />
              {glow && <ellipse cx={100} cy={100} rx={94} ry={92} fill="#FFF3B8" opacity={0.65 + 0.3 * Math.sin(t * 6)} />}
              <g transform={`translate(100 ${68 + hop}) rotate(${sway})`}>
                {isDoll ? (
                  <SeatedOutfit look={look} />
                ) : (
                  <path d="M -30 26 Q -40 82 -38 90 L 38 90 Q 40 82 30 26 Z" fill={isDoll ? doll.dress : g.dress} stroke={INK} strokeWidth={2.5} />
                )}
                <Face guest={isDoll ? doll : g} happy={happy} chewing={g.treat !== null || (sipping && sipE >= 1.2 && sipE < 2.3)} blink={blink} time={t} look={isDoll ? look : undefined} />
                <g transform="translate(0 38)" stroke={INK} strokeWidth={2}>
                  <path d="M 0 0 L -14 -8 L -14 8 Z M 0 0 L 14 -8 L 14 8 Z" fill="#FFFFFF" />
                  <circle r={4} fill="#FFC94D" />
                </g>
              </g>

              <path
                d="M 8 146 L 192 146 L 192 184 q -11.5 14 -23 0 q -11.5 14 -23 0 q -11.5 14 -23 0 q -11.5 14 -23 0 q -11.5 14 -23 0 q -11.5 14 -23 0 q -11.5 14 -23 0 q -11.5 14 -23 0 Z"
                fill="#FFFFFF"
                stroke="#E3B7CB"
                strokeWidth={2.5}
              />

              <ellipse cx={55} cy={177} rx={31} ry={6} fill="#FFD3E3" stroke={INK} strokeWidth={2} />
              <g
                data-cup={g.name}
                data-fill={g.fill.toFixed(2)}
                data-sip={sipping ? "yes" : "no"}
                transform={"translate(" + (55 + (CUP_UP_X - 55) * lift) + " " + (160 + (CUP_UP_Y - 160) * lift) + ") rotate(" + (-CUP_TIP * lift) + ") translate(-55 -160)"}
              >
                <path d="M 76 152 C 92 150 90 170 72 168" fill="none" stroke={INK} strokeWidth={3} />
                <path d={cup} fill="#FFFFFF" />
                {isPouring && tea && <rect x={51} y={121} width={7} height={52} rx={3.5} fill={tea.color} />}
                {tea && level > 0 && (
                  <rect x={36 + (1 - g.fill) * 5} y={173 - level} width={38 - (1 - g.fill) * 10} height={level} rx={Math.min(6, level / 2)} fill={tea.color} />
                )}
                <path d={cup} fill="none" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
                {g.fill > 0.9 && !sipping && (
                  <path d="M 46 140 q 5 -7 0 -14 M 62 140 q -5 -7 0 -14" fill="none" stroke="#C99BB0" strokeWidth={2.5} strokeLinecap="round" />
                )}
              </g>
              <SipArm lift={lift} hop={hop} sway={sway} upper={armCol.upper} fore={armCol.fore} hand={armCol.hand} name={g.name} />

              <ellipse cx={145} cy={174} rx={34} ry={8} fill="#E9F6FD" stroke={INK} strokeWidth={2} />
              {g.treat && (
                <g transform={`translate(145 ${g.treat === "corn" || g.treat === "tomato" ? 160 : 155}) scale(${Math.max(0.15, g.treatLeft) * (g.treat === "corn" || g.treat === "tomato" ? 1.15 : 0.85)})`}>
                  {g.treat === "corn" || g.treat === "tomato" ? <CropArt crop={g.treat} /> : g.treat === "veggiedish" ? <g transform="translate(0 4) scale(0.62)"><StewPlateArt /></g> : <Treat id={g.treat} />}
                </g>
              )}

              {g.wish && !party && (
                <g transform={`translate(166 ${36 + Math.sin(t * 2.4 + i) * 2})`}>
                  <circle cx={-24} cy={27} r={4} fill="#FFFFFF" stroke="#C99BB0" strokeWidth={2} />
                  <circle r={28} fill="#FFFFFF" stroke="#C99BB0" strokeWidth={2.5} />
                  <g transform={g.wish.kind === "tea" ? "translate(0 2) scale(0.5)" : "scale(0.75)"}>
                    <ItemArt item={g.wish} />
                  </g>
                </g>
              )}

              {happy &&
                [0, 1, 2].map((k) => {
                  const p = (t * 0.8 + k / 3) % 1;
                  return (
                    <path
                      key={k}
                      transform={`translate(${30 + k * 22} ${70 - p * 60}) scale(${0.7 + k * 0.15})`}
                      opacity={1 - p}
                      fill="#FF5C8D"
                      d="M 0 9 C -14 -1 -7 -11 0 -4 C 7 -11 14 -1 0 9 Z"
                    />
                  );
                })}
            </g>
          );
        })}

        <rect y={shelfY} width={W} height={H - shelfY} fill="#FFD9A8" />
        <rect y={shelfY} width={W} height={7} fill="#F0B878" />
        {Array.from({ length: PARTY_STARS }, (_, i) => {
          const on = i < stars.current;
          return (
            <path
              key={i}
              transform={`translate(${starX + i * 30} ${shelfY + 25}) scale(${on ? 1.15 : 0.9})`}
              d="M 0 -11 L 3.4 -3.6 L 11 -3 L 5 2.2 L 7 10 L 0 5.8 L -7 10 L -5 2.2 L -11 -3 L -3.4 -3.6 Z"
              fill={on ? "#FFC94D" : "#FFFFFF"}
              stroke={on ? "#D99416" : "#E0AC72"}
              strokeWidth={2}
              strokeLinejoin="round"
            />
          );
        })}

        {teaShelf(wide, garden.current.basket, quest.current.step >= 5, dishBrought.current).map(({ item, x: hx, y: hy, s: hs }, i) => {
          const h = { x: hx, y: hy };
          const away = d !== null && d.item.id === item.id;
          return (
            <g
              key={item.id}
              data-item={item.id}
              role="button"
              aria-label={item.say}
              transform={`translate(${h.x} ${h.y}) rotate(${Math.sin(t * 2 + i) * 2})`}
              opacity={away ? 0.25 : 1}
              onPointerDown={(e: PointerEvent<SVGGElement>) => pickUp(e, item)}
              style={{ cursor: "grab" }}
            >
              <rect x={-48} y={-42} width={96} height={84} fill="transparent" />
              <g transform={"scale(" + hs + ")"}>
                <g transform={item.kind === "tea" ? "scale(1.12)" : "scale(1.25)"}>
                  <ItemArt item={item} />
                </g>
              </g>
            </g>
          );
        })}

        <g
          role="button"
          aria-label={muted ? "Turn sound on" : "Turn sound off"}
          transform={`translate(${W - 26} ${shelfY + 27})`}
          onPointerDown={() => {
            startSound();
            if (!muted && "speechSynthesis" in window) window.speechSynthesis.cancel();
            setMuted(!muted);
          }}
          style={{ cursor: "pointer" }}
        >
          <circle r={18} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
          <path d="M -9 -4 L -4 -4 L 2 -9 L 2 9 L -4 4 L -9 4 Z" fill={INK} />
          <path d={muted ? "M 6 -4 L 13 4 M 13 -4 L 6 4" : "M 6 -5 Q 10 0 6 5 M 10 -8 Q 16 0 10 8"} fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
        </g>

        {homeBtn(30, shelfY + 27, 23)}
        <g
          data-go="dishes"
          role="button"
          aria-label="Wash the dishes"
          transform={"translate(" + (wide ? 140 : 334) + " " + (wide ? shelfY + 12 : 428) + ") scale(" + (1 + 0.04 * Math.sin(t * 4 + 1)) + ")"}
          onPointerDown={() => go("dishes")}
          style={{ cursor: "pointer" }}
        >
          <circle r={23} fill="#FFFFFF" stroke="#5BAEE0" strokeWidth={4} />
          <g transform="scale(0.42)">
            <DishesIcon />
          </g>
        </g>

        <g
          data-go="garden"
          role="button"
          aria-label="Go to the garden"
          transform={"translate(" + (wide ? 84 : W / 2) + " " + (wide ? shelfY + 12 : 428) + ") scale(" + (1 + 0.04 * Math.sin(t * 4)) + ")"}
          onPointerDown={() => go("garden")}
          style={{ cursor: "pointer" }}
        >
          <circle r={23} fill="#FFFFFF" stroke="#5FB35A" strokeWidth={4} />
          <g transform="scale(0.62)">
            <GardenGateIcon />
          </g>
        </g>

        {held}

        {party && (
          <g pointerEvents="none">
            {Array.from({ length: 60 }, (_, i) => {
              const fall = (t * (90 + (i % 5) * 25) + i * 71) % (H + 40);
              return (
                <rect
                  key={i}
                  x={-5}
                  y={-3}
                  width={10}
                  height={7}
                  rx={2}
                  fill={CONFETTI[i % CONFETTI.length]}
                  transform={`translate(${((i * 97) % W) + Math.sin(t * 3 + i) * 12} ${fall - 20}) rotate(${t * 200 + i * 40})`}
                />
              );
            })}
          </g>
        )}
        {nudgeRef.current && t - nudgeRef.current.at < 6 && t >= nudgeRef.current.at && (
          <g data-nudge={nudgeRef.current.kind} transform={"translate(" + W / 2 + " " + (screen === "tea" ? (wide ? 150 : 300) : H / 2) + ") scale(" + (wide ? 0.9 : 1) + ")"} pointerEvents="none">
            <rect x={-180} y={-62} width={360} height={124} rx={34} fill="#FFFFFF" fillOpacity={0.95} stroke="#FF5C8D" strokeWidth={5} />
            <g transform="translate(-124 8)"><GrownUpArt /></g>
            <g transform="translate(-72 8)"><KidArt /></g>
            <g transform="translate(-8 0)">
              <path d={HEART} transform="scale(1.3)" fill="#FF8FB8" stroke="#E85C8A" strokeWidth={2} />
            </g>
            <circle cx={92} cy={0} r={44} fill="#FFF3E6" stroke="#F2B48C" strokeWidth={3} />
            <NudgeIcon kind={nudgeRef.current.kind} />
            <g transform="translate(92 -44) scale(0.9)">
              <circle r={15} fill="#5FB35A" stroke="#FFFFFF" strokeWidth={3} />
              <path d="M -7 1 L -2 6 L 8 -5" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}

