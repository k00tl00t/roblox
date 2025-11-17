import { useState } from 'react';
import { Agent } from '../types';

interface Props {
  agents: Agent[];
}

function SidebarAgents({ agents }: Props) {
  const [expandedAgent, setExpandedAgent] = useState<string | null>(null);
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

  const toggleExpanded = (agentId: string) => {
    setExpandedAgent(expandedAgent === agentId ? null : agentId);
  };

  return (
    <div className="w-80 bg-gray-800 border-l border-gray-700 overflow-y-auto">
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-xl font-bold">Agents ({agents.length})</h2>
        <p className="text-xs text-gray-400 mt-1">Click to expand details</p>
      </div>

      <div className="p-4 space-y-3">
        {agents.map((agent) => {
          const energyPercentage = Math.round(
            (agent.energy_current / agent.energy_max) * 100
          );
          const isExpanded = expandedAgent === agent.id;

          return (
            <div
              key={agent.id}
              className="bg-gray-700 rounded-lg p-4 hover:bg-gray-650 transition-colors cursor-pointer"
              onClick={() => toggleExpanded(agent.id)}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{getStatusIcon(agent.status)}</span>
                    <h3 className="font-bold text-lg">{agent.name}</h3>
                  </div>
                  <p className="text-sm text-gray-400 capitalize">{agent.role}</p>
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

              {!isExpanded && (
                <div className="text-xs text-gray-400">
                  Position: ({agent.tile_x}, {agent.tile_y})
                </div>
              )}

              {isExpanded && (
                <div className="mt-3 space-y-2 border-t border-gray-600 pt-3">
                  <div className="text-xs">
                    <span className="text-gray-400">Position:</span>
                    <span className="ml-2 font-mono">({agent.tile_x}, {agent.tile_y})</span>
                  </div>

                  <div className="text-xs">
                    <span className="text-gray-400">Status:</span>
                    <span className={`ml-2 font-medium ${
                      agent.status === 'active' ? 'text-green-400' :
                      agent.status === 'tired' ? 'text-red-400' :
                      'text-yellow-400'
                    }`}>
                      {agent.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="text-xs">
                    <span className="text-gray-400">ID:</span>
                    <span className="ml-2 font-mono text-xs">{agent.id.substring(0, 8)}...</span>
                  </div>

                  {Object.keys(agent.personality).length > 0 && (
                    <div className="pt-2">
                      <div className="text-xs text-gray-400 mb-2">Personality Traits:</div>
                      <div className="flex flex-wrap gap-1">
                        {Object.entries(agent.personality).map(([key, value]) => {
                          if (typeof value === 'boolean' && value) {
                            return (
                              <span
                                key={key}
                                className="px-2 py-1 bg-blue-900 text-blue-200 rounded text-xs"
                              >
                                {key.replace(/_/g, ' ')}
                              </span>
                            );
                          } else if (typeof value === 'string') {
                            return (
                              <div key={key} className="w-full mt-1">
                                <span className="text-xs text-gray-400">{key}:</span>
                                <p className="text-xs mt-1 text-gray-300">{value}</p>
                              </div>
                            );
                          }
                          return null;
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {agents.length === 0 && (
          <div className="text-center text-gray-400 py-8">
            <p>No agents yet</p>
            <p className="text-sm mt-2">Click "+ Add Agent" to create one</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default SidebarAgents;
