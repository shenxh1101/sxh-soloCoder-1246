import React from 'react';
import { Gem, Footprints, Trophy } from 'lucide-react';

interface StatusBarProps {
  collectedCount: number;
  totalTreasures: number;
  steps: number;
  score: number;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  collectedCount,
  totalTreasures,
  steps,
  score,
}) => {
  const remaining = totalTreasures - collectedCount;

  const StatCard: React.FC<{
    icon: React.ReactNode;
    label: string;
    value: string | number;
    color: string;
    subValue?: string;
  }> = ({ icon, label, value, color, subValue }) => (
    <div className={`flex items-center gap-3 px-4 py-3 bg-slate-900/80 border-2 ${color} rounded-lg backdrop-blur-sm`}>
      <div className={`text-2xl ${color.replace('border-', 'text-').replace('/60', '')}`}>
        {icon}
      </div>
      <div className="flex flex-col">
        <span className="text-xs text-slate-400 uppercase tracking-wider">{label}</span>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-white tabular-nums">{value}</span>
          {subValue && <span className="text-sm text-slate-400">{subValue}</span>}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-wrap gap-4 justify-center">
      <StatCard
        icon={<Gem size={24} />}
        label="宝藏"
        value={`${collectedCount}/${totalTreasures}`}
        color="border-yellow-600/60"
        subValue={`剩余 ${remaining}`}
      />
      <StatCard
        icon={<Footprints size={24} />}
        label="步数"
        value={steps}
        color="border-cyan-600/60"
      />
      <StatCard
        icon={<Trophy size={24} />}
        label="得分"
        value={score}
        color="border-emerald-600/60"
      />
    </div>
  );
};
