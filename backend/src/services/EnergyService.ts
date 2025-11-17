import { AgentModel } from '../models/Agent';
import { EnergyLogModel } from '../models/EnergyLog';
import { Agent } from '../types';

export class EnergyService {
  // Energy costs for different actions
  static readonly COSTS = {
    LLM_CALL: 5,
    WEB_SEARCH: 10,
    MOVEMENT: 1
  };

  async consumeEnergy(
    agentId: string,
    type: 'llm' | 'web_search' | 'movement',
    customAmount?: number
  ): Promise<Agent> {
    const amount = customAmount || this.getCost(type);

    // Update agent's energy
    const agent = await AgentModel.updateEnergy(agentId, -amount);

    // Log the energy consumption
    await EnergyLogModel.create({
      agent_id: agentId,
      type,
      amount: -amount
    });

    // Update agent status if energy is depleted
    if (agent.energy_current <= 0) {
      await AgentModel.update(agentId, { status: 'tired' });
    }

    return agent;
  }

  async restoreEnergy(agentId: string, amount: number): Promise<Agent> {
    const agent = await AgentModel.updateEnergy(agentId, amount);

    // Log the energy restoration
    await EnergyLogModel.create({
      agent_id: agentId,
      type: 'llm', // Type doesn't matter for restoration
      amount: amount
    });

    // Reactivate agent if they were tired
    if (agent.status === 'tired' && agent.energy_current > 0) {
      await AgentModel.update(agentId, { status: 'active' });
    }

    return agent;
  }

  async getEnergyStats(agentId: string, minutes: number = 60) {
    return await EnergyLogModel.getEnergyStats(agentId, minutes);
  }

  async canPerformAction(agentId: string, type: 'llm' | 'web_search'): Promise<boolean> {
    const agent = await AgentModel.findById(agentId);
    if (!agent) return false;

    const cost = this.getCost(type);
    return agent.energy_current >= cost;
  }

  private getCost(type: 'llm' | 'web_search' | 'movement'): number {
    switch (type) {
      case 'llm':
        return EnergyService.COSTS.LLM_CALL;
      case 'web_search':
        return EnergyService.COSTS.WEB_SEARCH;
      case 'movement':
        return EnergyService.COSTS.MOVEMENT;
      default:
        return 1;
    }
  }

  async getAgentEnergyPercentage(agentId: string): Promise<number> {
    const agent = await AgentModel.findById(agentId);
    if (!agent) return 0;

    return Math.round((agent.energy_current / agent.energy_max) * 100);
  }
}
