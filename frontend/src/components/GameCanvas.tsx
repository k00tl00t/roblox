import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { createGameConfig } from '../game/config';
import { Agent, World } from '../types';
import MainScene from '../game/scenes/MainScene';

interface Props {
  world: World;
  agents: Agent[];
}

function GameCanvas({ world, agents }: Props) {
  const gameRef = useRef<Phaser.Game | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Create Phaser game
    const config = createGameConfig(containerRef.current.id);
    gameRef.current = new Phaser.Game(config);

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!gameRef.current) return;

    // Update agents in the scene
    const scene = gameRef.current.scene.getScene('MainScene') as MainScene;
    if (scene && scene.scene.isActive()) {
      scene.updateAgents(agents);
    }
  }, [agents]);

  return (
    <div className="w-full h-full flex items-center justify-center bg-gray-900">
      <div
        id="game-container"
        ref={containerRef}
        className="rounded-lg overflow-hidden shadow-2xl"
      />
    </div>
  );
}

export default GameCanvas;
