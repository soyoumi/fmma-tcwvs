import Phaser from 'phaser';
import { Boot } from './scenes/Boot';
import { GameScene } from './scenes/GameScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 540,
  height: 960,
  parent: 'game-container',
  backgroundColor: '#000000',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    expandParent: false
  },
  scene: [
    Boot,
    GameScene
  ]
};

export const StartGame = (parent: string) => {
  return new Phaser.Game({ ...config, parent });
};
