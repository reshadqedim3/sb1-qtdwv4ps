import { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
}

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [balls, setBalls] = useState<Ball[]>([]);
  const animationRef = useRef<number>();

  const GRAVITY = 0.5;
  const BOUNCE = 0.85;
  const FRICTION = 0.99;

  useEffect(() => {
    initBalls();
  }, []);

  const initBalls = () => {
    const newBalls: Ball[] = [
      { x: 150, y: 100, vx: 3, vy: 0, radius: 20, color: '#ef4444' },
      { x: 400, y: 150, vx: -2, vy: 1, radius: 25, color: '#3b82f6' },
      { x: 600, y: 200, vx: 1, vy: -2, radius: 18, color: '#10b981' },
      { x: 300, y: 250, vx: -1, vy: 3, radius: 22, color: '#f59e0b' },
    ];
    setBalls(newBalls);
  };

  const updatePhysics = (ballsToUpdate: Ball[], canvas: HTMLCanvasElement) => {
    return ballsToUpdate.map(ball => {
      let newBall = { ...ball };

      newBall.vy += GRAVITY;

      newBall.x += newBall.vx;
      newBall.y += newBall.vy;

      if (newBall.x + newBall.radius > canvas.width) {
        newBall.x = canvas.width - newBall.radius;
        newBall.vx *= -BOUNCE;
      } else if (newBall.x - newBall.radius < 0) {
        newBall.x = newBall.radius;
        newBall.vx *= -BOUNCE;
      }

      if (newBall.y + newBall.radius > canvas.height) {
        newBall.y = canvas.height - newBall.radius;
        newBall.vy *= -BOUNCE;
        newBall.vx *= FRICTION;
      } else if (newBall.y - newBall.radius < 0) {
        newBall.y = newBall.radius;
        newBall.vy *= -BOUNCE;
      }

      return newBall;
    });
  };

  const drawBalls = (ctx: CanvasRenderingContext2D, ballsToDraw: Ball[]) => {
    ballsToDraw.forEach(ball => {
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fillStyle = ball.color;
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      ctx.stroke();

      const gradient = ctx.createRadialGradient(
        ball.x - ball.radius / 3,
        ball.y - ball.radius / 3,
        ball.radius / 10,
        ball.x,
        ball.y,
        ball.radius
      );
      gradient.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradient;
      ctx.fill();
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#1f2937';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      setBalls(prevBalls => {
        const updatedBalls = updatePhysics(prevBalls, canvas);
        drawBalls(ctx, updatedBalls);
        return updatedBalls;
      });

      if (isRunning) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    if (isRunning) {
      animationRef.current = requestAnimationFrame(animate);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isRunning, balls.length]);

  const toggleSimulation = () => {
    setIsRunning(!isRunning);
  };

  const reset = () => {
    setIsRunning(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    initBalls();
  };

  return (
    <div className="min-h-screen bg-slate-800 flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold text-white mb-8">Fizika Simulyasiyası</h1>

      <div className="bg-white rounded-lg shadow-2xl p-6 mb-6">
        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          className="border-4 border-slate-700 rounded"
        />
      </div>

      <div className="flex gap-4">
        <button
          onClick={toggleSimulation}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors shadow-lg"
        >
          {isRunning ? (
            <>
              <Pause size={20} />
              Dayandır
            </>
          ) : (
            <>
              <Play size={20} />
              Başlat
            </>
          )}
        </button>

        <button
          onClick={reset}
          className="flex items-center gap-2 bg-slate-600 hover:bg-slate-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors shadow-lg"
        >
          <RotateCcw size={20} />
          Sıfırla
        </button>
      </div>

      <div className="mt-6 text-slate-300 text-center max-w-md">
        <p className="text-sm">
          Toplar qravitasiya, sıçrama və sürtünmə qüvvələrinə tabe olur.
          Divarlardan və yerdən sıçrayırlar.
        </p>
      </div>
    </div>
  );
}

export default App;
