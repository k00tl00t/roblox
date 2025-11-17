import { useEffect, useState } from 'react';
import axios from 'axios';
import GameCanvas from './components/GameCanvas';
import SidebarAgents from './components/SidebarAgents';
import LogPanel from './components/LogPanel';
import ConfigModal from './components/ConfigModal';
import { WorldState, Message, WSEvent } from './types';

const API_URL = 'http://localhost:3001/api';
const WS_URL = 'ws://localhost:3002';

function App() {
  const [worldState, setWorldState] = useState<WorldState | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [wsConnected, setWsConnected] = useState(false);
  const [engineRunning, setEngineRunning] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    initializeWorld();
    connectWebSocket();
  }, []);

  // Auto-refresh world state every 3 seconds
  useEffect(() => {
    if (!autoRefresh || !worldState) return;

    const interval = setInterval(() => {
      loadWorldState(worldState.world.id);
    }, 3000);

    return () => clearInterval(interval);
  }, [autoRefresh, worldState]);

  const initializeWorld = async () => {
    try {
      // Check if worlds exist
      const worldsResponse = await axios.get(`${API_URL}/worlds`);
      let worldId: string;

      if (worldsResponse.data.length === 0) {
        // Create a new world
        const newWorld = await axios.post(`${API_URL}/worlds`, {
          name: 'Office RPG',
          tileset_url: '/assets/tilesets/office.png',
          tilemap_url: '/assets/maps/office.json'
        });
        worldId = newWorld.data.id;

        // Create some initial agents
        await createInitialAgents(worldId);
      } else {
        worldId = worldsResponse.data[0].id;
      }

      // Load world state
      await loadWorldState(worldId);
    } catch (error) {
      console.error('Error initializing world:', error);
    }
  };

  const createInitialAgents = async (worldId: string) => {
    const agents = [
      {
        world_id: worldId,
        name: 'Alice',
        role: 'researcher',
        personality: { curious: true, methodical: true },
        tile_x: 5,
        tile_y: 5
      },
      {
        world_id: worldId,
        name: 'Bob',
        role: 'developer',
        personality: { practical: true, detail_oriented: true },
        tile_x: 8,
        tile_y: 5
      },
      {
        world_id: worldId,
        name: 'Charlie',
        role: 'strategist',
        personality: { big_picture: true, collaborative: true },
        tile_x: 6,
        tile_y: 8
      }
    ];

    for (const agent of agents) {
      try {
        await axios.post(`${API_URL}/agents`, agent);
      } catch (error) {
        console.error('Error creating agent:', error);
      }
    }
  };

  const loadWorldState = async (worldId: string) => {
    try {
      const response = await axios.get(`${API_URL}/worlds/${worldId}/state`);
      setWorldState(response.data);
      setMessages(response.data.messages || []);
    } catch (error) {
      console.error('Error loading world state:', error);
    }
  };

  const connectWebSocket = () => {
    const ws = new WebSocket(WS_URL);

    ws.onopen = () => {
      console.log('WebSocket connected');
      setWsConnected(true);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        handleWSEvent(data);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setWsConnected(false);
      // Reconnect after 3 seconds
      setTimeout(connectWebSocket, 3000);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  };

  const handleWSEvent = (event: { type: string; data: WSEvent }) => {
    if (event.type === 'dialogue') {
      const dialogueEvent = event.data as any;
      const newMessage: Message = {
        id: Date.now().toString(),
        world_id: worldState?.world.id || '',
        speaker_agent_id: dialogueEvent.speakerId,
        target_agent_id: dialogueEvent.targetId,
        content: dialogueEvent.text,
        created_at: new Date().toISOString(),
        speaker_name: dialogueEvent.speakerName,
        target_name: dialogueEvent.targetName
      };
      setMessages(prev => [...prev, newMessage]);
    }
    // Handle other event types (web_search, thought) for visualization
  };

  const startEngine = async () => {
    if (!worldState) return;
    try {
      await axios.post(`${API_URL}/engine/start/${worldState.world.id}`);
      setEngineRunning(true);
    } catch (error) {
      console.error('Error starting engine:', error);
    }
  };

  const stopEngine = async () => {
    try {
      await axios.post(`${API_URL}/engine/stop`);
      setEngineRunning(false);
    } catch (error) {
      console.error('Error stopping engine:', error);
    }
  };

  const handleAgentCreated = async () => {
    if (worldState) {
      await loadWorldState(worldState.world.id);
    }
  };

  const clearMessages = () => {
    setMessages([]);
  };

  if (!worldState) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-white text-2xl">Loading world...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      <div className="flex-1 flex flex-col">
        <div className="bg-gray-800 p-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">RPG Agents Office</h1>
              <p className="text-sm text-gray-400 mt-1">
                {worldState.agents.length} agent{worldState.agents.length !== 1 ? 's' : ''} • {messages.length} message{messages.length !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-sm">{wsConnected ? 'Connected' : 'Disconnected'}</span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="auto-refresh"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className="w-4 h-4"
                />
                <label htmlFor="auto-refresh" className="text-sm cursor-pointer">
                  Auto-refresh
                </label>
              </div>

              <button
                onClick={() => setShowConfigModal(true)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded transition-colors"
              >
                + Add Agent
              </button>

              <button
                onClick={engineRunning ? stopEngine : startEngine}
                className={`px-4 py-2 rounded font-medium transition-colors ${
                  engineRunning
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                {engineRunning ? '⏸ Stop' : '▶ Start'}
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 bg-gray-800">
          <GameCanvas world={worldState.world} agents={worldState.agents} />
        </div>

        <LogPanel messages={messages} onClear={clearMessages} />
      </div>

      <SidebarAgents agents={worldState.agents} />

      {showConfigModal && (
        <ConfigModal
          worldId={worldState.world.id}
          onClose={() => setShowConfigModal(false)}
          onAgentCreated={handleAgentCreated}
        />
      )}
    </div>
  );
}

export default App;
