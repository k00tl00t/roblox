import axios from 'axios';
import { Agent, AgentAction, RAGContext } from '../types';

export class LLMService {
  private apiKey: string;
  private model: string;
  private baseURL: string = 'https://openrouter.ai/api/v1';

  constructor() {
    this.apiKey = process.env.OPENROUTER_API_KEY || '';
    this.model = process.env.OPENROUTER_MODEL || 'anthropic/claude-3-sonnet-20240229';
  }

  async generateAgentAction(
    agent: Agent,
    context: RAGContext,
    otherAgents: Agent[]
  ): Promise<AgentAction> {
    const systemPrompt = this.buildSystemPrompt(agent, otherAgents);
    const userPrompt = this.buildUserPrompt(context);

    try {
      const response = await axios.post(
        `${this.baseURL}/chat/completions`,
        {
          model: this.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.7,
          max_tokens: 500,
          response_format: { type: 'json_object' }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'http://localhost:3001',
            'X-Title': 'RPG Agents System'
          }
        }
      );

      const content = response.data.choices[0]?.message?.content;
      if (!content) {
        return { action: 'idle' };
      }

      const action = JSON.parse(content) as AgentAction;
      return this.validateAction(action);
    } catch (error) {
      console.error('Error calling LLM:', error);
      return { action: 'idle' };
    }
  }

  private buildSystemPrompt(agent: Agent, otherAgents: Agent[]): string {
    const agentNames = otherAgents.map(a => a.name).join(', ');
    const personality = JSON.stringify(agent.personality);

    return `You are ${agent.name}, a ${agent.role} agent working in an RPG office environment.

Your personality: ${personality}

Your goal is to collaborate with other agents to accomplish tasks. You can:
1. Talk to other agents (available agents: ${agentNames})
2. Search the web for information
3. Have internal thoughts to plan your next actions
4. Move around the office (later feature)

You should be proactive, ask useful questions, share findings, and work towards your goals.

IMPORTANT: Your response must be a valid JSON object with one of these formats:

For talking to an agent:
{
  "action": "talk_to_agent",
  "targetAgentName": "AgentName",
  "message": "Your message here"
}

For web search:
{
  "action": "web_search",
  "query": "your search query"
}

For internal thought:
{
  "action": "internal_thought",
  "thought": "your private thought"
}

For doing nothing:
{
  "action": "idle"
}`;
  }

  private buildUserPrompt(context: RAGContext): string {
    const memories = context.memories.slice(0, 5);
    const messages = context.recentMessages.slice(-10);

    let prompt = 'Context:\n\n';

    if (memories.length > 0) {
      prompt += 'Your recent memories:\n';
      memories.forEach(m => {
        prompt += `- [${m.type}] ${m.content.substring(0, 200)}\n`;
      });
      prompt += '\n';
    }

    if (messages.length > 0) {
      prompt += 'Recent conversation:\n';
      messages.forEach(m => {
        const speaker = (m as any).speaker_name || 'Unknown';
        const target = (m as any).target_name || 'everyone';
        prompt += `${speaker} → ${target}: ${m.content}\n`;
      });
      prompt += '\n';
    }

    prompt += 'What do you want to do next? Remember to respond with valid JSON only.';

    return prompt;
  }

  private validateAction(action: any): AgentAction {
    if (!action || typeof action !== 'object') {
      return { action: 'idle' };
    }

    switch (action.action) {
      case 'talk_to_agent':
        if (action.targetAgentName && action.message) {
          return action as AgentAction;
        }
        break;
      case 'web_search':
        if (action.query) {
          return action as AgentAction;
        }
        break;
      case 'internal_thought':
        if (action.thought) {
          return action as AgentAction;
        }
        break;
      case 'idle':
        return action as AgentAction;
    }

    return { action: 'idle' };
  }
}
