import { useEffect, useRef } from 'react';

const BreakoutGame = ({ onScoreUpdate, gameInstanceRef }) => {
  const canvasRef = useRef(null);
  const gameStateRef = useRef(null);
  const animationRef = useRef(null);
  const keysRef = useRef({});

  const CANVAS_WIDTH = 600;
  const CANVAS_HEIGHT = 500;
  const PADDLE_WIDTH = 100;
  const PADDLE_HEIGHT = 15;
  const BALL_SIZE = 10;
  const BRICK_ROWS = 5;
  const BRICK_COLS = 10;
  const BRICK_WIDTH = 55;
  const BRICK_HEIGHT = 20;
  const BRICK_PADDING = 5;
  const BRICK_OFFSET_TOP = 60;
  const BRICK_OFFSET_LEFT = 10;
  const PADDLE_SPEED = 8;

  const BRICK_COLORS = ['#ef4444', '#f97316', '#f59e0b', '#10b981', '#06b6d4'];

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const initBricks = () => {
      const bricks = [];
      for (let row = 0; row < BRICK_ROWS; row++) {
        bricks[row] = [];
        for (let col = 0; col < BRICK_COLS; col++) {
          bricks[row][col] = { x: 0, y: 0, status: 1 };
        }
      }
      return bricks;
    };

    const initGame = () => {
      return {
        paddle: {
          x: CANVAS_WIDTH / 2 - PADDLE_WIDTH / 2,
          y: CANVAS_HEIGHT - 40
        },
        ball: {
          x: CANVAS_WIDTH / 2,
          y: CANVAS_HEIGHT - 60,
          dx: 4,
          dy: -4
        },
        bricks: initBricks(),
        score: 0,
        lives: 3,
        gameOver: false,
        won: false,
        paused: false
      };
    };

    gameStateRef.current = initGame();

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
      onScoreUpdate(0);
    }

    const handleKeyDown = (e) => {
      keysRef.current[e.key] = true;
      
      const state = gameStateRef.current;
      if (e.key === 'p' || e.key === 'P') {
        state.paused = !state.paused;
      }
      if (e.key === 'r' || e.key === 'R') {
        restartGame();
      }
    };

    const handleKeyUp = (e) => {
      keysRef.current[e.key] = false;
    };

    function collisionDetection() {
      const state = gameStateRef.current;
      
      for (let row = 0; row < BRICK_ROWS; row++) {
        for (let col = 0; col < BRICK_COLS; col++) {
          const brick = state.bricks[row][col];
          if (brick.status === 1) {
            if (
              state.ball.x + BALL_SIZE > brick.x &&
              state.ball.x < brick.x + BRICK_WIDTH &&
              state.ball.y + BALL_SIZE > brick.y &&
              state.ball.y < brick.y + BRICK_HEIGHT
            ) {
              state.ball.dy *= -1;
              brick.status = 0;
              state.score += 10;
              onScoreUpdate(state.score);
              
              // Check if all bricks are destroyed
              if (state.bricks.every(row => row.every(b => b.status === 0))) {
                state.won = true;
                state.gameOver = true;
              }
            }
          }
        }
      }
    }

    function update() {
      const state = gameStateRef.current;
      if (state.gameOver || state.paused) return;

      // Move paddle
      if (keysRef.current['ArrowLeft']) {
        state.paddle.x = Math.max(0, state.paddle.x - PADDLE_SPEED);
      }
      if (keysRef.current['ArrowRight']) {
        state.paddle.x = Math.min(CANVAS_WIDTH - PADDLE_WIDTH, state.paddle.x + PADDLE_SPEED);
      }

      // Move ball
      state.ball.x += state.ball.dx;
      state.ball.y += state.ball.dy;

      // Ball collision with walls
      if (state.ball.x <= 0 || state.ball.x + BALL_SIZE >= CANVAS_WIDTH) {
        state.ball.dx *= -1;
      }
      if (state.ball.y <= 0) {
        state.ball.dy *= -1;
      }

      // Ball collision with paddle
      if (
        state.ball.y + BALL_SIZE >= state.paddle.y &&
        state.ball.x + BALL_SIZE >= state.paddle.x &&
        state.ball.x <= state.paddle.x + PADDLE_WIDTH
      ) {
        // Add angle based on where ball hits paddle
        const hitPos = (state.ball.x + BALL_SIZE / 2 - state.paddle.x) / PADDLE_WIDTH;
        state.ball.dx = (hitPos - 0.5) * 8;
        state.ball.dy = -Math.abs(state.ball.dy);
      }

      // Ball falls off bottom
      if (state.ball.y + BALL_SIZE > CANVAS_HEIGHT) {
        state.lives--;
        if (state.lives <= 0) {
          state.gameOver = true;
        } else {
          // Reset ball
          state.ball = {
            x: CANVAS_WIDTH / 2,
            y: CANVAS_HEIGHT - 60,
            dx: 4,
            dy: -4
          };
        }
      }

      collisionDetection();
    }

    function draw() {
      const state = gameStateRef.current;

      // Clear canvas
      ctx.fillStyle = '#0f1423';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Draw bricks
      for (let row = 0; row < BRICK_ROWS; row++) {
        for (let col = 0; col < BRICK_COLS; col++) {
          const brick = state.bricks[row][col];
          if (brick.status === 1) {
            const brickX = col * (BRICK_WIDTH + BRICK_PADDING) + BRICK_OFFSET_LEFT;
            const brickY = row * (BRICK_HEIGHT + BRICK_PADDING) + BRICK_OFFSET_TOP;
            brick.x = brickX;
            brick.y = brickY;

            ctx.fillStyle = BRICK_COLORS[row];
            ctx.shadowBlur = 10;
            ctx.shadowColor = BRICK_COLORS[row];
            ctx.fillRect(brickX, brickY, BRICK_WIDTH, BRICK_HEIGHT);
          }
        }
      }
      ctx.shadowBlur = 0;

      // Draw paddle
      const paddleGradient = ctx.createLinearGradient(
        state.paddle.x,
        0,
        state.paddle.x + PADDLE_WIDTH,
        0
      );
      paddleGradient.addColorStop(0, '#8b5cf6');
      paddleGradient.addColorStop(0.5, '#a78bfa');
      paddleGradient.addColorStop(1, '#8b5cf6');
      ctx.fillStyle = paddleGradient;
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#8b5cf6';
      ctx.fillRect(state.paddle.x, state.paddle.y, PADDLE_WIDTH, PADDLE_HEIGHT);
      ctx.shadowBlur = 0;

      // Draw ball
      const ballGradient = ctx.createRadialGradient(
        state.ball.x + BALL_SIZE / 2,
        state.ball.y + BALL_SIZE / 2,
        0,
        state.ball.x + BALL_SIZE / 2,
        state.ball.y + BALL_SIZE / 2,
        BALL_SIZE
      );
      ballGradient.addColorStop(0, '#06b6d4');
      ballGradient.addColorStop(1, '#0891b2');
      ctx.fillStyle = ballGradient;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#06b6d4';
      ctx.beginPath();
      ctx.arc(
        state.ball.x + BALL_SIZE / 2,
        state.ball.y + BALL_SIZE / 2,
        BALL_SIZE,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.shadowBlur = 0;

      // Draw score and lives
      ctx.font = 'bold 20px Space Grotesk';
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'left';
      ctx.fillText(`Score: ${state.score}`, 20, 30);
      ctx.textAlign = 'right';
      ctx.fillText(`Lives: ${state.lives}`, CANVAS_WIDTH - 20, 30);

      // Draw game over
      if (state.gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        const message = state.won ? 'YOU WIN!' : 'GAME OVER';
        const color = state.won ? '#10b981' : '#ef4444';
        
        ctx.font = 'bold 40px Space Grotesk';
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.fillText(message, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
        
        ctx.font = '18px Inter';
        ctx.fillStyle = '#fff';
        ctx.fillText('Press R to Restart', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
      }

      // Draw paused
      if (state.paused && !state.gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        ctx.font = 'bold 40px Space Grotesk';
        ctx.fillStyle = '#06b6d4';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
      }
    }

    const gameLoop = () => {
      update();
      draw();
      animationRef.current = requestAnimationFrame(gameLoop);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    animationRef.current = requestAnimationFrame(gameLoop);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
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
      data-testid="breakout-game-canvas"
    />
  );
};

export default BreakoutGame;
