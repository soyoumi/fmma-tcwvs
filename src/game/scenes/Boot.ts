import Phaser from 'phaser';

export class Boot extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    this.load.image('ui_disclaimer_base', '/tasks/ui_disclaimer_base.png');
    this.load.image('bg_island_overview', '/tasks/bg_island_overview.png');
    this.load.image('bg_camp_table_v2', '/tasks/bg_camp_table_v2.png');
    this.load.image('bg_tarp_camp_v3', '/tasks/bg_tarp_camp_v3.png');
    this.load.image('bg_camp_day_v3', '/tasks/bg_camp_day_v3.png');
    this.load.image('bg_water_reeds_v3', '/tasks/bg_water_reeds_v3.png');
    this.load.image('bg_tent_night_v3', '/tasks/bg_tent_night_v3.png');
    this.load.image('bg_camp_night_v2', '/tasks/bg_camp_night_v2.png');
  }

  create() {
    this.scene.start('GameScene');
  }
}
