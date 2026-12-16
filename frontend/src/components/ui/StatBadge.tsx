import React from 'react';

interface StatBadgeProps {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  highlight?: boolean;
}

export default function StatBadge({ icon, value, label, highlight = false }: StatBadgeProps) {
  return (
    <div className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border ${highlight ? 'bg-acidLime/10 border-acidLime/30' : 'bg-darkCarbon border-darkBorder'}`}>
      <span className="text-acidLime w-4 h-4 shrink-0">{icon}</span>
      <div>
        <span className={`text-sm font-black block leading-none ${highlight ? 'text-acidLime' : 'text-white'}`}>{value}</span>
        <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">{label}</span>
      </div>
    </div>
  );
}
