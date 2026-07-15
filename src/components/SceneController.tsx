import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store';
import { EventBus } from '../EventBus';

export const SceneController: React.FC = () => {
  const sceneIndex = useGameStore(s => s.sceneIndex);
  const showDialog = useGameStore(s => s.showDialog);
  const setSceneIndex = useGameStore(s => s.setSceneIndex);
  const addScore = useGameStore(s => s.addScore);
  const setContinue = useGameStore(s => s.setContinue);
  const setNight = useGameStore(s => s.setNight);
  const setGameOver = useGameStore(s => s.setGameOver);

  const reduceStats = useGameStore(s => s.reduceStats);

  // Central logic for handling scene changes and dialogs
  useEffect(() => {
    if (sceneIndex < 3) {
      EventBus.emit('change-scene', sceneIndex);
    }
    
    if (sceneIndex === 2) {
      // 场景2：展示配置列表，HUD内处理UI和选择
    } else if (sceneIndex === 3) {
      // 场景3起全部由脚本引擎接管，不再运行原先硬编码的剧情代码
    }
  }, [sceneIndex, showDialog, setSceneIndex, addScore, setContinue, setNight, setGameOver, reduceStats]);

  return null;
};
