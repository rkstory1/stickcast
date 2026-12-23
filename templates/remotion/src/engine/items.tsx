// Things a person holds. Drawn with the hand at the origin and +x along the forearm.
import React from 'react';

export const Item: React.FC<{ name: string; glow?: string }> = ({ name }) => {
  switch (name) {
    case 'phone': return <g transform="translate(20,-4) rotate(-90)"><rect x={-17} y={-30} width={34} height={60} rx={7} fill="#0e0d14" stroke="#e9e2d6" strokeWidth={2.5} />
      <rect x={-13.5} y={-26} width={27} height={52} rx={4} fill="#9fe3ff" /><rect x={-13.5} y={-26} width={27} height={52} rx={4} fill="url(#none)" opacity={0.2} /></g>;
    case 'phoneDark': return <g transform="translate(20,-4) rotate(-90)"><rect x={-17} y={-30} width={34} height={60} rx={7} fill="#0e0d14" stroke="#e9e2d6" strokeWidth={2.5} /><rect x={-13.5} y={-26} width={27} height={52} rx={4} fill="#1a1a26" /></g>;
    case 'mug': return <g transform="translate(18,-8)"><rect x={-17} y={-14} width={32} height={34} rx={6} fill="#f4efe6" /><path d="M15,-4 q16,2 0,18" stroke="#f4efe6" strokeWidth={5} fill="none" /><rect x={-17} y={-14} width={32} height={9} rx={4} fill="#7a4a2a" /></g>;
    case 'cup': return <g transform="translate(18,-4)"><path d="M-14,-18 L14,-18 L10,22 L-10,22 Z" fill="#f2efe8" /><rect x={-16} y={-24} width={32} height={8} rx={3} fill="#3a2a22" /><rect x={-11} y={-4} width={22} height={14} fill="#c9783b" /></g>;
    case 'paper': return <g transform="translate(16,-6) rotate(-8)"><rect x={-4} y={-28} width={42} height={56} fill="#fbf6e9" /><g stroke="#8b8678" strokeWidth={2}><path d="M4,-18 h26 M4,-10 h26 M4,-2 h20 M4,6 h26 M4,14 h18" /></g></g>;
    case 'case': return <g transform="translate(6,22)"><rect x={-26} y={-6} width={52} height={38} rx={5} fill="#5a3d2b" /><path d="M-9,-6 v-8 h18 v8" stroke="#2c1d14" strokeWidth={4} fill="none" /></g>;
    case 'key': return <g transform="translate(18,0)"><circle cx={6} cy={0} r={9} fill="none" stroke="#f1c45a" strokeWidth={4} /><path d="M14,0 h22 M30,0 v8 M24,0 v6" stroke="#f1c45a" strokeWidth={4} strokeLinecap="round" /></g>;
    case 'flower': return <g transform="translate(16,0)"><path d="M0,0 h24" stroke="#4f9a56" strokeWidth={4} /><circle cx={30} cy={0} r={10} fill="#ff6f9a" /><circle cx={30} cy={0} r={4} fill="#ffd45a" /></g>;
    case 'coffee2': return <g transform="translate(16,-4)"><g transform="translate(0,0)"><path d="M-12,-16 L12,-16 L9,20 L-9,20 Z" fill="#f2efe8" /><rect x={-14} y={-22} width={28} height={7} rx={3} fill="#3a2a22" /><rect x={-10} y={-4} width={20} height={12} fill="#e08a46" /></g></g>;
    default: return null;
  }
};
