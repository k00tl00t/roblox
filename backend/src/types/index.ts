export interface Agent {
  id: string;
  world_id: string;
  name: string;
  role: string;
  personality: Record<string, any>;
  energy_current: number;
  energy_max: number;
  tile_x: number;
  tile_y: number;
  status: 'active' | 'tired' | 'idle';
  created_at: Date;
  updated_at: Date;
}

export interface Message {
  id: string;
  world_id: string;
  speaker_agent_id: string;
  target_agent_id: string | null;
  content: string;
  created_at: Date;
}

export interface Memory {
  id: string;
  agent_id: string;
  type: 'thought' | 'web_result' | 'dialogue' | 'plan';
  content: string;
  embedding: number[] | null;
  created_at: Date;
}

export interface EnergyLog {
  id: string;
  agent_id: string;
  type: 'llm' | 'web_search';
  amount: number;
  created_at: Date;
}

export interface World {
  id: string;
  name: string;
  tileset_url: string;
  tilemap_url: string;
  created_at: Date;
}

export type AgentAction =
  | { action: 'talk_to_agent'; targetAgentName: string; message: string }
  | { action: 'web_search'; query: string }
  | { action: 'internal_thought'; thought: string }
  | { action: 'move_to'; tile_x: number; tile_y: number }
  | { action: 'idle' };

export interface WebSearchResult {
  title: string;
  snippet: string;
  link: string;
}

export interface RAGContext {
  memories: Memory[];
  recentMessages: Message[];
}
