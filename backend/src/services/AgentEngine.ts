import { AgentModel } from '../models/Agent';
import { MessageModel } from '../models/Message';
import { LLMService } from './LLMService';
import { WebSearchService } from './WebSearchService';
import { RagService } from './RagService';
import { EnergyService } from './EnergyService';
import { Agent, AgentAction } from '../types';
import { EventEmitter } from 'events';

export class AgentEngine extends EventEmitter {
  private llmService: LLMService;
  private webSearchService: WebSearchService;
  private ragService: RagService;
  private energyService: EnergyService;
  private isRunning: boolean = false;
  private intervalId?: NodeJS.Timeout;
  private tickInterval: number = 5000; // 5 seconds

  constructor() {
    super();
    this.llmService = new LLMService();
    this.webSearchService = new WebSearchService();
    this.ragService = new RagService();
    this.energyService = new EnergyService();
  }

  start(worldId: string) {
    if (this.isRunning) {
      console.log('⚠️  Agent engine already running');
      return;
    }

    console.log('🚀 Starting agent engine...');
    this.isRunning = true;

    this.intervalId = setInterval(async () => {
      await this.tick(worldId);
    }, this.tickInterval);

    // Run first tick immediately
    this.tick(worldId);
  }

  stop() {
    if (!this.isRunning) {
      return;
    }

    console.log('🛑 Stopping agent engine...');
    this.isRunning = false;

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
    }
  }

  private async tick(worldId: string) {
    try {
      // Get all active agents with energy
      const agents = await AgentModel.getActiveAgents(worldId);

      if (agents.length === 0) {
        console.log('💤 No active agents with energy');
        return;
      }

      console.log(`⚙️  Processing ${agents.length} active agent(s)...`);

      // Process agents one by one (could be parallelized but safer sequentially for MVP)
      for (const agent of agents) {
        try {
          await this.processAgent(worldId, agent, agents);
        } catch (error) {
          console.error(`Error processing agent ${agent.name}:`, error);
        }
      }
    } catch (error) {
      console.error('Error in agent engine tick:', error);
    }
  }

  private async processAgent(worldId: string, agent: Agent, allAgents: Agent[]) {
    // Check if agent has enough energy
    const canAct = await this.energyService.canPerformAction(agent.id, 'llm');
    if (!canAct) {
      console.log(`⚡ ${agent.name} has insufficient energy`);
      return;
    }

    // Get context for the agent
    const context = await this.getAgentContext(worldId, agent.id);

    // Get other agents (excluding current agent)
    const otherAgents = allAgents.filter(a => a.id !== agent.id);

    // Generate action using LLM
    console.log(`🤖 ${agent.name} is thinking...`);
    const action = await this.llmService.generateAgentAction(agent, context, otherAgents);

    // Consume energy for LLM call
    await this.energyService.consumeEnergy(agent.id, 'llm');

    // Execute the action
    await this.executeAction(worldId, agent, action, allAgents);
  }

  private async getAgentContext(worldId: string, agentId: string) {
    // Get recent memories (using RAG if available)
    const memories = await this.ragService.retrieveRelevantMemories(
      agentId,
      'recent activity',
      5
    );

    // Get recent messages in the world
    const recentMessages = await MessageModel.getRecentMessages(worldId, 10);

    return {
      memories,
      recentMessages
    };
  }

  private async executeAction(
    worldId: string,
    agent: Agent,
    action: AgentAction,
    allAgents: Agent[]
  ) {
    console.log(`👉 ${agent.name} action:`, action.action);

    switch (action.action) {
      case 'talk_to_agent':
        await this.handleTalkToAgent(worldId, agent, action, allAgents);
        break;

      case 'web_search':
        await this.handleWebSearch(worldId, agent, action);
        break;

      case 'internal_thought':
        await this.handleInternalThought(agent, action);
        break;

      case 'idle':
        console.log(`😴 ${agent.name} is idle`);
        break;

      default:
        console.log(`❓ Unknown action for ${agent.name}`);
    }
  }

  private async handleTalkToAgent(
    worldId: string,
    speaker: Agent,
    action: Extract<AgentAction, { action: 'talk_to_agent' }>,
    allAgents: Agent[]
  ) {
    // Find target agent by name
    const targetAgent = allAgents.find(
      a => a.name.toLowerCase() === action.targetAgentName.toLowerCase()
    );

    if (!targetAgent) {
      console.log(`⚠️  ${speaker.name} tried to talk to ${action.targetAgentName} but they don't exist`);
      return;
    }

    // Create message
    const message = await MessageModel.create({
      world_id: worldId,
      speaker_agent_id: speaker.id,
      target_agent_id: targetAgent.id,
      content: action.message
    });

    // Store in both agents' memories
    await this.ragService.storeMemory(
      speaker.id,
      'dialogue',
      `I said to ${targetAgent.name}: ${action.message}`
    );

    await this.ragService.storeMemory(
      targetAgent.id,
      'dialogue',
      `${speaker.name} said to me: ${action.message}`
    );

    // Emit event for WebSocket
    this.emit('message', {
      type: 'dialogue',
      speakerId: speaker.id,
      speakerName: speaker.name,
      targetId: targetAgent.id,
      targetName: targetAgent.name,
      text: action.message,
      timestamp: new Date()
    });

    console.log(`💬 ${speaker.name} → ${targetAgent.name}: ${action.message}`);
  }

  private async handleWebSearch(
    worldId: string,
    agent: Agent,
    action: Extract<AgentAction, { action: 'web_search' }>
  ) {
    // Check energy for web search
    const canSearch = await this.energyService.canPerformAction(agent.id, 'web_search');
    if (!canSearch) {
      console.log(`⚡ ${agent.name} has insufficient energy for web search`);
      return;
    }

    console.log(`🔍 ${agent.name} searching: "${action.query}"`);

    // Perform search
    const results = await this.webSearchService.search(action.query, 3);

    // Consume energy
    await this.energyService.consumeEnergy(agent.id, 'web_search');

    // Store results in memory
    const formattedResults = this.webSearchService.formatResultsForMemory(results);
    await this.ragService.storeMemory(
      agent.id,
      'web_result',
      `Search for "${action.query}":\n${formattedResults}`
    );

    // Emit event
    this.emit('web_search', {
      type: 'web_search',
      agentId: agent.id,
      agentName: agent.name,
      query: action.query,
      results: results,
      timestamp: new Date()
    });

    console.log(`✅ ${agent.name} found ${results.length} results`);
  }

  private async handleInternalThought(
    agent: Agent,
    action: Extract<AgentAction, { action: 'internal_thought' }>
  ) {
    console.log(`💭 ${agent.name} thinks: ${action.thought}`);

    // Store thought in memory
    await this.ragService.storeMemory(agent.id, 'thought', action.thought);

    // Emit event
    this.emit('thought', {
      type: 'thought',
      agentId: agent.id,
      agentName: agent.name,
      thought: action.thought,
      timestamp: new Date()
    });
  }
}
