import { create } from 'zustand';

export interface DialogItem {
  text: string;
  callback?: () => void;
  actionId?: number;
  buttonAction?: number;
  sequenceId?: number;
}

export interface InventoryItem {
  name: string;
  count: number;
  active: number;
  type?: number;
  params?: any[];
}

export interface GamePaths {
  root: string;
  res: string;
  script: string;
  img: string;
}

export interface GameState {
  sceneIndex: number;
  timeRemaining: number; // seconds
  thirst: number; // 0-100
  hunger: number; // 0-100
  score: number;
  isNight: boolean;
  
  // Items
  waterUses: number; // 2 bottles * 3 uses = 6
  barCount: number; // 2 bars

  // Script Mode UI States
  internalSceneId: number;
  showTopLeft: number;
  minimapId: number;
  showContinueBtn: boolean;
  showExploreBtn: boolean;
  inventoryVisible: boolean;
  inventoryItems: InventoryItem[];
  continueClicked: boolean;
  exploreClicked: boolean;

  // New UI text
  showScore: number;
  showTaskInfo: number;
  showRewardInfo: number;
  showBonusInfo: number;
  showCountdown: boolean;
  showHungerInfo: boolean;
  showThirstInfo: boolean;
  taskText: string;
  rewardText: string;
  bonusNum: number;
  usedItems: string[];

  // UI State
  dialogQueue: DialogItem[];
  shownDialogs: string[];
  scriptError: boolean;
  showExplore: boolean;
  showContinue: boolean;
  isGameOver: boolean;

  // Flags for one-time tips
  hasShownThirstTip: boolean;
  hasShownHungerTip: boolean;
  hasUsedWater: boolean; // track if explored
  hasUsedBar: boolean;

  setSceneIndex: (idx: number) => void;
  tick: () => void;
  addScore: (amt: number) => void;
  reduceStats: (thirstDec: number, hungerDec: number) => void;
  useWater: () => void;
  useBar: () => void;
  showDialog: (text: string, callback?: () => void) => void;
  closeDialog: () => void;
  setExplore: (show: boolean) => void;
  setContinue: (show: boolean) => void;
  setNight: (isNight: boolean) => void;
  setGameOver: (isOver: boolean) => void;
  setScriptError: (err: boolean) => void;
  markThirstTip: () => void;
  markHungerTip: () => void;

  saveConfigs: any[];
  selectedSaveConfig: any | null;
  gamePaths: GamePaths | null;
  fetchSaveConfigs: () => Promise<void>;
  selectSaveConfig: (config: any) => void;

  setScriptState: (updates: Partial<GameState>) => void;
  queueScriptDialog: (text: string, nextScene: number, buttonAction?: number, sequenceId?: number) => void;
  addInventoryItem: (name: string, count: number, active: number) => void;
  updateInventoryItem: (name: string, active: number) => void;
  removeInventoryItem: (name: string, count: number) => void;
  setInventoryItemUse: (name: string, type: number, params: any[]) => void;
  markItemUsed: (name: string) => void;
  
  subtitles: string[];
  currentSubtitleIndex: number;
  showSubtitles: boolean;
  autoSubtitleOldInventoryVisible: boolean;
  queueSubtitles: (texts: string[]) => void;
  advanceSubtitle: () => void;
  endSubtitles: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  sceneIndex: 1,
  timeRemaining: 100 * 3600, // 100 hours
  thirst: 100,
  hunger: 100,
  score: 0,
  isNight: false,
  
  waterUses: 6, // 6 thirds of a bottle
  barCount: 2,

  internalSceneId: 1,
  showTopLeft: 0,
  minimapId: 0,
  showContinueBtn: false,
  showExploreBtn: false,
  inventoryVisible: false,
  inventoryItems: [],
  continueClicked: false,
  exploreClicked: false,

  showScore: 0,
  showTaskInfo: 0,
  showRewardInfo: 0,
  showBonusInfo: 0,
  showCountdown: true,
  showHungerInfo: true,
  showThirstInfo: true,
  taskText: '',
  rewardText: '',
  bonusNum: 0,
  usedItems: [],

  dialogQueue: [],
  shownDialogs: [],
  scriptError: false,
  showExplore: false,
  showContinue: false,
  isGameOver: false,
  
