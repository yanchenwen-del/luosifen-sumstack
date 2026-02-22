/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  RotateCcw, 
  Play, 
  Timer, 
  Zap, 
  ChevronLeft,
  Info,
  X
} from 'lucide-react';
import { 
  GameMode, 
  Block, 
  GRID_COLS, 
  GRID_ROWS, 
  INITIAL_ROWS, 
  MAX_VALUE, 
  MIN_TARGET, 
  MAX_TARGET, 
  TIME_LIMIT 
} from './types';

// Helper to generate a unique ID
const genId = () => Math.random().toString(36).substring(2, 9);

// Helper to generate a random block
const createBlock = (row: number, col: number): Block => ({
  id: genId(),
  value: Math.floor(Math.random() * MAX_VALUE) + 1,
  row,
  col,
  isSelected: false,
});

const NUMBER_COLORS: Record<number, string> = {
  1: 'bg-slate-800 text-slate-100',
  2: 'bg-blue-600 text-white',
  3: 'bg-indigo-600 text-white',
  4: 'bg-violet-600 text-white',
  5: 'bg-purple-600 text-white',
  6: 'bg-fuchsia-600 text-white',
  7: 'bg-pink-600 text-white',
  8: 'bg-rose-600 text-white',
  9: 'bg-orange-600 text-white',
};

