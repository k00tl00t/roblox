import { Router } from 'express';
import { AgentModel } from '../models/Agent';
import { MemoryModel } from '../models/Memory';
import { EnergyLogModel } from '../models/EnergyLog';

const router = Router();

// Create a new agent
router.post('/', async (req, res) => {
  try {
    const { world_id, name, role, personality, tile_x, tile_y } = req.body;

    if (!world_id || !name || !role) {
      return res.status(400).json({ error: 'world_id, name, and role are required' });
    }

    const agent = await AgentModel.create(world_id, {
      name,
      role,
      personality,
      tile_x,
      tile_y
    });

    res.status(201).json(agent);
  } catch (error) {
    console.error('Error creating agent:', error);
    res.status(500).json({ error: 'Failed to create agent' });
  }
});

// Get agent by ID
router.get('/:id', async (req, res) => {
  try {
    const agent = await AgentModel.findById(req.params.id);
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }
    res.json(agent);
  } catch (error) {
    console.error('Error fetching agent:', error);
    res.status(500).json({ error: 'Failed to fetch agent' });
  }
});

// Get agent's memories
router.get('/:id/memories', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const memories = await MemoryModel.findByAgentId(req.params.id, limit);
    res.json(memories);
  } catch (error) {
    console.error('Error fetching memories:', error);
    res.status(500).json({ error: 'Failed to fetch memories' });
  }
});

// Get agent's energy logs
router.get('/:id/energy', async (req, res) => {
  try {
    const minutes = parseInt(req.query.minutes as string) || 60;
    const stats = await EnergyLogModel.getEnergyStats(req.params.id, minutes);
    const logs = await EnergyLogModel.findByAgentId(req.params.id, 50);

    res.json({
      stats,
      logs
    });
  } catch (error) {
    console.error('Error fetching energy data:', error);
    res.status(500).json({ error: 'Failed to fetch energy data' });
  }
});

// Update agent
router.patch('/:id', async (req, res) => {
  try {
    const updates = req.body;
    const agent = await AgentModel.update(req.params.id, updates);
    res.json(agent);
  } catch (error) {
    console.error('Error updating agent:', error);
    res.status(500).json({ error: 'Failed to update agent' });
  }
});

export default router;
