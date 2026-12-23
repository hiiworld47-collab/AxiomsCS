import {
  Briefcase,
  Cloud,
  Code2,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Layers,
  Network,
  ShieldCheck,
  Terminal,
  Workflow,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface IconConfig {
  icon: LucideIcon;
  gradient: string;
  shadow: string;
}

const SUBJECT_ICON_MAP: Record<string, IconConfig> = {
  'digital-logic-coa': {
    icon: Cpu,
    gradient: 'linear-gradient(145deg, #60a5fa 0%, #2563eb 100%)',
    shadow: 'rgba(37, 99, 235, 0.45)',
  },
  'operating-systems': {
    icon: Layers,
    gradient: 'linear-gradient(145deg, #2dd4bf 0%, #0d9488 100%)',
    shadow: 'rgba(13, 148, 136, 0.45)',
  },
  'dbms-sql': {
    icon: Database,
    gradient: 'linear-gradient(145deg, #38bdf8 0%, #0284c7 100%)',
    shadow: 'rgba(2, 132, 199, 0.45)',
  },
  'computer-networks': {
    icon: Network,
    gradient: 'linear-gradient(145deg, #818cf8 0%, #4f46e5 100%)',
    shadow: 'rgba(79, 70, 229, 0.42)',
  },
  'data-structures-algorithms': {
    icon: GitBranch,
    gradient: 'linear-gradient(145deg, #60a5fa 0%, #1d4ed8 100%)',
    shadow: 'rgba(29, 78, 216, 0.46)',
  },
  'theory-of-computation': {
    icon: Workflow,
    gradient: 'linear-gradient(145deg, #a78bfa 0%, #7c3aed 100%)',
    shadow: 'rgba(124, 58, 237, 0.42)',
  },
  'compiler-design': {
    icon: Terminal,
    gradient: 'linear-gradient(145deg, #2dd4bf 0%, #0f766e 100%)',
    shadow: 'rgba(15, 118, 110, 0.45)',
  },
  'software-engineering': {
    icon: Code2,
    gradient: 'linear-gradient(145deg, #38bdf8 0%, #0369a1 100%)',
    shadow: 'rgba(3, 105, 161, 0.45)',
  },
  'fullstack-web-dev': {
    icon: Globe,
    gradient: 'linear-gradient(145deg, #60a5fa 0%, #2563eb 100%)',
    shadow: 'rgba(37, 99, 235, 0.45)',
  },
  'cloud-computing': {
    icon: Cloud,
    gradient: 'linear-gradient(145deg, #38bdf8 0%, #0284c7 100%)',
    shadow: 'rgba(2, 132, 199, 0.42)',
  },
  cybersecurity: {
    icon: ShieldCheck,
    gradient: 'linear-gradient(145deg, #34d399 0%, #059669 100%)',
    shadow: 'rgba(5, 150, 105, 0.42)',
  },
  'aptitude-interviews': {
    icon: Briefcase,
    gradient: 'linear-gradient(145deg, #fbbf24 0%, #d97706 100%)',
    shadow: 'rgba(217, 119, 6, 0.45)',
  },
};

export function SubjectIcon3D({
  subjectId,
  size = 'md',
}: {
  subjectId: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const cfg = SUBJECT_ICON_MAP[subjectId] ?? SUBJECT_ICON_MAP['digital-logic-coa'];
  const Icon = cfg.icon;

  const boxClass =
    size === 'sm'
      ? 'h-9 w-9 rounded-xl'
      : size === 'lg'
      ? 'h-14 w-14 rounded-2xl'
      : 'h-11 w-11 rounded-[14px]';

  const iconClass = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-7 w-7' : 'h-5 w-5';

  return (
    <div
      className={`icon-3d relative inline-flex shrink-0 items-center justify-center text-white ${boxClass}`}
      style={
        {
          background: cfg.gradient,
          '--icon-shadow': cfg.shadow,
        } as React.CSSProperties
      }
      aria-hidden="true"
    >
      <span className="pointer-events-none absolute inset-x-1.5 top-1 h-1/3 rounded-full bg-white/25 blur-[1px]" />
      <Icon className={`${iconClass} relative z-10 drop-shadow-sm`} strokeWidth={2} />
    </div>
  );
}
