'use client';

export default function Aurora() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -top-32 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-acidLime/[0.07] blur-[120px] animate-aurora" />
      <div className="absolute top-[18%] right-[-8%] h-[380px] w-[380px] rounded-full bg-acidLime/[0.05] blur-[100px] animate-aurora-delayed" />
      <div className="absolute bottom-[8%] left-[-10%] h-[420px] w-[420px] rounded-full bg-[#3d5200]/40 blur-[110px]" />
      <div className="absolute inset-0 bg-grid-fade" />
    </div>
  );
}
