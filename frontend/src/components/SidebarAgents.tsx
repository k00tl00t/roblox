import { Agent } from '../types';

interface Props {
  agents: Agent[];
}

function SidebarAgents({ agents }: Props) {
  const getEnergyColor = (percentage: number) => {
    if (percentage > 66) return 'bg-green-500';
    if (percentage > 33) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return '🟢';
      case 'tired':
        return '😴';
      case 'idle':
        return '⏸️';
      default:
        return '⚪';
    }
  };

  return (
    <div className="w-80 bg-gray-800 border-l border-gray-700 overflow-y-auto">
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-xl font-bold">Agents ({agents.length})</h2>
      </div>

      <div className="p-4 space-y-4">
        {agents.map((agent) => {
          const energyPercentage = Math.round(
            (agent.energy_current / agent.energy_max) * 100
          );

          return (
            <div
              key={agent.id}
              className="bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{getStatusIcon(agent.status)}</span>
                    <h3 className="font-bold text-lg">{agent.name}</h3>
                  </div>
                  <p className="text-sm text-gray-400">{agent.role}</p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-mono">
                    {agent.energy_current}/{agent.energy_max}
                  </div>
                  <div className="text-xs text-gray-400">{energyPercentage}%</div>
                </div>
              </div>

              <div className="mb-2">
                <div className="bg-gray-800 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full transition-all ${getEnergyColor(energyPercentage)}`}
                    style={{ width: `${energyPercentage}%` }}
                  />
                </div>
              </div>

              <div className="text-xs text-gray-400">
                Position: ({agent.tile_x}, {agent.tile_y})
              </div>

              {Object.keys(agent.personality).length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {Object.entries(agent.personality).map(([key, value]) => (
                    value && (
                      <span
                        key={key}
                        className="px-2 py-1 bg-blue-900 text-blue-200 rounded text-xs"
                      >
                        {key.replace(/_/g, ' ')}
                      </span>
                    )
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SidebarAgents;
