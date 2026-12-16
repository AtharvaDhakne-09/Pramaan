import React from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  badge?: string;
  action?: React.ReactNode;
}

export default function PageHeader({ title, description, badge, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
      <div>
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="text-2xl font-black uppercase text-white tracking-tight">{title}</h2>
          {badge && (
            <span className="text-[10px] px-3 py-1 rounded-full bg-acidLime/15 text-acidLime border border-acidLime/30 font-mono font-bold uppercase tracking-wider">
              {badge}
            </span>
          )}
        </div>
        {description && (
          <p className="text-xs text-gray-400 mt-1 font-sans max-w-xl">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
