import clsx from 'clsx';
import { brand } from '../brand';

export function Wordmark({ className }: { className?: string }) {
  return <span className={clsx('text-[28px] leading-none font-extrabold tracking-[-0.06em] text-head', className)}>{brand.wordmark}</span>;
}