  subtitles: [],
  currentSubtitleIndex: 0,
  showSubtitles: false,
  autoSubtitleOldInventoryVisible: false,

  hasShownThirstTip: false,
  hasShownHungerTip: false,
  hasUsedWater: false,
  hasUsedBar: false,

  saveConfigs: [],
  selectedSaveConfig: null,
  gamePaths: null,
  
  fetchSaveConfigs: async () => {
    try {
      const res = await fetch('/Game-Project/config.json');
      const data = await res.json();
      set({ saveConfigs: data });
    } catch (e) {
      console.error('Failed to fetch save configs', e);
    }
  },
  
  selectSaveConfig: (config: any) => {
    const root = '/Game-Project/';
    const res = `/Game-Project/${config.id}/`;
    const script = `/Game-Project/${config.id}/script/`;
    const img = `/Game-Project/${config.id}/img/`;
    set({
      selectedSaveConfig: config,
      gamePaths: { root, res, script, img },
      showScore: 0,
      showTaskInfo: 0,
      showRewardInfo: 0,
      showBonusInfo: 0,
      showCountdown: true,
      showHungerInfo: true,
      showThirstInfo: true,
      taskText: '',
      rewardText: '',
      bonusNum: 0,
      usedItems: []
    });
  },

  setScriptState: (updates) => set(updates),

  queueScriptDialog: (text, nextScene, buttonAction = 1, sequenceId) => set((state) => {
    const dialogKey = sequenceId !== undefined ? `${text}_${sequenceId}` : text;
    if (state.shownDialogs.includes(dialogKey)) return state;

    const item: DialogItem = {
      text,
      actionId: nextScene,
      buttonAction,
      sequenceId,
      callback: () => {
        // Force end subtitles and restore inventory if needed
        const currentState = get();
        if (currentState.currentSubtitleIndex > 0 || currentState.showSubtitles) {
          if (currentState.autoSubtitleOldInventoryVisible) {
            set({ showSubtitles: false, subtitles: [], currentSubtitleIndex: 0, autoSubtitleOldInventoryVisible: false, inventoryVisible: true });
          } else {
            set({ showSubtitles: false, subtitles: [], currentSubtitleIndex: 0 });
          }
        }

        if (sequenceId !== undefined && sequenceId !== 0) {
          (window as any).文字框序列ID = sequenceId;
        }
        
        if (nextScene === 0) {
          // just close, but if sequenceId exists and is not 0, we re-execute the current scene to process new conditions
          if (sequenceId !== undefined && sequenceId !== 0) {
             const currentScene = get().internalSceneId;
             if ((window as any).executeScript) {
               (window as any).executeScript(currentScene, true);
             }
          }
        } else if (nextScene === -1) {
          set({ isGameOver: true });
        } else if (nextScene === -2) {
          set({ sceneIndex: 2, dialogQueue: [], shownDialogs: [] });
          // Note: SceneController automatically emits 'change-scene' 2 when sceneIndex becomes 2
        } else {
          // execute next scene
          if ((window as any).executeScript) {
            (window as any).executeScript(nextScene);
          }
        }
      }
    };
    return { 
      dialogQueue: [...state.dialogQueue, item],
      shownDialogs: [...state.shownDialogs, dialogKey]
    };
  }),

  queueSubtitles: (texts) => set((state) => {
    // Determine if inventory is currently shown
    const oldVisible = state.inventoryVisible;
    (window as any).自动字幕框处理_原物品栏是否显示 = oldVisible;
    return {
      showSubtitles: true, 
      subtitles: texts, 
      currentSubtitleIndex: 0,
      autoSubtitleOldInventoryVisible: oldVisible,
      // If inventory is shown, hide it. If it's already hidden, do nothing to it.
      inventoryVisible: oldVisible ? false : state.inventoryVisible
    };
  }),
  
  advanceSubtitle: () => set((state) => ({ currentSubtitleIndex: state.currentSubtitleIndex + 1 })),
  
