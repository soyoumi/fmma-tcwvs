import { useGameStore } from './store';
import { EventBus } from './EventBus';

export const setupScriptEngine = () => {
  const w = window as any;

  // 载入场景(1);
  w.载入场景 = (sceneId: number) => {
    const paths = useGameStore.getState().gamePaths;
    useGameStore.getState().setScriptState({ internalSceneId: sceneId });
    w.当前场景 = sceneId;
    EventBus.emit('change-script-scene', sceneId, paths?.img);
  };

  // 弹出文字框("...", 2, 1);
  w.弹出文字框 = (text: string, actionId: number, buttonAction: number = 1, sequenceId?: number) => {
    if (!text && actionId !== 0) {
      // 如果没有文字且有动作ID，不弹窗，直接载入场景/执行动作
      if (sequenceId !== undefined) {
        w.文字框序列ID = sequenceId;
      }
      if (actionId === -1) {
        useGameStore.getState().setGameOver(true);
      } else if (actionId === -2) {
        useGameStore.getState().setScriptState({ sceneIndex: 2, dialogQueue: [], shownDialogs: [] });
      } else {
        w.executeScript(actionId);
      }
    } else {
      useGameStore.getState().queueScriptDialog(text, actionId, buttonAction, sequenceId);
    }
  };

  // 查询已使用物品("能量棒")
  w.查询已使用物品 = (itemName: string) => {
    return useGameStore.getState().usedItems.includes(itemName);
  };

  w.显示倒计时信息 = (val: number) => {
    useGameStore.getState().setScriptState({ showCountdown: val === 1 });
  };

  w.显示饥饿度信息 = (val: number) => {
    useGameStore.getState().setScriptState({ showHungerInfo: val > 0 });
  };

  w.显示饥渴度信息 = (val: number) => {
    useGameStore.getState().setScriptState({ showThirstInfo: val > 0 });
  };

  w.增减饥饿度 = (val: number) => {
    if ((w as any).isItemClick) return;
    const current = useGameStore.getState().hunger;
    const next = Math.min(100, Math.max(0, current + val));
    useGameStore.getState().setScriptState({ hunger: next });
  };

  w.增减饥渴度 = (val: number) => {
    if ((w as any).isItemClick) return;
    const current = useGameStore.getState().thirst;
    const next = Math.min(100, Math.max(0, current + val));
    useGameStore.getState().setScriptState({ thirst: next });
  };

  w.显示任务信息 = (val: number) => {
    useGameStore.getState().setScriptState({ showTaskInfo: val });
  };
  w.显示奖励信息 = (val: number) => {
    useGameStore.getState().setScriptState({ showRewardInfo: val });
  };
  w.显示累计奖金 = (val: number) => {
    useGameStore.getState().setScriptState({ showBonusInfo: val });
  };
  
  w.设置任务信息 = (text: string) => {
    useGameStore.getState().setScriptState({ taskText: text });
  };
  w.设置奖励信息 = (text: string) => {
    useGameStore.getState().setScriptState({ rewardText: text });
  };
  w.设置累计奖金 = (num: number) => {
    if ((w as any).isItemClick) return;
    useGameStore.getState().setScriptState({ bonusNum: num });
  };

  // 设置背景图("ptest.png");
  w.设置背景图 = (imageName: string) => {
    const paths = useGameStore.getState().gamePaths;
    if (!paths) return;
    const url = `${paths.img}${imageName}`;
    EventBus.emit('change-script-background-direct', url);
  };

  // 显示顶部左侧信息(1);
  w.显示顶部左侧信息 = (val: number) => {
    useGameStore.getState().setScriptState({ showTopLeft: val });
  };

  // 显示小地图(1);
  w.显示小地图 = (val: number) => {
    useGameStore.getState().setScriptState({ minimapId: val });
  };

  // 显示右侧边按钮(1,0);显示右侧边按钮(2,1);
  w.显示右侧边按钮 = (type: number, visible: number) => {
    if (type === 1) {
      useGameStore.getState().setScriptState({ showContinueBtn: visible === 1 });
    } else if (type === 2) {
      useGameStore.getState().setScriptState({ showExploreBtn: visible === 1 });
    }
  };

  // 显示物品栏(1);
  w.显示物品栏 = (val: number) => {
    useGameStore.getState().setScriptState({ inventoryVisible: val === 1 });
  };

  // 设置倒计时信息(95,20);
  w.设置倒计时信息 = (hours: number, mins: number) => {
    if ((w as any).isItemClick) return;
    useGameStore.getState().setScriptState({ timeRemaining: hours * 3600 + mins * 60 });
  };

  // 设置饥饿度(20);
  w.设置饥饿度 = (val: number) => {
    if ((w as any).isItemClick) return;
    useGameStore.getState().setScriptState({ hunger: val });
  };

  // 设置饥渴度(10);
  w.设置饥渴度 = (val: number) => {
    if ((w as any).isItemClick) return;
    useGameStore.getState().setScriptState({ thirst: val });
  };

  // 设置挑战分(10);
  w.设置挑战分 = (val: number) => {
    useGameStore.getState().setScriptState({ score: val });
  };

  // 增加物品("能量棒",1,1);
  w.增加物品 = (name: string, count: number, active: number) => {
    if (w.isReExecute) return;
    useGameStore.getState().addInventoryItem(name, count, active);
  };

  // 更改物品状态("能量棒",1);
  w.更改物品状态 = (name: string, active: number) => {
    useGameStore.getState().updateInventoryItem(name, active);
  };

  // 移除物品("能量棒",1);
  w.移除物品 = (name: string, count: number) => {
    useGameStore.getState().removeInventoryItem(name, count);
  };

  // 使用物品("能量棒",1,[1,1,10]);
  w.使用物品 = (name: string, type: number, params: any[]) => {
    useGameStore.getState().setInventoryItemUse(name, type, params);
  };

  w.设置场景背景图 = (imageName: string) => {
    const paths = useGameStore.getState().gamePaths;
    if (paths && imageName) {
      const url = `${paths.img}${imageName}`;
      EventBus.emit('change-script-background-direct', url);
    }
  };

  w.还原场景背景图 = () => {
    const paths = useGameStore.getState().gamePaths;
    const sceneId = useGameStore.getState().internalSceneId;
    if (paths && sceneId !== 0) {
      EventBus.emit('change-script-scene', sceneId, paths.img);
    }
  };

  w.自动字幕框 = (texts: string[]) => {
    setTimeout(() => {
      useGameStore.getState().queueSubtitles(texts);
    }, 3000);
  };

  // Load and execute script by ID
  w.executeScript = async (sceneId: number, isReExecute = false) => {
    w.isReExecute = isReExecute;
    const paths = useGameStore.getState().gamePaths;
    if (!paths) return;

    useGameStore.getState().setScriptState({ internalSceneId: sceneId });
    w.当前场景 = sceneId;

    if (w.文字框序列ID === undefined) {
      w.文字框序列ID = 0;
    }

    // Define magic variables for global eval
    w.继续按钮被点击 = useGameStore.getState().continueClicked;
    w.探索按钮被点击 = useGameStore.getState().exploreClicked;
    if (!w.反转记忆数据数组) {
      w.反转记忆数据数组 = [];
    }
    
    // Clear flags if not a re-execute
    if (!isReExecute) {
      // 移除了进入新场景时自动重置文字框序列ID为0的处理
      
      useGameStore.getState().setScriptState({ 
        continueClicked: false, 
        exploreClicked: false,
        shownDialogs: [],
        dialogQueue: []
      });
      w.继续按钮被点击 = false;
      w.探索按钮被点击 = false;

      // Automatically change the background based on the current scene ID
      EventBus.emit('change-script-scene', sceneId, paths.img);
    }

    try {
      const scriptUrl = `${paths.script}Main-Script.js`;
      const resp = await fetch(scriptUrl);
      if (!resp.ok) {
        console.warn(`Script not found: ${scriptUrl}`);
        useGameStore.getState().setScriptError(true);
        return;
      }
      const text = await resp.text();
      if (!text.trim()) {
        useGameStore.getState().setScriptError(true);
        return;
      }
      // Execute in global scope
      const scriptEl = document.createElement('script');
      scriptEl.textContent = `(function() { ${text} })();`;
      document.body.appendChild(scriptEl);
      document.body.removeChild(scriptEl);
    } catch (e) {
      console.error('Error executing script', e);
      useGameStore.getState().setScriptError(true);
    }
  };
};
