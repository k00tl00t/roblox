import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Server as WebSocketServer } from 'ws';
import { createServer } from 'http';
import { initDatabase } from './config/database';
import { AgentEngine } from './services/AgentEngine';
import worldRoutes from './routes/worldRoutes';
import agentRoutes from './routes/agentRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const WS_PORT = process.env.WS_PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/worlds', worldRoutes);
app.use('/api/agents', agentRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// WebSocket server for real-time updates
const httpServer = createServer();
const wss = new WebSocketServer({ server: httpServer });

const clients = new Set<any>();

wss.on('connection', (ws) => {
  console.log('🔌 WebSocket client connected');
  clients.add(ws);

  ws.on('close', () => {
    console.log('🔌 WebSocket client disconnected');
    clients.delete(ws);
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
    clients.delete(ws);
  });
});

// Broadcast function
function broadcast(data: any) {
  const message = JSON.stringify(data);
  clients.forEach((client) => {
    if (client.readyState === 1) { // OPEN
      client.send(message);
    }
  });
}

// Initialize agent engine
const agentEngine = new AgentEngine();

// Listen to agent engine events and broadcast them
agentEngine.on('message', (data) => {
  broadcast({ type: 'dialogue', data });
});

agentEngine.on('web_search', (data) => {
  broadcast({ type: 'web_search', data });
});

agentEngine.on('thought', (data) => {
  broadcast({ type: 'thought', data });
});

// Endpoint to start/stop agent engine
app.post('/api/engine/start/:worldId', (req, res) => {
  try {
    agentEngine.start(req.params.worldId);
    res.json({ status: 'started', worldId: req.params.worldId });
  } catch (error) {
    console.error('Error starting engine:', error);
    res.status(500).json({ error: 'Failed to start engine' });
  }
});

app.post('/api/engine/stop', (req, res) => {
  try {
    agentEngine.stop();
    res.json({ status: 'stopped' });
  } catch (error) {
    console.error('Error stopping engine:', error);
    res.status(500).json({ error: 'Failed to stop engine' });
  }
});

// Initialize and start server
async function startServer() {
  try {
    console.log('🔧 Initializing database...');
    await initDatabase();

    app.listen(PORT, () => {
      console.log(`✅ HTTP Server running on http://localhost:${PORT}`);
    });

    httpServer.listen(WS_PORT, () => {
      console.log(`✅ WebSocket Server running on ws://localhost:${WS_PORT}`);
    });

    console.log('🎮 RPG Agents System ready!');
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down...');
  agentEngine.stop();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down...');
  agentEngine.stop();
  process.exit(0);
});
