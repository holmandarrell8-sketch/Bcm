import { useEffect, useRef } from 'react';

const PongGame = ({ onScoreUpdate, gameInstanceRef }) => {
  const canvasRef = useRef(null);
  const gameStateRef = useRef(null);
  const animationRef = useRef(null);
  const keysRef = useRef({});

  const CANVAS_WIDTH = 600;
  const CANVAS_HEIGHT = 400;
  const PADDLE_WIDTH = 10;
  const PADDLE_HEIGHT = 80;
  const BALL_SIZE = 10;
  const PADDLE_SPEED = 6;
  const BALL_SPEED = 4;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const initGame = () => {
      return {
        player: {
          x: 20,
          y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
          score: 0
        },
        ai: {
          x: CANVAS_WIDTH - 20 - PADDLE_WIDTH,
          y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
          score: 0
        },
        ball: {
          x: CANVAS_WIDTH / 2,
          y: CANVAS_HEIGHT / 2,
          dx: BALL_SPEED,
          dy: BALL_SPEED
        },
        gameOver: false,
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
        onScoreUpdate(state.player.score);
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

    function resetBall(toRight = true) {
      const state = gameStateRef.current;
      state.ball = {
        x: CANVAS_WIDTH / 2,
        y: CANVAS_HEIGHT / 2,
        dx: toRight ? BALL_SPEED : -BALL_SPEED,
        dy: (Math.random() - 0.5) * BALL_SPEED * 2
      };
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

    function update() {
      const state = gameStateRef.current;
      if (state.gameOver || state.paused) return;

      // Move player paddle
      if (keysRef.current['ArrowUp'] || keysRef.current['w']) {
        state.player.y = Math.max(0, state.player.y - PADDLE_SPEED);
      }
      if (keysRef.current['ArrowDown'] || keysRef.current['s']) {
        state.player.y = Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, state.player.y + PADDLE_SPEED);
      }

      // AI movement
      const aiCenter = state.ai.y + PADDLE_HEIGHT / 2;
      const ballCenter = state.ball.y + BALL_SIZE / 2;
      
      if (ballCenter < aiCenter - 10) {
        state.ai.y = Math.max(0, state.ai.y - PADDLE_SPEED * 0.8);
      } else if (ballCenter > aiCenter + 10) {
        state.ai.y = Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, state.ai.y + PADDLE_SPEED * 0.8);
      }

      // Move ball
      state.ball.x += state.ball.dx;
      state.ball.y += state.ball.dy;

      // Ball collision with top/bottom
      if (state.ball.y <= 0 || state.ball.y + BALL_SIZE >= CANVAS_HEIGHT) {
        state.ball.dy *= -1;
      }

      // Ball collision with player paddle
      if (
        state.ball.x <= state.player.x + PADDLE_WIDTH &&
        state.ball.x + BALL_SIZE >= state.player.x &&
        state.ball.y + BALL_SIZE >= state.player.y &&
        state.ball.y <= state.player.y + PADDLE_HEIGHT
      ) {
        state.ball.dx = Math.abs(state.ball.dx);
        // Add angle based on where it hit the paddle
        const hitPos = (state.ball.y + BALL_SIZE / 2 - state.player.y) / PADDLE_HEIGHT;
        state.ball.dy = (hitPos - 0.5) * BALL_SPEED * 2;
      }

      // Ball collision with AI paddle
      if (
        state.ball.x + BALL_SIZE >= state.ai.x &&
        state.ball.x <= state.ai.x + PADDLE_WIDTH &&
        state.ball.y + BALL_SIZE >= state.ai.y &&
        state.ball.y <= state.ai.y + PADDLE_HEIGHT
      ) {
        state.ball.dx = -Math.abs(state.ball.dx);
        const hitPos = (state.ball.y + BALL_SIZE / 2 - state.ai.y) / PADDLE_HEIGHT;
        state.ball.dy = (hitPos - 0.5) * BALL_SPEED * 2;
      }

      // Score when ball goes off screen
      if (state.ball.x < 0) {
        state.ai.score++;
        resetBall(true);
        if (state.ai.score >= 5) {
          state.gameOver = true;
        }
      } else if (state.ball.x > CANVAS_WIDTH) {
        state.player.score++;
        onScoreUpdate(state.player.score);
        resetBall(false);
        if (state.player.score >= 5) {
          state.gameOver = true;
        }
      }
    }

    function draw() {
      const state = gameStateRef.current;

      // Clear canvas
      ctx.fillStyle = '#0f1423';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Draw center line
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.3)';
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(CANVAS_WIDTH / 2, 0);
      ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw player paddle
      const playerGradient = ctx.createLinearGradient(state.player.x, 0, state.player.x + PADDLE_WIDTH, 0);
      playerGradient.addColorStop(0, '#8b5cf6');
      playerGradient.addColorStop(1, '#a78bfa');
      ctx.fillStyle = playerGradient;
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#8b5cf6';
      ctx.fillRect(state.player.x, state.player.y, PADDLE_WIDTH, PADDLE_HEIGHT);
      ctx.shadowBlur = 0;

      // Draw AI paddle
      const aiGradient = ctx.createLinearGradient(state.ai.x, 0, state.ai.x + PADDLE_WIDTH, 0);
      aiGradient.addColorStop(0, '#ec4899');
      aiGradient.addColorStop(1, '#f472b6');
      ctx.fillStyle = aiGradient;
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#ec4899';
      ctx.fillRect(state.ai.x, state.ai.y, PADDLE_WIDTH, PADDLE_HEIGHT);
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

      // Draw scores
      ctx.font = 'bold 48px Space Grotesk';
      ctx.fillStyle = 'rgba(139, 92, 246, 0.3)';
      ctx.textAlign = 'center';
      ctx.fillText(state.player.score, CANVAS_WIDTH / 4, 60);
      ctx.fillText(state.ai.score, (CANVAS_WIDTH * 3) / 4, 60);

      // Draw labels
      ctx.font = '14px Inter';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fillText('You', CANVAS_WIDTH / 4, 90);
      ctx.fillText('AI', (CANVAS_WIDTH * 3) / 4, 90);

      // Draw game over
      if (state.gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        const winner = state.player.score >= 5 ? 'YOU WIN!' : 'AI WINS!';
        const color = state.player.score >= 5 ? '#10b981' : '#ef4444';
        
        ctx.font = 'bold 40px Space Grotesk';
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.fillText(winner, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
        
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
      data-testid="pong-game-canvas"
    />
  );
};

export default PongGame;
