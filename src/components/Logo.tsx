import { Layers } from 'lucide-react';
import { Link } from 'react-router-dom';

interface LogoProps {
  to?: string;
  size?: 'sm' | 'md';
}

export default function Logo({ to = '/', size = 'md' }: LogoProps) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4255FF] rounded-lg"
    >
      <span
        className={`inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-[#4255FF] to-[#5865F2] text-white shadow-sm ${
          size === 'sm' ? 'w-8 h-8' : 'w-9 h-9'
        }`}
      >
        <Layers className={size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} strokeWidth={2.25} />
      </span>
      <span
        className={`font-display font-bold tracking-tight text-[#282E3E] whitespace-nowrap shrink-0 ${
          size === 'sm' ? 'text-lg' : 'text-xl'
        }`}
      >
        StudyMate
      </span>
    </Link>
  );
}
