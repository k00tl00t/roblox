import Phaser from 'phaser';
import { Agent } from '../../types';
import { AgentSprite } from '../entities/AgentSprite';

export default class MainScene extends Phaser.Scene {
  private agentSprites: Map<string, AgentSprite> = new Map();
  private tileSize: number = 32;
  private gridWidth: number = 25;
  private gridHeight: number = 18;

  constructor() {
    super({ key: 'MainScene' });
  }

  preload() {
    // Create a simple agent sprite
    this.createAgentTexture();

    // Create floor tiles
    this.createFloorTiles();
  }

  create() {
    // Draw grid background
    this.createGrid();

    // Create floor
    this.createFloor();

    // Add some decorations
    this.createDecorations();
  }

  private createAgentTexture() {
    // Create a simple circle sprite for agents
    const graphics = this.make.graphics({ x: 0, y: 0, add: false });
    graphics.fillStyle(0x4a90e2, 1);
    graphics.fillCircle(16, 24, 12);
    graphics.fillStyle(0x333333, 1);
    graphics.fillCircle(12, 20, 3);
    graphics.fillCircle(20, 20, 3);
    graphics.lineStyle(2, 0x333333, 1);
    graphics.arc(16, 26, 6, 0, Math.PI);
    graphics.strokePath();

    graphics.generateTexture('agent', 32, 32);
    graphics.destroy();
  }

  private createFloorTiles() {
    // Create floor tile texture
    const floorGraphics = this.make.graphics({ x: 0, y: 0, add: false });
    floorGraphics.fillStyle(0x8b7355, 1);
    floorGraphics.fillRect(0, 0, 32, 32);
    floorGraphics.lineStyle(1, 0x6b5545, 1);
    floorGraphics.strokeRect(0, 0, 32, 32);
    floorGraphics.generateTexture('floor', 32, 32);
    floorGraphics.destroy();

    // Create wall tile texture
    const wallGraphics = this.make.graphics({ x: 0, y: 0, add: false });
    wallGraphics.fillStyle(0x555555, 1);
    wallGraphics.fillRect(0, 0, 32, 32);
    wallGraphics.lineStyle(1, 0x444444, 1);
    wallGraphics.strokeRect(0, 0, 32, 32);
    wallGraphics.generateTexture('wall', 32, 32);
    wallGraphics.destroy();

    // Create desk texture
    const deskGraphics = this.make.graphics({ x: 0, y: 0, add: false });
    deskGraphics.fillStyle(0x8B4513, 1);
    deskGraphics.fillRect(0, 0, 32, 32);
    deskGraphics.fillStyle(0x654321, 1);
    deskGraphics.fillRect(2, 2, 28, 28);
    deskGraphics.generateTexture('desk', 32, 32);
    deskGraphics.destroy();
  }

  private createGrid() {
    const graphics = this.add.graphics();
    graphics.lineStyle(1, 0x333333, 0.3);

    for (let x = 0; x <= this.gridWidth; x++) {
      graphics.lineBetween(
        x * this.tileSize,
        0,
        x * this.tileSize,
        this.gridHeight * this.tileSize
      );
    }

    for (let y = 0; y <= this.gridHeight; y++) {
      graphics.lineBetween(
        0,
        y * this.tileSize,
        this.gridWidth * this.tileSize,
        y * this.tileSize
      );
    }

    graphics.setDepth(0);
  }

  private createFloor() {
    for (let y = 0; y < this.gridHeight; y++) {
      for (let x = 0; x < this.gridWidth; x++) {
        const tile = this.add.image(x * this.tileSize, y * this.tileSize, 'floor');
        tile.setOrigin(0, 0);
        tile.setDepth(1);
      }
    }
  }

  private createDecorations() {
    // Add some desks
    const deskPositions = [
      [3, 3], [7, 3], [11, 3],
      [3, 7], [7, 7], [11, 7],
      [3, 11], [7, 11], [11, 11]
    ];

    deskPositions.forEach(([x, y]) => {
      const desk = this.add.image(x * this.tileSize, y * this.tileSize, 'desk');
      desk.setOrigin(0, 0);
      desk.setDepth(5);
    });

    // Add walls around the edges
    for (let x = 0; x < this.gridWidth; x++) {
      const topWall = this.add.image(x * this.tileSize, 0, 'wall');
      topWall.setOrigin(0, 0);
      topWall.setDepth(5);

      const bottomWall = this.add.image(x * this.tileSize, (this.gridHeight - 1) * this.tileSize, 'wall');
      bottomWall.setOrigin(0, 0);
      bottomWall.setDepth(5);
    }

    for (let y = 1; y < this.gridHeight - 1; y++) {
      const leftWall = this.add.image(0, y * this.tileSize, 'wall');
      leftWall.setOrigin(0, 0);
      leftWall.setDepth(5);

      const rightWall = this.add.image((this.gridWidth - 1) * this.tileSize, y * this.tileSize, 'wall');
      rightWall.setOrigin(0, 0);
      rightWall.setDepth(5);
    }
  }

  updateAgents(agents: Agent[]) {
    // Update existing agents and create new ones
    agents.forEach(agent => {
      let sprite = this.agentSprites.get(agent.id);

      if (!sprite) {
        sprite = new AgentSprite(this, agent);
        this.agentSprites.set(agent.id, sprite);
      } else {
        sprite.updateAgent(agent);
      }
    });

    // Remove agents that no longer exist
    const currentAgentIds = new Set(agents.map(a => a.id));
    this.agentSprites.forEach((sprite, id) => {
      if (!currentAgentIds.has(id)) {
        sprite.destroy();
        this.agentSprites.delete(id);
      }
    });
  }

  showAgentSpeech(agentId: string, text: string) {
    const sprite = this.agentSprites.get(agentId);
    if (sprite) {
      sprite.showSpeechBubble(text);
    }
  }
}
