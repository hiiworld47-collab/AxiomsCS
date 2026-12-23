import { useState } from 'react';
import type { Subject } from '../types/curriculum';
import { SubjectIcon3D } from './SubjectIcon3D';

export function MindMap3D({
  subject,
  completedIds,
  activeTopicId,
  onSelectTopic,
}: {
  subject: Subject;
  completedIds: Set<string>;
  activeTopicId: string;
  onSelectTopic: (topicId: string) => void;
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const count = subject.topics.length;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 8, y: px * 10 });
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      className="glass-surface relative overflow-hidden rounded-3xl p-6 sm:p-8"
    >
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <h4 className="font-display text-base font-semibold text-slate-900 dark:text-sky-50">
          Interactive 3D Concept Map
        </h4>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Move cursor to orbit · Click any node to jump
        </span>
      </div>

      <div
        className="relative flex min-h-[260px] items-center justify-center sm:min-h-[300px]"
        style={{ perspective: '1100px' }}
      >
        <div
          className="relative flex h-[250px] w-full max-w-[660px] items-center justify-center transition-transform duration-200 ease-out sm:h-[280px]"
          style={{
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Connection lines */}
          <svg
            viewBox="0 0 660 280"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {subject.topics.map((topic, idx) => {
              const angle = (idx / Math.max(count, 1)) * Math.PI * 2 - Math.PI / 2;
              const rx = count <= 2 ? 210 : 225;
              const ry = count <= 2 ? 0 : 92;
              const tx = 330 + Math.cos(angle) * rx;
              const ty = 140 + Math.sin(angle) * ry;
              const done = completedIds.has(`${subject.id}:${topic.id}`);
              return (
                <line
                  key={topic.id}
                  x1="330"
                  y1="140"
                  x2={tx}
                  y2={ty}
                  stroke={done ? 'rgba(45, 212, 191, 0.7)' : 'rgba(56, 189, 248, 0.35)'}
                  strokeWidth={topic.id === activeTopicId ? 2.5 : 1.5}
                  strokeDasharray={done ? 'none' : '5 5'}
                />
              );
            })}
          </svg>

          {/* Center Core Node */}
          <div
            className="relative z-10 flex max-w-[180px] flex-col items-center gap-2 rounded-2xl bg-slate-950/90 px-4 py-3 text-center text-white glow-cyan dark:bg-sky-950/75"
            style={{ transform: 'translateZ(26px)' }}
          >
            <SubjectIcon3D subjectId={subject.id} size="sm" />
            <span className="font-display text-xs font-semibold leading-tight">
              {subject.shortTitle}
            </span>
          </div>

          {/* Orbiting Topic Nodes */}
          {subject.topics.map((topic, idx) => {
            const angle = (idx / Math.max(count, 1)) * Math.PI * 2 - Math.PI / 2;
            const rx = count <= 2 ? 210 : 225;
            const ry = count <= 2 ? 0 : 92;
            const offsetX = Math.cos(angle) * rx;
            const offsetY = Math.sin(angle) * ry;
            const isActive = topic.id === activeTopicId;
            const isDone = completedIds.has(`${subject.id}:${topic.id}`);

            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => onSelectTopic(topic.id)}
                className={`absolute z-20 w-[160px] rounded-2xl px-3.5 py-2.5 text-left text-xs transition-all duration-200 hover:scale-105 sm:w-[192px] ${
                  isActive
                    ? 'bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-[0_14px_30px_-10px_rgba(34,211,238,0.65)]'
                    : isDone
                    ? 'bg-teal-500/15 text-teal-900 backdrop-blur-xl ring-1 ring-teal-400/40 dark:bg-teal-950/60 dark:text-teal-100'
                    : 'bg-white/85 text-slate-800 backdrop-blur-xl ring-1 ring-slate-200/70 hover:ring-sky-400/60 dark:bg-slate-900/80 dark:text-slate-100 dark:ring-sky-400/20'
                }`}
                style={{
                  transform: `translate(${offsetX}px, ${offsetY}px) translateZ(${isActive ? 36 : 16}px)`,
                }}
              >
                <div className={`text-[10px] ${isActive ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'}`}>
                  {topic.level} · {isDone ? 'Done' : topic.readTime}
                </div>
                <div className="mt-0.5 line-clamp-2 font-medium leading-snug">{topic.title}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
