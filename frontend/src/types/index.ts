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
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  world_id: string;
  speaker_agent_id: string;
  target_agent_id: string | null;
  content: string;
  created_at: string;
  speaker_name?: string;
  target_name?: string;
}

export interface World {
  id: string;
  name: string;
  tileset_url: string;
  tilemap_url: string;
  created_at: string;
}

export interface WorldState {
  world: World;
  agents: Agent[];
  messages: Message[];
}

export interface DialogueEvent {
  type: 'dialogue';
  speakerId: string;
  speakerName: string;
  targetId: string;
  targetName: string;
  text: string;
  timestamp: Date;
}

export interface WebSearchEvent {
  type: 'web_search';
  agentId: string;
  agentName: string;
  query: string;
  results: Array<{
    title: string;
    snippet: string;
    link: string;
  }>;
  timestamp: Date;
}

export interface ThoughtEvent {
  type: 'thought';
  agentId: string;
  agentName: string;
  thought: string;
  timestamp: Date;
}

export type WSEvent = DialogueEvent | WebSearchEvent | ThoughtEvent;
