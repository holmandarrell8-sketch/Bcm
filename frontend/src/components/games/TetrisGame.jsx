import { useEffect, useRef } from 'react';

const TetrisGame = ({ onScoreUpdate, gameInstanceRef }) => {
  const canvasRef = useRef(null);
  const gameStateRef = useRef(null);
  const animationRef = useRef(null);
  const lastUpdateRef = useRef(0);

  const COLS = 10;
  const ROWS = 20;
  const CELL_SIZE = 25;
  const CANVAS_WIDTH = COLS * CELL_SIZE;
  const CANVAS_HEIGHT = ROWS * CELL_SIZE;
  const DROP_SPEED = 500; // ms

  const SHAPES = [
    [[1,1,1,1]], // I
    [[1,1],[1,1]], // O
    [[0,1,0],[1,1,1]], // T
    [[1,1,0],[0,1,1]], // S
    [[0,1,1],[1,1,0]], // Z
    [[1,0,0],[1,1,1]], // L
    [[0,0,1],[1,1,1]]  // J
  ];

  const COLORS = [
    '#06b6d4', '#f59e0b', '#a78bfa', '#10b981', '#ef4444', '#3b82f6', '#ec4899'
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const initGame = () => {
      return {
        board: Array(ROWS).fill(null).map(() => Array(COLS).fill(0)),
        currentPiece: null,
        currentPos: { x: 0, y: 0 },
        currentColor: 0,
        score: 0,
        gameOver: false,
        paused: false
      };
    };

    gameStateRef.current = initGame();
    spawnPiece();

    gameInstanceRef.current = {
      pause: () => { gameStateRef.current.paused = true; },
      resume: () => { gameStateRef.current.paused = false; },
      restart: () => restartGame(),
      getState: () => ({ ...gameStateRef.current }),
      loadState: (state) => {
        gameStateRef.current = { ...state };
        onScoreUpdate(state.score);
      },
      destroy: () => {
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
      }
    };

    function restartGame() {
      gameStateRef.current = initGame();
      spawnPiece();
      onScoreUpdate(0);
    }

    function spawnPiece() {
      const state = gameStateRef.current;
      const shapeIndex = Math.floor(Math.random() * SHAPES.length);
      state.currentPiece = SHAPES[shapeIndex];
      state.currentColor = shapeIndex;
      state.currentPos = {
        x: Math.floor((COLS - state.currentPiece[0].length) / 2),
        y: 0
      };

      if (checkCollision(state.currentPiece, state.currentPos)) {
        state.gameOver = true;
      }
    }

    function checkCollision(piece, pos) {
      const state = gameStateRef.current;
      for (let y = 0; y < piece.length; y++) {
        for (let x = 0; x < piece[y].length; x++) {
          if (piece[y][x]) {
            const newX = pos.x + x;
            const newY = pos.y + y;
            if (
              newX < 0 || newX >= COLS ||
              newY >= ROWS ||
              (newY >= 0 && state.board[newY][newX])
            ) {
              return true;
            }
          }
        }
      }
      return false;
    }

    function rotatePiece(piece) {
      const rotated = [];
      for (let i = 0; i < piece[0].length; i++) {
        rotated.push([]);
        for (let j = piece.length - 1; j >= 0; j--) {
          rotated[i].push(piece[j][i]);
        }
      }
      return rotated;
    }

    function mergePiece() {
      const state = gameStateRef.current;
      for (let y = 0; y < state.currentPiece.length; y++) {
        for (let x = 0; x < state.currentPiece[y].length; x++) {
          if (state.currentPiece[y][x]) {
            const boardY = state.currentPos.y + y;
            const boardX = state.currentPos.x + x;
            if (boardY >= 0) {
              state.board[boardY][boardX] = state.currentColor + 1;
            }
          }
        }
      }
    }

    function clearLines() {
      const state = gameStateRef.current;
      let linesCleared = 0;

      for (let y = ROWS - 1; y >= 0; y--) {
        if (state.board[y].every(cell => cell !== 0)) {
          state.board.splice(y, 1);
          state.board.unshift(Array(COLS).fill(0));
          linesCleared++;
          y++; // Check the same row again
        }
      }

      if (linesCleared > 0) {
        state.score += linesCleared * 100;
        onScoreUpdate(state.score);
      }
    }

    function moveDown() {
      const state = gameStateRef.current;
      const newPos = { ...state.currentPos, y: state.currentPos.y + 1 };
      
      if (!checkCollision(state.currentPiece, newPos)) {
        state.currentPos = newPos;
      } else {
        mergePiece();
        clearLines();
        spawnPiece();
      }
    }

    const handleKeyPress = (e) => {
      const state = gameStateRef.current;
      if (state.gameOver || state.paused) {
        if (e.key === 'r' || e.key === 'R') restartGame();
        if (e.key === 'p' || e.key === 'P') state.paused = !state.paused;
        return;
      }

      let newPos = { ...state.currentPos };

      switch (e.key) {
        case 'ArrowLeft':
          newPos.x--;
          if (!checkCollision(state.currentPiece, newPos)) {
            state.currentPos = newPos;
          }
          break;
        case 'ArrowRight':
          newPos.x++;
          if (!checkCollision(state.currentPiece, newPos)) {
            state.currentPos = newPos;
          }
          break;
        case 'ArrowDown':
          moveDown();
          break;
        case 'ArrowUp':
        case ' ':
          const rotated = rotatePiece(state.currentPiece);
          if (!checkCollision(rotated, state.currentPos)) {
            state.currentPiece = rotated;
          }
          break;
        case 'p':
        case 'P':
          state.paused = !state.paused;
          break;
        case 'r':
        case 'R':
          restartGame();
          break;
      }
    };

    function draw() {
      const state = gameStateRef.current;

      // Clear canvas
      ctx.fillStyle = '#0f1423';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Draw grid
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= COLS; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, CANVAS_HEIGHT);
        ctx.stroke();
      }
      for (let i = 0; i <= ROWS; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(CANVAS_WIDTH, i * CELL_SIZE);
        ctx.stroke();
      }

      // Draw board
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          if (state.board[y][x]) {
            ctx.fillStyle = COLORS[state.board[y][x] - 1];
            ctx.fillRect(
              x * CELL_SIZE + 1,
              y * CELL_SIZE + 1,
              CELL_SIZE - 2,
              CELL_SIZE - 2
            );
          }
        }
      }

      // Draw current piece
      if (state.currentPiece) {
        ctx.fillStyle = COLORS[state.currentColor];
        ctx.shadowBlur = 10;
        ctx.shadowColor = COLORS[state.currentColor];
        
        for (let y = 0; y < state.currentPiece.length; y++) {
          for (let x = 0; x < state.currentPiece[y].length; x++) {
            if (state.currentPiece[y][x]) {
              ctx.fillRect(
                (state.currentPos.x + x) * CELL_SIZE + 1,
                (state.currentPos.y + y) * CELL_SIZE + 1,
                CELL_SIZE - 2,
                CELL_SIZE - 2
              );
            }
          }
        }
        ctx.shadowBlur = 0;
      }

      // Draw game over
      if (state.gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        ctx.font = 'bold 30px Space Grotesk';
        ctx.fillStyle = '#ef4444';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
        
        ctx.font = '16px Inter';
        ctx.fillStyle = '#fff';
        ctx.fillText('Press R to Restart', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
      }

      // Draw paused
      if (state.paused && !state.gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        ctx.font = 'bold 30px Space Grotesk';
        ctx.fillStyle = '#06b6d4';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
      }
    }

    const gameLoop = (timestamp) => {
      const state = gameStateRef.current;
      
      if (!state.gameOver && !state.paused && timestamp - lastUpdateRef.current >= DROP_SPEED) {
        moveDown();
        lastUpdateRef.current = timestamp;
      }
      
      draw();
      animationRef.current = requestAnimationFrame(gameLoop);
    };

    window.addEventListener('keydown', handleKeyPress);
    animationRef.current = requestAnimationFrame(gameLoop);

    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [onScoreUpdate]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      className="mx-auto"
      data-testid="tetris-game-canvas"
    />
  );
};

export default TetrisGame;
