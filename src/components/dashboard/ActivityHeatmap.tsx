import React from 'react';

interface ActivityHeatmapProps {
  heatmap: Record<string, number>;
}

const ActivityHeatmap: React.FC<ActivityHeatmapProps> = ({ heatmap }) => {
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    return d.toISOString().split('T')[0];
  });

  const getIntensity = (seconds: number) => {
    if (!seconds) return 'bg-gray-100';
    if (seconds < 300) return 'bg-blue-200';
    if (seconds < 900) return 'bg-blue-400';
    if (seconds < 1800) return 'bg-blue-600';
    return 'bg-blue-800';
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-gray-500 text-xs font-bold uppercase mb-3">Last 30 Days Activity</h3>
      <div className="grid grid-cols-10 gap-2">
        {days.map(date => (
          <div 
            key={date}
            title={`${date}: ${Math.floor((heatmap[date] || 0) / 60)}m`}
            className={`aspect-square rounded-sm ${getIntensity(heatmap[date] || 0)}`}
          />
        ))}
      </div>
    </div>
  );
};

export default ActivityHeatmap;
