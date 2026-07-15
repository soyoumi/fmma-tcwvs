import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store';
import { SceneController } from './SceneController';

const formatTime = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, '0')}小时${m.toString().padStart(2, '0')}分${s.toString().padStart(2, '0')}秒`;
};

export const HUD: React.FC = () => {
  const isNight = useGameStore(s => s.isNight);
  const dialogQueue = useGameStore(s => s.dialogQueue);
  const dialogItem = dialogQueue[0] || null;
  const scriptError = useGameStore(s => s.scriptError);
  const showSubtitles = useGameStore(s => s.showSubtitles);
  const subtitles = useGameStore(s => s.subtitles);
  const currentSubtitleIndex = useGameStore(s => s.currentSubtitleIndex);
  const advanceSubtitle = useGameStore(s => s.advanceSubtitle);
  const endSubtitles = useGameStore(s => s.endSubtitles);
  const hasShownThirstTip = useGameStore(s => s.hasShownThirstTip);
  const hasShownHungerTip = useGameStore(s => s.hasShownHungerTip);
  const showDialog = useGameStore(s => s.showDialog);
  const markThirstTip = useGameStore(s => s.markThirstTip);
  const markHungerTip = useGameStore(s => s.markHungerTip);
  const tick = useGameStore(s => s.tick);
  
  const sceneIndex = useGameStore(s => s.sceneIndex);
  const setContinue = useGameStore(s => s.setContinue);
  const addScore = useGameStore(s => s.addScore);
  const setSceneIndex = useGameStore(s => s.setSceneIndex);
  
  const isGameOver = useGameStore(s => s.isGameOver);
  const setGameOver = useGameStore(s => s.setGameOver);
  const closeDialog = useGameStore(s => s.closeDialog);

  const timeRemaining = useGameStore(s => s.timeRemaining);
  const thirst = useGameStore(s => s.thirst);
  const hunger = useGameStore(s => s.hunger);
  const score = useGameStore(s => s.score);
  const showContinue = useGameStore(s => s.showContinue);
  
  const waterUses = useGameStore(s => s.waterUses);
  const barCount = useGameStore(s => s.barCount);
  const useWater = useGameStore(s => s.useWater);
  const useBar = useGameStore(s => s.useBar);

  const saveConfigs = useGameStore(s => s.saveConfigs);
  const fetchSaveConfigs = useGameStore(s => s.fetchSaveConfigs);
  const selectSaveConfig = useGameStore(s => s.selectSaveConfig);
  const gamePaths = useGameStore(s => s.gamePaths);

  const internalSceneId = useGameStore(s => s.internalSceneId);
  const showTopLeft = useGameStore(s => s.showTopLeft);
  const minimapId = useGameStore(s => s.minimapId);
  const showContinueBtn = useGameStore(s => s.showContinueBtn);
  const showExploreBtn = useGameStore(s => s.showExploreBtn);
  const inventoryVisible = useGameStore(s => s.inventoryVisible);
  const inventoryItems = useGameStore(s => s.inventoryItems);
  const removeInventoryItem = useGameStore(s => s.removeInventoryItem);
  const setScriptState = useGameStore(s => s.setScriptState);

  const showScore = useGameStore(s => s.showScore);
  const showTaskInfo = useGameStore(s => s.showTaskInfo);
  const showRewardInfo = useGameStore(s => s.showRewardInfo);
  const showBonusInfo = useGameStore(s => s.showBonusInfo);
  const showCountdown = useGameStore(s => s.showCountdown);
  const showHungerInfo = useGameStore(s => s.showHungerInfo);
  const showThirstInfo = useGameStore(s => s.showThirstInfo);
  const taskText = useGameStore(s => s.taskText);
  const rewardText = useGameStore(s => s.rewardText);
  const bonusNum = useGameStore(s => s.bonusNum);

  const getItemIcon = (name: string) => {
    if (name === '再见绘梨') return '📖';
    if (name === '充气枕头') return '🛋️';
    if (name === '微型充气床') return '🛏️';
    if (name.includes('水')) return '💧';
    if (name.includes('可乐')) return '🥤';
    if (name.includes('压缩饼干')) return '🍪';
    if (name.includes('士力架') || name.includes('能量棒')) return '🍫';
    if (name.includes('打火棒')) return '🪵';
    if (name.includes('鱼')) return '🐟';
    if (name.includes('面')) return '🍜';
    if (name.includes('鸭')) return '🍗';
    if (name.includes('食物')) return '🍱';
    if (name.includes('蚊帐')) return '🏕️';
    if (name.includes('蚊')) return '🧴';
    if (name.includes('床') || name.includes('枕') || name.includes('毯')) return '🛌';
    if (name.includes('纸')) return '🧻';
    if (name.includes('螺丝刀') || name.includes('钻') || name.includes('机')) return '🪛';
    if (name.includes('刀')) return '🔪';
    if (name.includes('锯')) return '🪚';
    if (name.includes('灶') || name.includes('火')) return '🔥';
    if (name.includes('炊') || name.includes('锅')) return '🍳';
    if (name.includes('绳')) return '🪢';
    if (name.includes('钩')) return '🪝';
    return '📦';
  };

  // Timer loop
  useEffect(() => {
    const interval = setInterval(() => {
      tick();
    }, 1000);
    return () => clearInterval(interval);
  }, [tick]);

  // Config fetch
  useEffect(() => {
    if (sceneIndex === 2 && saveConfigs.length === 0) {
      fetchSaveConfigs();
    }
  }, [sceneIndex, saveConfigs.length, fetchSaveConfigs]);

  // Night tips
  useEffect(() => {
    if (isNight) {
      if (!hasShownThirstTip && (thirst <= 66.6 || hunger <= 66.6)) {
        showDialog('您目前处于过度饥饿 饥渴状态，请及时补充', () => {
          markThirstTip();
          markHungerTip();
        });
      }
    }
  }, [isNight, hasShownThirstTip, hunger, thirst, showDialog, markThirstTip, markHungerTip]);

  // Explore action
  const handleExplore = () => {
    if (sceneIndex === 6) {
      setContinue(false);
      addScore(10); // -10 + 20 = 10 net
      showDialog('你成功从平行宇宙复刻了反转剧情的线索，线索内容：要提高意外警觉度，由于反转原剧情避免了掉洞里划伤，挑战积分+20点。', () => {
        setSceneIndex(7);
      });
    } else {
      addScore(-10);
      showDialog('您使用了探索平行宇宙反转复刻物品或线索等，但当前无反转相关，挑战分扣除10分');
    }
  };

  // Continue action
  const handleContinue = () => {
    if (sceneIndex === 4) {
      setContinue(false);
      setSceneIndex(5);
    } else if (sceneIndex === 5) {
      setContinue(false);
      setSceneIndex(6);
    } else if (sceneIndex === 6) {
      setContinue(false);
      addScore(-10);
      showDialog('tim不小心掉进缺木板的洞划破的皮，回去拿药处理了，挑战分扣除10点。', () => {
        setSceneIndex(7);
      });
    } else if (sceneIndex === 7) {
      setContinue(false);
      setSceneIndex(8);
    }
  };

  // Subtitles auto-advance effect
  useEffect(() => {
    let timer: any;
    if (showSubtitles && subtitles.length > 0) {
      if (currentSubtitleIndex < subtitles.length) {
        timer = setTimeout(() => {
          advanceSubtitle();
        }, 2500);
      } else {
        // finished, wait 1s before hiding
        timer = setTimeout(() => {
          endSubtitles();
        }, 1000);
      }
    }
    return () => clearTimeout(timer);
  }, [showSubtitles, currentSubtitleIndex, subtitles.length, advanceSubtitle, endSubtitles]);

  // Dialog click
  const handleDialogClick = () => {
    if (isGameOver) return;
    closeDialog();
  };

  if (isGameOver) {
    return (
      <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90">
        <div className="bg-white p-6 rounded-xl max-w-sm text-center">
          <p className="mb-4 text-black">{dialogItem?.text || '游戏结束'}</p>
          <button 
            onClick={handleDialogClick}
            className="px-6 py-2 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-500 hover:to-orange-600 text-white rounded-lg font-bold shadow-md transition-all active:scale-95 w-full"
          >
            {dialogItem?.buttonAction === -1 ? '关闭' : '点击继续'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-10 font-sans select-none overflow-hidden">
      <SceneController />

      {/* Scene 1 Disclaimer */}
      {sceneIndex === 1 && (
        <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-auto bg-gradient-to-br from-gray-900 via-black to-gray-900">
          <div className="w-[85%] max-w-2xl bg-gray-800 bg-opacity-90 border-2 border-orange-700 rounded-2xl p-6 md:p-8 shadow-[0_0_30px_rgba(234,88,12,0.3)] backdrop-blur-sm">
            <h2 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-yellow-300 text-center mb-6 tracking-wider">
              FMMA-TCWVS
            </h2>
            <div className="text-gray-200 text-sm md:text-base leading-relaxed tracking-wide space-y-4 mb-8">
              <p>粉丝制作的回忆档，回忆档内容为tim团队荒野生存综艺内容。</p>
              <p><strong>免责声明：</strong>仅为粉丝爱好者回忆、纪念，不影响利益、不做不良影响、不做商业用途。</p>
            </div>
            <div className="flex justify-center gap-6 md:gap-10">
              <button 
                onClick={() => {
                  showDialog('程序已结束，请刷新页面。', () => {
                    setGameOver(true);
                  });
                }} 
                className="px-8 py-3 rounded-xl font-bold text-gray-400 border-2 border-gray-600 hover:bg-gray-700 hover:text-white transition-all active:scale-95 shadow-md"
              >
                不同意
              </button>
              <button 
                onClick={() => setSceneIndex(2)} 
                className="px-8 py-3 rounded-xl font-bold text-white border-2 border-orange-500 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-500 hover:to-orange-600 transition-all active:scale-95 shadow-[0_0_15px_rgba(234,88,12,0.5)]"
              >
                我同意并进入
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scene 2 Config Selection */}
      {sceneIndex === 2 && (
        <div className="absolute inset-0 pointer-events-auto z-50 flex flex-col items-center justify-center bg-gray-900 bg-opacity-95">
          <h2 className="text-3xl font-bold text-orange-400 mb-8 tracking-widest drop-shadow-md">选择回忆档</h2>
          <div className="flex flex-col gap-4 w-3/4 max-w-sm">
            {saveConfigs.map((cfg, idx) => (
              <button 
                key={idx}
                onClick={() => {
                  selectSaveConfig(cfg);
                  setSceneIndex(3);
                  if ((window as any).executeScript) {
                    (window as any).executeScript(1);
                  }
                }}
                className="w-full bg-orange-900 border-2 border-orange-700 text-orange-100 py-4 px-6 rounded-xl text-lg font-bold shadow-lg hover:bg-orange-800 transition-all active:scale-95"
              >
                {cfg.name}
              </button>
            ))}
            {saveConfigs.length === 0 && (
              <div className="text-white text-center animate-pulse">正在读取配置...</div>
            )}
          </div>
          {/* GitHub 按钮 - 仅在存档列表显示 */}
          <a
            href="https://github.com/soyoumi/fmma-tcwvs"
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-6 right-6 flex items-center gap-2 bg-gray-800 hover:bg-gray-700 border border-gray-600 text-white px-4 py-2 rounded-lg shadow-lg transition-all active:scale-95"
            title="GitHub 仓库"
          >
            <svg viewBox="0 0 16 16" width="20" height="20" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0016 8c0-4.42-3.58-8-8-8z"/>
            </svg>
            <span className="text-sm font-semibold">GitHub</span>
          </a>
        </div>
      )}

      {/* Script Mode UI */}
      {sceneIndex === 3 && (
        <>
          {/* Top Left Stats */}
          {showTopLeft === 1 && (
            <div className="absolute top-4 left-4 flex flex-col gap-2 pointer-events-auto">
              {showCountdown && (
                <div className="bg-black bg-opacity-60 text-white px-3 py-1 rounded-md text-sm shadow-md font-mono">
                  {formatTime(timeRemaining)}
                </div>
              )}
              <div className="flex items-center gap-1.5" style={{ display: showThirstInfo ? 'flex' : 'none' }}>
                <div className="w-5 flex justify-center"><span className="text-sm drop-shadow-md">💧</span></div>
                <div className="w-32 bg-gray-800 rounded-full h-4 relative overflow-hidden">
                  <div className="bg-blue-500 h-full transition-all duration-300" style={{ width: `${thirst}%` }} />
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] text-white font-bold drop-shadow-md">{Math.floor(thirst)}/100</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5" style={{ display: showHungerInfo ? 'flex' : 'none' }}>
                <div className="w-5 flex justify-center"><span className="text-sm drop-shadow-md">🍔</span></div>
                <div className="w-32 bg-gray-800 rounded-full h-4 relative overflow-hidden">
                  <div className="bg-yellow-500 h-full transition-all duration-300" style={{ width: `${hunger}%` }} />
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] text-white font-bold drop-shadow-md">{Math.floor(hunger)}/100</span>
                </div>
              </div>
              
              {showScore === 1 && (
                <div className="bg-black bg-opacity-60 text-white px-3 py-1 rounded-md text-sm shadow-md font-bold text-yellow-300">
                  挑战分: {score}
                </div>
              )}
              
              {showTaskInfo === 1 && (
                <div className="bg-black bg-opacity-60 text-white px-3 py-1 rounded-md text-xs shadow-md font-bold text-orange-300 whitespace-pre-wrap break-all">
                  任务: {taskText}
                </div>
              )}
              
              {showRewardInfo === 1 && (
                <div className="bg-black bg-opacity-60 text-white px-3 py-1 rounded-md text-xs shadow-md font-bold text-green-300 whitespace-pre-wrap break-all">
                  奖励: {rewardText}
                </div>
              )}
              
              {showBonusInfo === 1 && (
                <div className="bg-black bg-opacity-60 text-white px-3 py-1 rounded-md text-xs shadow-md font-bold text-yellow-400">
                  累计奖金: {bonusNum} 元
                </div>
              )}
            </div>
          )}

          {/* Minimap */}
          {minimapId > 0 && gamePaths && (
            <div className="absolute top-4 right-4 pointer-events-auto w-24 h-24 border-2 border-orange-800 rounded-lg overflow-hidden shadow-lg bg-black">
              <img src={`${gamePaths.img}${minimapId === 1 ? 'bg_island_overview.png' : 'bg_' + minimapId + '.png'}`} className="w-full h-full object-cover" alt="minimap" />
            </div>
          )}

          {/* Action Buttons */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-4 pointer-events-auto">
            {showExploreBtn && (
              <button 
                onClick={() => {
                  setScriptState({ exploreClicked: true, dialogQueue: [] });
                  if ((window as any).executeScript) (window as any).executeScript(internalSceneId, true);
                }}
                className="w-16 h-16 rounded-full bg-orange-700 text-white border-2 border-orange-400 font-bold shadow-lg active:scale-95"
              >探索</button>
            )}
            {showContinueBtn && (
              <button 
                onClick={() => {
                  setScriptState({ continueClicked: true, dialogQueue: [] });
                  if ((window as any).executeScript) (window as any).executeScript(internalSceneId, true);
                }}
                className="w-16 h-16 rounded-full bg-orange-700 text-white border-2 border-orange-400 font-bold shadow-lg active:scale-95"
              >继续</button>
            )}
          </div>

          {/* Script Inventory */}
          {inventoryVisible && (
            <div className="absolute bottom-[140px] left-4 right-4 bg-gray-900/60 backdrop-blur-md border border-gray-600/50 rounded-xl p-2 pointer-events-auto flex gap-2 overflow-x-auto min-h-[60px] shadow-lg z-40 scrollbar-hide">
              {inventoryItems.map((item, idx) => (
                <div 
                  key={idx} 
                  className={`w-12 h-12 relative flex-shrink-0 rounded-lg flex flex-col items-center justify-center border border-gray-500/50 shadow-sm transition-transform ${item.active ? 'bg-gradient-to-br from-gray-700/80 to-gray-800/80 cursor-pointer hover:scale-105 active:scale-95' : 'bg-gray-800/40 opacity-50 grayscale cursor-not-allowed'}`}
                  onClick={() => {
                    if (!item.active) return;
                    
                    // Consume the item if it's a known consumable
                    const isConsumable = item.type === 1 || ['能量棒', '瓶装水', '压缩饼干', '士力架', '微型鱼(熟)', '可乐', '泡面', '烤鸭', '冰块', '冰块包', '绿豆汤', '瓜子', '蒸馏水', '肉'].includes(item.name);
                    if (isConsumable) {
                      removeInventoryItem(item.name, 1);
                    }

                    // 1. Script bound effects (if any)
                    const currentHunger = useGameStore.getState().hunger;
                    const currentThirst = useGameStore.getState().thirst;
                    
                    if (item.type === 1 && item.params) {
                      const [target, op, amt] = item.params;
                      const val = op === 1 ? amt : -amt;
                      if (target === 1) setScriptState({ thirst: Math.min(100, Math.max(0, currentThirst + val)) });
                      if (target === 2) setScriptState({ hunger: Math.min(100, Math.max(0, currentHunger + val)) });
                      if (target === 3) setScriptState({ score: score + val });
                    }

                    // 2. Hardcoded specific items (based on user request)
                    useGameStore.getState().markItemUsed(item.name);
                    
                    if (item.name === '能量棒') {
                      setScriptState({ hunger: Math.min(100, Math.max(0, currentHunger + 20)) });
                    } else if (item.name === '瓶装水') {
                      setScriptState({ thirst: Math.min(100, Math.max(0, currentThirst + 30)) });
                    } else if (item.name === '压缩饼干') {
                      setScriptState({ hunger: Math.min(100, Math.max(0, currentHunger + 10)) });
                    } else if (item.name === '士力架') {
                      setScriptState({ hunger: Math.min(100, Math.max(0, currentHunger + 15)) });
                    } else if (item.name === '微型鱼(熟)') {
                      setScriptState({ hunger: Math.min(100, Math.max(0, currentHunger + 2)) });
                    } else if (item.name === '可乐') {
                      setScriptState({ thirst: Math.min(100, Math.max(0, currentThirst + 30)) });
                    } else if (item.name === '泡面') {
                      setScriptState({ hunger: Math.min(100, Math.max(0, currentHunger + 30)) });
                    } else if (item.name === '烤鸭') {
                      setScriptState({ hunger: Math.min(100, Math.max(0, currentHunger + 80)) });
                    } else if (item.name === '冰块' || item.name === '冰块包') {
                      setScriptState({ thirst: Math.min(100, Math.max(0, currentThirst + 20)) });
                    } else if (item.name === '绿豆汤') {
                      setScriptState({ hunger: Math.min(100, Math.max(0, currentHunger + 30)) });
                    } else if (item.name === '瓜子') {
                      setScriptState({ hunger: Math.min(100, Math.max(0, currentHunger + 20)) });
                    } else if (item.name === '蒸馏水') {
                      setScriptState({ thirst: Math.min(100, Math.max(0, currentThirst + 30)) });
                    } else if (item.name === '肉') {
                      setScriptState({ hunger: Math.min(100, Math.max(0, currentHunger + 50)) });
                    }

                    // 3. Re-evaluate script to catch any conditional triggers
                    if ((window as any).executeScript) {
                      (window as any).executeScript(internalSceneId, true, true);
                    }
                  }}
                >
                  <div className="text-xl drop-shadow-md">{getItemIcon(item.name)}</div>
                  <div className="text-[8px] font-bold text-gray-200 text-center whitespace-nowrap overflow-hidden text-ellipsis w-full px-1 drop-shadow-sm mt-0.5">{item.name}</div>
                  <div className="absolute -top-1 -right-1 bg-red-500/90 rounded-full border border-black/50 text-[9px] text-white w-4 h-4 flex items-center justify-center font-bold shadow-sm">
                    {item.count}
                  </div>
                </div>
              ))}
              {inventoryItems.length === 0 && <div className="text-gray-400 text-xs w-full text-center mt-3 font-bold tracking-wider">背包空空如也</div>}
            </div>
          )}
        </>
      )}

      {/* HUD (Scene 4+) */}
      {sceneIndex >= 4 && (
        <>
          {/* Top Left Stats */}
          <div className="absolute top-4 left-4 flex flex-col gap-2 pointer-events-auto">
            {showCountdown && (
              <div className="bg-black bg-opacity-60 text-white px-3 py-1 rounded-md text-sm shadow-md font-mono">
                {formatTime(timeRemaining)}
              </div>
            )}
            
            <div className="flex items-center gap-1.5" style={{ display: showThirstInfo ? 'flex' : 'none' }}>
              <div className="w-5 flex justify-center"><span className="text-sm drop-shadow-md">💧</span></div>
              <div className="w-32 bg-gray-800 rounded-full h-4 border border-gray-600 relative overflow-hidden">
                <div 
                  className="bg-blue-500 h-full transition-all duration-300"
                  style={{ width: `${thirst}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-center text-[10px] text-white font-bold drop-shadow-md">
                  {Math.floor(thirst)}/100
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5" style={{ display: showHungerInfo ? 'flex' : 'none' }}>
              <div className="w-5 flex justify-center"><span className="text-sm drop-shadow-md">🍔</span></div>
              <div className="w-32 bg-gray-800 rounded-full h-4 border border-gray-600 relative overflow-hidden">
                <div 
                  className="bg-yellow-500 h-full transition-all duration-300"
                  style={{ width: `${hunger}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-center text-[10px] text-white font-bold drop-shadow-md">
                  {Math.floor(hunger)}/100
                </span>
              </div>
            </div>

            <div className="bg-black bg-opacity-60 text-white px-3 py-1 rounded-md text-sm shadow-md font-bold text-yellow-300">
              挑战分: {score}
            </div>
          </div>

          {/* Top Right Island */}
          <div className="absolute top-4 right-4 pointer-events-auto">
            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white shadow-lg">
              <img src="/tasks/bg_island_overview.png" className="w-full h-full object-cover scale-150 object-center" alt="Island" />
            </div>
          </div>

          {/* Right Action Buttons */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-4 pointer-events-auto">
            <button 
              onClick={handleExplore}
              className="w-14 h-14 rounded-full bg-orange-600 text-white font-bold shadow-lg border-2 border-orange-300 active:scale-95 transition-transform flex items-center justify-center"
            >
              探索
            </button>
            {showContinue && (
              <button 
                onClick={handleContinue}
                className="w-14 h-14 rounded-full bg-blue-600 text-white font-bold shadow-lg border-2 border-blue-300 active:scale-95 transition-transform flex items-center justify-center"
              >
                继续
              </button>
            )}
          </div>

          {/* Bottom Inventory */}
          <div className="absolute bottom-[140px] left-0 w-full px-4 pointer-events-auto">
            <div className="bg-gray-900/60 backdrop-blur-md rounded-xl p-2 w-full border border-gray-600/50 shadow-lg">
              <p className="text-white text-[10px] font-bold mb-1 pl-1 text-shadow tracking-wider opacity-80">物品栏</p>
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                {/* Active Items */}
                {Array.from({ length: 2 }).map((_, i) => {
                  // If we have 2 bottles and each has 3 uses, total 6 uses.
                  // Bottle 0 exists if uses > 3, or if uses > 0 and i==0.
                  const bottleUses = i === 0 ? Math.min(3, waterUses) : Math.max(0, waterUses - 3);
                  if (bottleUses <= 0) return null;
                  return (
                    <div key={`water-${i}`} onClick={() => useWater()} className="shrink-0 w-12 h-12 bg-blue-900/60 backdrop-blur-sm rounded-lg border border-blue-400/50 flex flex-col items-center justify-center relative cursor-pointer active:scale-95 transition-transform hover:scale-105">
                      <span className="text-lg drop-shadow-md">💧</span>
                      <span className="text-[8px] text-blue-100 font-bold leading-tight mt-0.5">瓶装水</span>
                      <span className="absolute -top-1 -right-1 bg-black/80 text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full border border-gray-500/50 shadow-sm">{bottleUses}</span>
                    </div>
                  );
                })}
                
                {Array.from({ length: barCount }).map((_, i) => (
                  <div key={`bar-${i}`} onClick={() => useBar()} className="shrink-0 w-12 h-12 bg-yellow-900/60 backdrop-blur-sm rounded-lg border border-yellow-400/50 flex flex-col items-center justify-center cursor-pointer active:scale-95 transition-transform hover:scale-105">
                    <span className="text-lg drop-shadow-md">🍫</span>
                    <span className="text-[8px] text-yellow-100 font-bold leading-tight mt-0.5">能量棒</span>
                  </div>
                ))}

                {/* Inactive Items */}
                {['微型充气床', '蚊帐', '充气枕头', '角磨机', '灶台', '炊具', '睡眠用品', '小刀'].map((item, i) => (
                  <div key={`inactive-${i}`} className="shrink-0 w-12 h-12 bg-gray-800/40 rounded-lg border border-gray-600/30 flex flex-col items-center justify-center opacity-40">
                    <span className="text-lg grayscale drop-shadow-md">📦</span>
                    <span className="text-[8px] text-gray-300 font-bold leading-tight text-center px-0.5 mt-0.5 w-full truncate">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Auto Subtitles Overlay */}
      {showSubtitles && subtitles.length > 0 && (
        <div className="absolute bottom-40 left-0 w-full flex justify-center pointer-events-none z-40 transition-all duration-500 opacity-100">
          <div className="bg-black/70 backdrop-blur-sm border-t-2 border-b-2 border-orange-500/80 px-8 py-3 rounded-lg shadow-[0_0_15px_rgba(234,88,12,0.3)] max-w-[90%]">
            <p className="text-white text-lg md:text-xl font-medium tracking-wider text-center drop-shadow-md">
              {subtitles[Math.min(currentSubtitleIndex, subtitles.length - 1)]}
            </p>
          </div>
        </div>
      )}

      {/* Script Error Dialog */}
      {scriptError && (
        <div className="absolute inset-0 z-[60] flex items-center justify-center pointer-events-auto bg-gradient-to-br from-gray-900 via-black to-gray-900">
          <div className="w-[85%] max-w-2xl bg-gray-800 bg-opacity-90 border-2 border-orange-700 rounded-2xl p-6 md:p-8 shadow-[0_0_30px_rgba(234,88,12,0.3)] backdrop-blur-sm flex flex-col items-center">
            <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-yellow-300 text-center mb-6 tracking-wider">
              剧本加载失败
            </h2>
            <p className="text-gray-200 text-base mb-8 text-center">当前游戏剧本的脚本文件不存在或内容为空，请检查后重试。</p>
            <button 
              onClick={() => {
                useGameStore.getState().setScriptError(false);
                setSceneIndex(2); // Return to save config list
              }}
              className="px-8 py-3 rounded-xl font-bold text-white border-2 border-orange-500 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-500 hover:to-orange-600 transition-all active:scale-95 shadow-[0_0_15px_rgba(234,88,12,0.5)]"
            >
              返回存档列表
            </button>
          </div>
        </div>
      )}

      {/* Dialog Overlay */}
      {dialogItem && (
        <div 
          onClick={handleDialogClick}
          className="absolute bottom-0 w-full bg-black bg-opacity-80 border-t-2 border-orange-800 p-4 min-h-[120px] pointer-events-auto cursor-pointer flex flex-col justify-start z-50 transition-all"
        >
          <p className="text-white text-base font-medium leading-relaxed drop-shadow-md pb-4">
            {dialogItem.text}
          </p>
          <div className="absolute bottom-2 right-4 animate-pulse">
            <span className="text-orange-400 text-xs font-bold">
              {(dialogItem.buttonAction === undefined || dialogItem.buttonAction === 0) ? '关闭 ▼' : '点击继续 ▼'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
