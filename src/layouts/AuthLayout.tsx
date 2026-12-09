import { useMemo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { brand } from '../brand';
import { Wordmark } from '../components/Wordmark';

/** Halftone dot grid: dots are large near the top and bottom edges and fade toward the middle. */
function Halftone() {
  const dots = useMemo(() => {
    const cols = 36;
    const rows = 36;
    const out: { x: number; y: number; r: number }[] = [];
    for (let j = 0; j < rows; j++) {
      const t = Math.abs(j / (rows - 1) - 0.5) * 2; // 0 middle, 1 edges
      for (let i = 0; i < cols; i++) {
        const edge = Math.min(i, cols - 1 - i) / (cols / 2); // fade at left/right
        const r = 0.15 + 0.38 * Math.pow(t, 2.2) * Math.min(1, edge * 3 + 0.35);
        if (r > 0.17) out.push({ x: i + 0.5, y: j + 0.5, r });
      }
    }
    return out;
  }, []);
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 36 36" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {dots.map((d, k) => (
        <circle key={k} cx={d.x} cy={d.y} r={d.r} className="fill-[#1e1e1c] dark:fill-[#e7e7ea]" opacity={0.85} />
      ))}
    </svg>
  );
}

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full">
      <div className="flex w-full flex-col bg-page px-12 py-10 md:w-[393px] md:shrink-0">
        <Wordmark />
        <div className="mt-24 w-full max-w-[295px]">{children}</div>
        <div className="mt-6 grid max-w-[295px] grid-cols-2 gap-y-2 text-center text-xs text-muted underline">
          <Link to="/legal/cookie-policy">Cookie Policy</Link>
          <Link to="/legal/privacy-notice">Privacy Notice</Link>
          <Link to="/legal/terms-of-service">Terms of Service</Link>
          <Link to="/legal/disclaimer">Disclaimer</Link>
        </div>
        <div className="mt-auto pt-8">
          <span className="rounded-sm border border-hair px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-muted uppercase">{brand.prototypeLabel}</span>
        </div>
      </div>
      <div className="relative hidden flex-1 overflow-hidden bg-[#F4F3F0] md:block dark:bg-[#1a1a1c]">
        <Halftone />
        <div className="absolute inset-0 grid place-items-center px-10">
          <div className="max-w-[560px] bg-[#F4F3F0]/80 px-6 py-6 text-center dark:bg-[#1a1a1c]/80">
            <h1 className="font-serif text-[40px] leading-[52px] font-normal text-[#1e1e1c] dark:text-white">
              {brand.tagline[0]}
              <br />
              {brand.tagline[1]}
            </h1>
            <p className="mt-6 text-lg text-[#1e1e1c] dark:text-white/80">{brand.subline}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AuthTitle({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-5">
      <h1 className="text-2xl leading-[26.4px] font-bold tracking-[-0.96px] text-head">{title}</h1>
      <p className="mt-2 text-xs text-muted">{sub}</p>
    </div>
  );
}