export default function App() {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameOver'>('menu');
  const [mode, setMode] = useState<GameMode>('classic');
  const [grid, setGrid] = useState<Block[]>([]);
  const [target, setTarget] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [highScore, setHighScore] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize game
  const initGame = (selectedMode: GameMode) => {
    const initialGrid: Block[] = [];
    // Start from bottom rows
    for (let r = 0; r < INITIAL_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        initialGrid.push(createBlock(GRID_ROWS - 1 - r, c));
      }
    }
    setGrid(initialGrid);
    setTarget(Math.floor(Math.random() * (MAX_TARGET - MIN_TARGET + 1)) + MIN_TARGET);
    setScore(0);
    setMode(selectedMode);
    setTimeLeft(TIME_LIMIT);
    setSelectedIds([]);
    setGameState('playing');
  };

  // Add a new row at the bottom
  const addRow = useCallback(() => {
    setGrid(prev => {
      // Check if any block is at the top row (row 0)
      const isFull = prev.some(b => b.row === 0);
      if (isFull) {
        setGameState('gameOver');
        return prev;
      }

      // Move all existing blocks up
      const movedGrid = prev.map(b => ({ ...b, row: b.row - 1 }));
      
      // Add new row at the bottom
      const newRow: Block[] = [];
      for (let c = 0; c < GRID_COLS; c++) {
        newRow.push(createBlock(GRID_ROWS - 1, c));
      }
      
      return [...movedGrid, ...newRow];
    });
    
    if (mode === 'time') {
      setTimeLeft(TIME_LIMIT);
    }
  }, [mode]);

  // Handle block selection
  const toggleBlock = (id: string) => {
    if (gameState !== 'playing') return;

    setSelectedIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(i => i !== id);
      }
      return [...prev, id];
    });
  };

  // Check sum whenever selection changes
  useEffect(() => {
    if (selectedIds.length === 0) return;

    const currentSum = grid
      .filter(b => selectedIds.includes(b.id))
      .reduce((sum, b) => sum + b.value, 0);

    if (currentSum === target) {
      // Success! Clear blocks
      const clearedCount = selectedIds.length;
      setGrid(prev => prev.filter(b => !selectedIds.includes(b.id)));
      setSelectedIds([]);
      setScore(s => s + (clearedCount * 10));
      setTarget(Math.floor(Math.random() * (MAX_TARGET - MIN_TARGET + 1)) + MIN_TARGET);
      
      // In classic mode, add a row after each success
      if (mode === 'classic') {
        addRow();
      } else {
        // In time mode, reset timer on success
        setTimeLeft(TIME_LIMIT);
      }
    } else if (currentSum > target) {
      // Over target, clear selection
      setSelectedIds([]);
    }
  }, [selectedIds, target, grid, mode, addRow]);

  // Timer logic for Time Mode
  useEffect(() => {
    if (gameState === 'playing' && mode === 'time') {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            addRow();
            return TIME_LIMIT;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState, mode, addRow]);

  // Update high score
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
    }
  }, [score, highScore]);

  const currentSum = grid
    .filter(b => selectedIds.includes(b.id))
    .reduce((sum, b) => sum + b.value, 0);

  return (
    <div className="game-container max-w-md mx-auto bg-zinc-950 shadow-2xl relative overflow-hidden">
      {/* Ocean Background Image */}
      <div className="absolute inset-0 z-0 opacity-40">
        <img 
          src="https://picsum.photos/seed/ocean-waves/1080/1920" 
          alt="Ocean Landscape" 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Header */}
      <header className="p-4 border-b border-zinc-800/50 flex flex-col gap-2 relative z-10 backdrop-blur-md bg-zinc-950/60">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-orange-500/20 rounded-lg">
              <Zap className="w-5 h-5 text-orange-400" />
            </div>
            <h1 className="font-display text-xl font-bold tracking-tight">螺蛳粉数字堆叠</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">得分</p>
              <p className="font-mono text-lg leading-none">{score}</p>
            </div>
            {gameState === 'playing' && (
              <button 
                onClick={() => setGameState('menu')}
                className="p-2 hover:bg-zinc-800 rounded-full transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {gameState === 'playing' && (
          <div className="flex justify-between items-end mt-2">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">目标数字</span>
              <div className="flex items-center gap-3">
                <span className="text-4xl font-display font-bold text-orange-400">{target}</span>
                <div className="h-8 w-[1px] bg-zinc-800" />
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">当前总和</span>
                  <span className={`text-xl font-mono ${currentSum > 0 ? 'text-zinc-100' : 'text-zinc-700'}`}>
                    {currentSum}
                  </span>
                </div>
              </div>
            </div>

            {mode === 'time' && (
              <div className="flex flex-col items-end">
                <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1">剩余时间</span>
                <div className="flex items-center gap-2">
                  <Timer className={`w-4 h-4 ${timeLeft < 4 ? 'text-red-400 animate-pulse' : 'text-zinc-400'}`} />
                  <span className={`text-2xl font-mono font-bold ${timeLeft < 4 ? 'text-red-400' : 'text-zinc-100'}`}>
                    {timeLeft}秒
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Game Area */}
      <main className="grid-container bg-zinc-900/50">
        <AnimatePresence>
          {gameState === 'menu' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center p-8 bg-zinc-950/80 backdrop-blur-md"
            >
              <div className="mb-8 text-center">
                <div className="w-20 h-20 bg-orange-500/20 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-orange-500/30">
                  <Zap className="w-10 h-10 text-orange-400" />
                </div>
                <h2 className="text-3xl font-display font-bold mb-2">螺蛳粉数字堆叠</h2>
                <p className="text-zinc-400 text-sm max-w-[240px]">选择数字使它们的总和等于目标值。不要让方块堆积到顶部！</p>
              </div>

              <div className="w-full space-y-3">
                <button 
                  onClick={() => initGame('classic')}
                  className="w-full py-4 bg-orange-500 hover:bg-orange-400 text-zinc-950 font-bold rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-orange-500/20"
                >
                  <Play className="w-5 h-5 fill-current" />
                  经典模式
                </button>
                <button 
                  onClick={() => initGame('time')}
                  className="w-full py-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-bold rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 border border-zinc-700"
                >
                  <Timer className="w-5 h-5" />
                  计时挑战
                </button>
              </div>

              <div className="mt-8 p-4 bg-zinc-900 rounded-2xl border border-zinc-800 w-full">
                <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-3 flex items-center gap-2">
                  <Info className="w-3 h-3" />
                  游戏玩法
                </h3>
                <ul className="text-xs text-zinc-400 space-y-2">
                  <li className="flex gap-2">
                    <span className="text-orange-400 font-bold">01</span>
                    点击数字，凑齐屏幕上方显示的目标总和。
                  </li>
                  <li className="flex gap-2">
                    <span className="text-orange-400 font-bold">02</span>
                    数字不需要相邻，可以跨行跨列选择。
                  </li>
                  <li className="flex gap-2">
                    <span className="text-orange-400 font-bold">03</span>
                    成功消除后，经典模式会新增一行，计时模式会重置时间。
                  </li>
                </ul>
              </div>

              {highScore > 0 && (
                <div className="mt-8 flex items-center gap-2 text-zinc-500">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold uppercase tracking-widest">最高分: {highScore}</span>
                </div>
              )}
            </motion.div>
          )}

          {gameState === 'gameOver' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 z-30 flex flex-col items-center justify-center p-8 bg-red-950/90 backdrop-blur-md"
            >
              <X className="w-16 h-16 text-red-500 mb-4" />
              <h2 className="text-4xl font-display font-bold mb-2">游戏结束</h2>
              <p className="text-red-200/60 mb-8 font-mono">最终得分: {score}</p>
              
              <button 
                onClick={() => setGameState('menu')}
                className="w-full py-4 bg-white text-zinc-950 font-bold rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <RotateCcw className="w-5 h-5" />
                重新开始
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* The Grid */}
        <div 
          className="absolute inset-0 p-2 grid gap-1"
          style={{ 
            gridTemplateColumns: `repeat(${GRID_COLS}, 1fr)`,
            gridTemplateRows: `repeat(${GRID_ROWS}, 1fr)`
          }}
        >
          {/* Background Grid Lines */}
          {Array.from({ length: GRID_ROWS * GRID_COLS }).map((_, i) => (
            <div key={`bg-${i}`} className="border border-zinc-800/30 rounded-lg" />
          ))}

          {/* Active Blocks */}
          <AnimatePresence>
            {grid.map((block) => (
              <motion.button
                key={block.id}
                layoutId={block.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ 
                  scale: 1, 
                  opacity: 1,
                  gridRowStart: block.row + 1,
                  gridColumnStart: block.col + 1
                }}
                exit={{ scale: 0, opacity: 0 }}
                onClick={() => toggleBlock(block.id)}
                className={`
                  relative flex items-center justify-center rounded-xl font-display text-xl font-bold transition-all
                  ${selectedIds.includes(block.id) 
                    ? 'bg-white text-zinc-950 shadow-[0_0_20px_rgba(255,255,255,0.6)] scale-95 z-10 ring-4 ring-orange-500/50' 
                    : `${NUMBER_COLORS[block.value] || 'bg-zinc-800 text-zinc-100'} hover:brightness-110`}
                  ${block.row < 2 ? 'border-t-2 border-red-500/50' : ''}
                `}
              >
                {block.value}
                {selectedIds.includes(block.id) && (
                  <motion.div 
                    layoutId={`ring-${block.id}`}
                    className="absolute inset-0 border-2 border-white/30 rounded-xl"
                  />
                )}
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer / Info */}
      <footer className="p-4 border-t border-zinc-800 flex justify-between items-center bg-zinc-950">
        <div className="flex gap-4">
          <div className="flex flex-col">
            <span className="text-[8px] uppercase tracking-widest text-zinc-500 font-bold">当前模式</span>
            <span className="text-xs font-bold text-zinc-300 capitalize">
              {mode === 'classic' ? '经典模式' : '计时挑战'}
            </span>
          </div>
        </div>
        <button className="p-2 text-zinc-500 hover:text-zinc-300 transition-colors">
          <Info className="w-5 h-5" />
        </button>
      </footer>

      {/* Progress Bar for Time Mode */}
      {gameState === 'playing' && mode === 'time' && (
        <div className="absolute bottom-0 left-0 h-1 bg-zinc-800 w-full overflow-hidden">
          <motion.div 
            initial={{ width: '100%' }}
            animate={{ width: `${(timeLeft / TIME_LIMIT) * 100}%` }}
            transition={{ duration: 1, ease: "linear" }}
            className={`h-full ${timeLeft < 4 ? 'bg-red-500' : 'bg-orange-500'}`}
          />
        </div>
      )}
    </div>
  );
}
