import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-acidLime/10 border border-acidLime/20 flex items-center justify-center text-acidLime">
        {icon}
      </div>
      <div>
        <h3 className="text-base font-black uppercase text-white tracking-tight mb-1">{title}</h3>
        <p className="text-xs text-gray-400 font-sans max-w-xs mx-auto">{description}</p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
