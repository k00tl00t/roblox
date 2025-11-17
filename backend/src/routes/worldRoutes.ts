import { Router } from 'express';
import { WorldModel } from '../models/World';
import { AgentModel } from '../models/Agent';
import { MessageModel } from '../models/Message';

const router = Router();

// Get all worlds
router.get('/', async (req, res) => {
  try {
    const worlds = await WorldModel.findAll();
    res.json(worlds);
  } catch (error) {
    console.error('Error fetching worlds:', error);
    res.status(500).json({ error: 'Failed to fetch worlds' });
  }
});

// Create a new world
router.post('/', async (req, res) => {
  try {
    const { name, tileset_url, tilemap_url } = req.body;
    const world = await WorldModel.create({ name, tileset_url, tilemap_url });
    res.status(201).json(world);
  } catch (error) {
    console.error('Error creating world:', error);
    res.status(500).json({ error: 'Failed to create world' });
  }
});

// Get world by ID
router.get('/:id', async (req, res) => {
  try {
    const world = await WorldModel.findById(req.params.id);
    if (!world) {
      return res.status(404).json({ error: 'World not found' });
    }
    res.json(world);
  } catch (error) {
    console.error('Error fetching world:', error);
    res.status(500).json({ error: 'Failed to fetch world' });
  }
});

// Get world state (agents + messages)
router.get('/:id/state', async (req, res) => {
  try {
    const worldId = req.params.id;
    const world = await WorldModel.findById(worldId);

    if (!world) {
      return res.status(404).json({ error: 'World not found' });
    }

    const agents = await AgentModel.findByWorldId(worldId);
    const messages = await MessageModel.getRecentMessages(worldId, 50);

    res.json({
      world,
      agents,
      messages
    });
  } catch (error) {
    console.error('Error fetching world state:', error);
    res.status(500).json({ error: 'Failed to fetch world state' });
  }
});

// Update world
router.patch('/:id', async (req, res) => {
  try {
    const { tileset_url, tilemap_url, name } = req.body;
    const world = await WorldModel.update(req.params.id, {
      tileset_url,
      tilemap_url,
      name
    });
    res.json(world);
  } catch (error) {
    console.error('Error updating world:', error);
    res.status(500).json({ error: 'Failed to update world' });
  }
});

export default router;
