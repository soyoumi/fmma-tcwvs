import Phaser from 'phaser';
import { EventBus } from '../../EventBus';

export class GameScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  
  private sceneImages: Record<number, string> = {
    1: 'ui_disclaimer_base',
    2: 'bg_island_overview',
    3: 'bg_camp_table_v2',
    4: 'bg_tarp_camp_v3',
    5: 'bg_camp_day_v3',
    6: 'bg_water_reeds_v3',
    7: 'bg_tent_night_v3',
    8: 'bg_camp_night_v2'
  };

  constructor() {
    super('GameScene');
  }

  create() {
    const { width, height } = this.scale;
    
    // Default background (hidden initially)
    this.bg = this.add.image(width / 2, height / 2, 'ui_disclaimer_base').setAlpha(0);

    EventBus.on('change-scene', (index: number) => {
      if (index === 1 || index === 2) {
        this.bg.setAlpha(0);
        return;
      }
      this.bg.setAlpha(1);
      const key = this.sceneImages[index];
      if (key) {
        this.bg.setTexture(key);
        const scale = width / this.bg.width;
        this.bg.setScale(scale);
      }
    });

    EventBus.on('change-script-scene', async (scriptSceneId: number, imgPath: string) => {
      if (!imgPath) return;
      
      let bgFileName = '';
      try {
         const configUrl = `${imgPath.replace('img/', '')}bg-config.json`;
         const res = await fetch(configUrl);
         if (res.ok) {
           const config = await res.json();
           const match = config.find((c: any) => c.sceneid == scriptSceneId);
           if (match && match.dst) {
             bgFileName = match.dst;
           }
         }
      } catch (e) {
         console.warn('No bg-config.json found or failed to load');
      }

      if (!bgFileName) {
        if (scriptSceneId === 1) {
          bgFileName = 'bg_island_overview.png';
        } else {
          const bgId = scriptSceneId - 1;
          bgFileName = `bg_${bgId}.png`;
        }
      }

      const url = `${imgPath}${bgFileName}`;
      const key = `script_bg_${url}`;

      if (!this.textures.exists(key)) {
        this.bg.setAlpha(0); // Hide previous image while loading
        this.load.image(key, url);
        this.load.once(`filecomplete-image-${key}`, () => {
          if (this.textures.exists(key)) {
            this.bg.setTexture(key);
            const scale = width / this.bg.width;
            this.bg.setScale(scale);
            this.bg.setAlpha(1); // Restore visibility
          }
        });
        this.load.start();
      } else {
        this.bg.setTexture(key);
        const scale = width / this.bg.width;
        this.bg.setScale(scale);
        this.bg.setAlpha(1); // Ensure visibility is restored
      }
    });

    EventBus.on('change-script-background-direct', (url: string) => {
      if (!url) return;
      const key = `custom_bg_${url}`;
      if (!this.textures.exists(key)) {
        this.bg.setAlpha(0);
        this.load.image(key, url);
        this.load.once(`filecomplete-image-${key}`, () => {
          if (this.textures.exists(key)) {
            this.bg.setTexture(key);
            const scale = width / this.bg.width;
            this.bg.setScale(scale);
            this.bg.setAlpha(1);
          }
        });
        this.load.start();
      } else {
        this.bg.setTexture(key);
        const scale = width / this.bg.width;
        this.bg.setScale(scale);
        this.bg.setAlpha(1);
      }
    });

    // Notify React that Phaser is ready
    EventBus.emit('phaser-ready');
  }

  shutdown() {
    EventBus.removeAllListeners('change-scene');
  }
}
