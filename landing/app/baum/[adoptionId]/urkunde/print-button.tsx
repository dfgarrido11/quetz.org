'use client';

export default function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="rounded-full bg-[#0E0C09] px-5 py-3 text-sm font-semibold text-[#F2EAD9]">
      {label}
    </button>
  );
}
