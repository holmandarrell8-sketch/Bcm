import { useEffect, useRef } from 'react';

const SnakeGame = ({ onScoreUpdate, gameInstanceRef }) => {
  const canvasRef = useRef(null);
  const gameStateRef = useRef({
    snake: [{ x: 10, y: 10 }],
    food: { x: 15, y: 15 },
    direction: { x: 1, y: 0 },
    nextDirection: { x: 1, y: 0 },
    score: 0,
    gameOver: false,
    paused: false
  });
  const animationRef = useRef(null);
  const lastUpdateRef = useRef(0);

  const GRID_SIZE = 20;
  const CELL_SIZE = 25;
  const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;
  const GAME_SPEED = 100; // ms per update

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    // Initialize game instance methods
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

    const restartGame = () => {
      gameStateRef.current = {
        snake: [{ x: 10, y: 10 }],
        food: generateFood([{ x: 10, y: 10 }]),
        direction: { x: 1, y: 0 },
        nextDirection: { x: 1, y: 0 },
        score: 0,
        gameOver: false,
        paused: false
      };
      onScoreUpdate(0);
    };

    const generateFood = (snake) => {
      let food;
      do {
        food = {
          x: Math.floor(Math.random() * GRID_SIZE),
          y: Math.floor(Math.random() * GRID_SIZE)
        };
      } while (snake.some(segment => segment.x === food.x && segment.y === food.y));
      return food;
    };

    const handleKeyPress = (e) => {
      const state = gameStateRef.current;
      if (state.gameOver) return;

      switch (e.key) {
        case 'ArrowUp':
          if (state.direction.y === 0) state.nextDirection = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
          if (state.direction.y === 0) state.nextDirection = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
          if (state.direction.x === 0) state.nextDirection = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
          if (state.direction.x === 0) state.nextDirection = { x: 1, y: 0 };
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

    const update = () => {
      const state = gameStateRef.current;
      if (state.gameOver || state.paused) return;

      state.direction = state.nextDirection;

      // Move snake
      const head = { ...state.snake[0] };
      head.x += state.direction.x;
      head.y += state.direction.y;

      // Check wall collision
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        state.gameOver = true;
        return;
      }

      // Check self collision
      if (state.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        state.gameOver = true;
        return;
      }

      state.snake.unshift(head);

      // Check food collision
      if (head.x === state.food.x && head.y === state.food.y) {
        state.score += 10;
        state.food = generateFood(state.snake);
        onScoreUpdate(state.score);
      } else {
        state.snake.pop();
      }
    };

    const draw = () => {
      const state = gameStateRef.current;

      // Clear canvas
      ctx.fillStyle = '#0f1423';
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      // Draw grid
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
        ctx.stroke();
      }

      // Draw snake
      state.snake.forEach((segment, index) => {
        const gradient = ctx.createLinearGradient(
          segment.x * CELL_SIZE,
          segment.y * CELL_SIZE,
          (segment.x + 1) * CELL_SIZE,
          (segment.y + 1) * CELL_SIZE
        );
        gradient.addColorStop(0, index === 0 ? '#8b5cf6' : '#6d28d9');
        gradient.addColorStop(1, index === 0 ? '#a78bfa' : '#8b5cf6');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(
          segment.x * CELL_SIZE + 2,
          segment.y * CELL_SIZE + 2,
          CELL_SIZE - 4,
          CELL_SIZE - 4
        );

        // Add glow effect to head
        if (index === 0) {
          ctx.shadowBlur = 20;
          ctx.shadowColor = '#8b5cf6';
        } else {
          ctx.shadowBlur = 0;
        }
      });

      ctx.shadowBlur = 0;

      // Draw food
      const foodGradient = ctx.createRadialGradient(
        state.food.x * CELL_SIZE + CELL_SIZE / 2,
        state.food.y * CELL_SIZE + CELL_SIZE / 2,
        0,
        state.food.x * CELL_SIZE + CELL_SIZE / 2,
        state.food.y * CELL_SIZE + CELL_SIZE / 2,
        CELL_SIZE / 2
      );
      foodGradient.addColorStop(0, '#f59e0b');
      foodGradient.addColorStop(1, '#dc2626');
      
      ctx.fillStyle = foodGradient;
      ctx.beginPath();
      ctx.arc(
        state.food.x * CELL_SIZE + CELL_SIZE / 2,
        state.food.y * CELL_SIZE + CELL_SIZE / 2,
        CELL_SIZE / 2 - 2,
        0,
        Math.PI * 2
      );
      ctx.fill();

      ctx.shadowBlur = 15;
      ctx.shadowColor = '#f59e0b';
      ctx.fill();
      ctx.shadowBlur = 0;

      // Draw game over
      if (state.gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
        
        ctx.font = 'bold 40px Space Grotesk';
        ctx.fillStyle = '#ef4444';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', CANVAS_SIZE / 2, CANVAS_SIZE / 2 - 20);
        
        ctx.font = '20px Inter';
        ctx.fillStyle = '#fff';
        ctx.fillText('Press R to Restart', CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 20);
      }

      // Draw paused
      if (state.paused && !state.gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
        
        ctx.font = 'bold 40px Space Grotesk';
        ctx.fillStyle = '#06b6d4';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', CANVAS_SIZE / 2, CANVAS_SIZE / 2);
      }
    };

    const gameLoop = (timestamp) => {
      if (timestamp - lastUpdateRef.current >= GAME_SPEED) {
        update();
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
      width={CANVAS_SIZE}
      height={CANVAS_SIZE}
      className="mx-auto"
      data-testid="snake-game-canvas"
    />
  );
};

export default SnakeGame;
