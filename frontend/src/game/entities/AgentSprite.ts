import Phaser from 'phaser';
import { Agent } from '../../types';

export class AgentSprite extends Phaser.GameObjects.Container {
  private agent: Agent;
  private sprite: Phaser.GameObjects.Sprite;
  private nameText: Phaser.GameObjects.Text;
  private speechBubble?: Phaser.GameObjects.Container;
  private tileSize: number = 32;

  constructor(scene: Phaser.Scene, agent: Agent) {
    super(scene, agent.tile_x * 32, agent.tile_y * 32);
    this.agent = agent;

    // Create sprite
    this.sprite = scene.add.sprite(0, 0, 'agent', 0);
    this.sprite.setOrigin(0.5, 1);

    // Create name label
    this.nameText = scene.add.text(0, -40, agent.name, {
      fontSize: '12px',
      color: '#ffffff',
      backgroundColor: '#000000aa',
      padding: { x: 4, y: 2 }
    });
    this.nameText.setOrigin(0.5, 0.5);

    // Add to container
    this.add([this.sprite, this.nameText]);

    scene.add.existing(this);
    this.setDepth(10);
  }

  updatePosition(tileX: number, tileY: number, smooth: boolean = true) {
    const targetX = tileX * this.tileSize;
    const targetY = tileY * this.tileSize;

    if (smooth) {
      this.scene.tweens.add({
        targets: this,
        x: targetX,
        y: targetY,
        duration: 500,
        ease: 'Power2'
      });
    } else {
      this.setPosition(targetX, targetY);
    }
  }

  showSpeechBubble(text: string, duration: number = 3000) {
    this.hideSpeechBubble();

    const maxWidth = 200;
    const padding = 8;

    // Create bubble background
    const bubbleText = this.scene.add.text(0, -60, text, {
      fontSize: '14px',
      color: '#000000',
      wordWrap: { width: maxWidth - padding * 2 }
    });
    bubbleText.setOrigin(0.5, 1);

    const bubbleWidth = Math.min(bubbleText.width + padding * 2, maxWidth);
    const bubbleHeight = bubbleText.height + padding * 2;

    const bubble = this.scene.add.graphics();
    bubble.fillStyle(0xffffff, 1);
    bubble.fillRoundedRect(
      -bubbleWidth / 2,
      -60 - bubbleHeight,
      bubbleWidth,
      bubbleHeight,
      8
    );

    // Create tail
    bubble.fillTriangle(
      -8, -60,
      8, -60,
      0, -50
    );

    this.speechBubble = this.scene.add.container(0, 0, [bubble, bubbleText]);
    this.add(this.speechBubble);

    // Auto-hide after duration
    this.scene.time.delayedCall(duration, () => {
      this.hideSpeechBubble();
    });
  }

  hideSpeechBubble() {
    if (this.speechBubble) {
      this.speechBubble.destroy();
      this.speechBubble = undefined;
    }
  }

  getAgent(): Agent {
    return this.agent;
  }

  updateAgent(agent: Agent) {
    this.agent = agent;
    this.nameText.setText(agent.name);

    // Update position if changed
    if (agent.tile_x !== this.x / this.tileSize || agent.tile_y !== this.y / this.tileSize) {
      this.updatePosition(agent.tile_x, agent.tile_y);
    }

    // Update sprite tint based on status
    switch (agent.status) {
      case 'active':
        this.sprite.clearTint();
        break;
      case 'tired':
        this.sprite.setTint(0x888888);
        break;
      case 'idle':
        this.sprite.setTint(0xaaaaaa);
        break;
    }
  }

  destroy(fromScene?: boolean) {
    this.hideSpeechBubble();
    super.destroy(fromScene);
  }
}