  endSubtitles: () => set((state) => {
    (window as any).自动字幕框处理_原物品栏是否显示 = false;
    return { 
      showSubtitles: false, 
      subtitles: [], 
      currentSubtitleIndex: 0,
      inventoryVisible: state.autoSubtitleOldInventoryVisible ? true : state.inventoryVisible,
      autoSubtitleOldInventoryVisible: false
    };
  }),

  addInventoryItem: (name, count, active) => set((state) => {
    const items = state.inventoryItems.map(i => ({...i}));
    const existing = items.find(i => i.name === name);
    if (existing) {
      existing.count += count;
      existing.active = active;
    } else {
      items.push({ name, count, active });
    }
    return { inventoryItems: items };
  }),

  updateInventoryItem: (name, active) => set((state) => {
    const items = state.inventoryItems.map(i => ({...i}));
    const existing = items.find(i => i.name === name);
    if (existing) {
      existing.active = active;
    }
    return { inventoryItems: items };
  }),

  removeInventoryItem: (name, count) => set((state) => {
    const items = state.inventoryItems.map(i => ({...i}));
    const existingIndex = items.findIndex(i => i.name === name);
    if (existingIndex >= 0) {
      items[existingIndex].count -= count;
      if (items[existingIndex].count <= 0) {
        items.splice(existingIndex, 1);
      }
    }
    return { inventoryItems: items };
  }),

  setInventoryItemUse: (name, type, params) => set((state) => {
    const items = state.inventoryItems.map(i => ({...i}));
    const existing = items.find(i => i.name === name);
    if (existing) {
      existing.type = type;
      existing.params = params;
    }
    return { inventoryItems: items };
  }),

  markItemUsed: (name) => set((state) => ({ usedItems: [...state.usedItems, name] })),

  setSceneIndex: (idx) => set({ sceneIndex: idx }),
  
  tick: () => set((state) => {
    if (state.sceneIndex < 4 || state.isGameOver || state.dialogQueue.length > 0) return state;

    let newThirst = state.thirst;
    let newHunger = state.hunger;

    const t = state.timeRemaining - 1;
    
    // Thirst: per 10s decrease 1 (night 2)
    if (t % 10 === 0) {
      newThirst -= state.isNight ? 2 : 1;
    }
    // Hunger: per 15s decrease 1 (night 1.5 -> let's say 3 every 30s)
    if (t % 30 === 0) {
      newHunger -= state.isNight ? 3 : 2; 
    } else if (t % 15 === 0) {
      newHunger -= state.isNight ? 1.5 : 1;
    }

    return {
      timeRemaining: Math.max(0, t),
      thirst: Math.max(0, newThirst),
      hunger: Math.max(0, newHunger)
    };
  }),

  addScore: (amt) => set((state) => ({ score: state.score + amt })),

  reduceStats: (thirstDec, hungerDec) => set((state) => ({
    thirst: Math.max(0, state.thirst - thirstDec),
    hunger: Math.max(0, state.hunger - Math.ceil(hungerDec))
  })),
  
  useWater: () => set((state) => {
    if (state.waterUses <= 0) return state;
    return {
      waterUses: state.waterUses - 1,
      thirst: Math.min(100, state.thirst + 33.3)
    };
  }),
  
  useBar: () => set((state) => {
    if (state.barCount <= 0) return state;
    return {
      barCount: state.barCount - 1,
      hunger: Math.min(100, state.hunger + 33.3)
    };
  }),

  showDialog: (text, cb) => set((state) => ({ 
    dialogQueue: [...state.dialogQueue, { text, callback: cb }] 
  })),
  
  closeDialog: () => set((state) => {
    const queue = [...state.dialogQueue];
    if (queue.length === 0) return state;
    
    const current = queue.shift();
    if (current?.callback) {
      // Defer the callback so state updates finish first
      setTimeout(() => current.callback!(), 0);
    }
    return { dialogQueue: queue };
  }),

  setExplore: (show) => set({ showExplore: show }),
  setContinue: (show) => set({ showContinue: show }),
  setNight: (isNight) => set({ isNight }),
  setGameOver: (isOver) => set({ isGameOver: isOver }),
  setScriptError: (err) => set({ scriptError: err }),
  
  markThirstTip: () => set({ hasShownThirstTip: true }),
  markHungerTip: () => set({ hasShownHungerTip: true }),
}));
