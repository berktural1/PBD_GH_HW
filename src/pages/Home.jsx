import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw, Dna, Sparkles, Zap } from 'lucide-react';
import { Button } from "@/components/ui/button";

// Generate a pool of 2000 genes with realistic names
const GENE_PREFIXES = ["BRCA", "TP", "CFTR", "HBB", "INS", "FOXP", "APOE", "PTEN", "RB", "APC", "MLH", "MSH", "ATM", "CDK", "EGFR", "KRAS", "BRAF", "PIK", "NRAS", "FGFR", "MYC", "BCL", "VEGF", "TNF", "IL", "CD", "HLA", "IGF", "TGF", "PDGF", "WNT", "SHH", "NOTCH", "JAK", "STAT", "MAPK", "RAF", "MEK", "ERK", "AKT", "MTOR", "SMAD", "SOX", "PAX", "HOX", "KIT", "FLT", "RET", "MET", "ALK", "ROS", "NTRK", "ABL", "SRC", "YES", "FYN", "LCK", "BTK", "SYK", "ZAP", "PKC", "GSK", "CK", "ROCK", "LIMK", "PAK", "CDC", "CHK", "ATR", "BRIP", "PALB", "RAD", "XRCC", "ERCC", "XPC", "DDB", "POLE", "POLD", "PARP", "FEN", "LIG", "PCNA", "RFC", "MCM", "ORC", "CDT", "DBF", "GEM", "TOP", "SMC", "COH", "STAG", "RAD21", "NIPBL", "ESCO", "WAPL", "PDS", "SGO", "BUB", "MAD", "MPS", "TTK", "PLK", "AURK", "INCENP", "CENP", "KIF", "DYN", "MYO", "TPM", "TMOD", "CAPZ", "ACTN", "VCL", "TLN", "VIN", "ILK", "PARV", "CFL", "ADF", "PFN", "TWF", "GMF", "SRF", "ELK", "SAP", "TCF", "LEF", "CTNNB", "AXN", "DVL", "FZD", "LRP", "DKK", "SFRP", "WIF", "GSC", "BMP", "GDF", "BMPR", "ACVR", "SMAD1", "SMAD2", "SMAD3", "SMAD4", "SMAD5", "SMAD6", "SMAD7", "SMAD8", "SMAD9", "SKI", "SKIL", "RUNX", "CBFB", "ETS", "ERG", "FLI", "SPIB", "SPIC", "SPI1", "GATA", "FOG", "TAL", "LMO", "LDB", "RBPJ", "MAML", "HES", "HEY", "DLL", "JAG"];
const FUNCTIONS = [
  "Tumor Suppressor", "DNA Repair", "Cell Growth", "Metabolism", "Ion Channel", 
  "Transcription Factor", "Kinase", "Receptor", "Enzyme", "Structural Protein",
  "Immune Response", "Signal Transduction", "Apoptosis", "Cell Cycle", "Transport",
  "Oxidative Stress", "Protein Synthesis", "Energy Production", "Neurotransmitter",
  "Hormone Regulation", "Blood Clotting", "Muscle Contraction", "Vision", "Hearing"
];
const COLORS = [
  "from-pink-500 to-rose-600", "from-purple-500 to-violet-600", "from-cyan-500 to-blue-600",
  "from-red-500 to-orange-600", "from-emerald-500 to-green-600", "from-amber-500 to-yellow-600",
  "from-indigo-500 to-blue-600", "from-teal-500 to-cyan-600", "from-lime-500 to-green-600",
  "from-fuchsia-500 to-pink-600", "from-sky-500 to-blue-600", "from-rose-500 to-red-600"
];

const GENE_POOL = [];
for (let i = 0; i < 2000; i++) {
  const prefix = GENE_PREFIXES[Math.floor(Math.random() * GENE_PREFIXES.length)];
  const suffix = Math.floor(Math.random() * 20) + 1;
  const func = FUNCTIONS[Math.floor(Math.random() * FUNCTIONS.length)];
  GENE_POOL.push({
    name: `${prefix}${suffix}`,
    function: func,
    description: `Involved in ${func.toLowerCase()}`,
    color: COLORS[Math.floor(Math.random() * COLORS.length)]
  });
}

const BASE_COLORS = {
  A: '#FF6B9D', // Adenine - Pink
  T: '#4ECDC4', // Thymine - Teal
  G: '#FFE66D', // Guanine - Gold
  C: '#95E1D3', // Cytosine - Mint
};

const BASES = ['A', 'T', 'G', 'C'];

export default function Home() {
  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const [gameState, setGameState] = useState('menu'); // menu, playing, paused, won, lost
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [revealedFunctions, setRevealedFunctions] = useState([]);
  const [currentReveal, setCurrentReveal] = useState(null);
  const [currentGenes, setCurrentGenes] = useState([]);
  const animationFrameRef = useRef(null);

  const initGame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Randomly sample 25 genes from the pool
    const shuffled = [...GENE_POOL].sort(() => Math.random() - 0.5);
    const selectedGenes = shuffled.slice(0, 25);
    setCurrentGenes(selectedGenes);

    // Create 25 blocks in a 5x5 grid
    const bricks = [];
    const brickWidth = 55;
    const brickHeight = 20;
    const rows = 5;
    const cols = 5;
    const startX = (width - cols * (brickWidth + 8)) / 2;
    const startY = 60;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const idx = row * cols + col;
        const base = BASES[Math.floor(Math.random() * 4)];
        
        bricks.push({
          x: startX + col * (brickWidth + 8),
          y: startY + row * (brickHeight + 10),
          width: brickWidth,
          height: brickHeight,
          alive: true,
          base: base,
          color: BASE_COLORS[base],
          hits: 1,
          glow: 0,
          functionIndex: idx,
        });
      }
    }

    gameRef.current = {
      paddle: {
        x: width / 2 - 60,
        y: height - 40,
        width: 120,
        height: 14,
        speed: 8,
      },
      ball: {
        x: width / 2,
        y: height - 60,
        radius: 10,
        dx: 4 * (Math.random() > 0.5 ? 1 : -1),
        dy: -5,
        speed: 5,
        trail: [],
      },
      bricks,
      particles: [],
      dnaStrands: [],
      width,
      height,
      ctx,
      keys: { left: false, right: false },
      revealedSet: new Set(),
    };
  };

  const createParticles = (x, y, color, count = 6) => {
    const game = gameRef.current;
    for (let i = 0; i < count; i++) {
      game.particles.push({
        x,
        y,
        dx: (Math.random() - 0.5) * 6,
        dy: (Math.random() - 0.5) * 6,
        radius: Math.random() * 3 + 1,
        color,
        life: 1,
        decay: 0.04,
      });
    }
  };

  const checkFunctionReveal = (functionIndex) => {
    const game = gameRef.current;
    if (!game || game.revealedSet.has(functionIndex)) return;
    
    game.revealedSet.add(functionIndex);
    const func = currentGenes[functionIndex];
    
    setCurrentReveal(func);
    setRevealedFunctions(prev => [...prev, functionIndex]);
    setScore(prev => prev + 500);
    
    setTimeout(() => setCurrentReveal(null), 3000);
  };

  const gameLoop = () => {
    const game = gameRef.current;
    if (!game) return;

    const { ctx, width, height, paddle, ball, bricks, particles } = game;

    // Clear canvas
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, width, height);

    // Move paddle
    if (game.keys.left && paddle.x > 0) {
      paddle.x -= paddle.speed;
    }
    if (game.keys.right && paddle.x < width - paddle.width) {
      paddle.x += paddle.speed;
    }

    // Move ball
    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 15) ball.trail.shift();

    ball.x += ball.dx;
    ball.y += ball.dy;

    // Ball collision with walls - prevent getting stuck
    if (ball.x - ball.radius < 0) {
      ball.x = ball.radius;
      ball.dx = Math.abs(ball.dx);
    }
    if (ball.x + ball.radius > width) {
      ball.x = width - ball.radius;
      ball.dx = -Math.abs(ball.dx);
    }
    if (ball.y - ball.radius < 0) {
      ball.y = ball.radius;
      ball.dy = Math.abs(ball.dy);
    }

    // Ball collision with paddle
    if (
      ball.y + ball.radius > paddle.y &&
      ball.y - ball.radius < paddle.y + paddle.height &&
      ball.x > paddle.x &&
      ball.x < paddle.x + paddle.width
    ) {
      const hitPos = (ball.x - paddle.x) / paddle.width;
      ball.dx = (hitPos - 0.5) * 10;
      ball.dy = -Math.abs(ball.dy);
    }

    // Ball collision with bricks
    let aliveBricks = 0;
    bricks.forEach((brick) => {
      if (!brick.alive) return;
      aliveBricks++;

      if (
        ball.x + ball.radius > brick.x &&
        ball.x - ball.radius < brick.x + brick.width &&
        ball.y + ball.radius > brick.y &&
        ball.y - ball.radius < brick.y + brick.height
      ) {
        brick.hits--;
        brick.glow = 1;
        
        if (brick.hits <= 0) {
          brick.alive = false;
          game.scoreCache = (game.scoreCache || 0) + 10;
          createParticles(brick.x + brick.width / 2, brick.y + brick.height / 2, brick.color, 8);
          checkFunctionReveal(brick.functionIndex);
        }
        
        // Determine collision side
        const overlapLeft = ball.x + ball.radius - brick.x;
        const overlapRight = brick.x + brick.width - (ball.x - ball.radius);
        const overlapTop = ball.y + ball.radius - brick.y;
        const overlapBottom = brick.y + brick.height - (ball.y - ball.radius);
        
        const minOverlapX = Math.min(overlapLeft, overlapRight);
        const minOverlapY = Math.min(overlapTop, overlapBottom);
        
        if (minOverlapX < minOverlapY) {
          ball.dx *= -1;
        } else {
          ball.dy *= -1;
        }
      }
    });

    // Update score periodically
    if (!game.lastScoreUpdate || Date.now() - game.lastScoreUpdate > 100) {
      if (game.scoreCache) {
        setScore(prev => prev + game.scoreCache);
        game.scoreCache = 0;
      }
      game.lastScoreUpdate = Date.now();
    }

    // Check win condition
    if (aliveBricks === 0) {
      setGameState('won');
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      return;
    }

    // Ball fell below paddle
    if (ball.y > height + 20) {
      setLives(prev => {
        const newLives = prev - 1;
        if (newLives <= 0) {
          setGameState('lost');
          if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
          }
        }
        return newLives;
      });

      // Reset ball if still have lives
      if (gameRef.current && lives > 1) {
        ball.x = width / 2;
        ball.y = height - 60;
        ball.dx = 4 * (Math.random() > 0.5 ? 1 : -1);
        ball.dy = -5;
        ball.trail = [];
      }

      if (lives <= 1) return;
    }

    // Draw ball trail
    ball.trail.forEach((pos, i) => {
      const alpha = i / ball.trail.length * 0.5;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, ball.radius * (i / ball.trail.length), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(78, 205, 196, ${alpha})`;
      ctx.fill();
    });

    // Draw ball with glow
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#4ECDC4';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    const ballGradient = ctx.createRadialGradient(ball.x, ball.y, 0, ball.x, ball.y, ball.radius);
    ballGradient.addColorStop(0, '#FFFFFF');
    ballGradient.addColorStop(0.5, '#4ECDC4');
    ballGradient.addColorStop(1, '#2A9D8F');
    ctx.fillStyle = ballGradient;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw bricks
    bricks.forEach((brick) => {
      if (!brick.alive) return;

      brick.glow = Math.max(0, brick.glow - 0.05);
      
      ctx.shadowBlur = 10 + brick.glow * 20;
      ctx.shadowColor = brick.color;
      
      // Brick body
      const brickGradient = ctx.createLinearGradient(brick.x, brick.y, brick.x, brick.y + brick.height);
      brickGradient.addColorStop(0, brick.color);
      brickGradient.addColorStop(1, brick.color + '99');
      
      ctx.fillStyle = brickGradient;
      ctx.beginPath();
      ctx.roundRect(brick.x, brick.y, brick.width, brick.height, 4);
      ctx.fill();

      // Base letter
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12px Inter';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(brick.base, brick.x + brick.width / 2, brick.y + brick.height / 2);

      // Hit indicator for multi-hit bricks
      if (brick.hits > 1) {
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.font = '8px Inter';
        ctx.fillText(`×${brick.hits}`, brick.x + brick.width - 10, brick.y + 8);
      }
    });

    // Draw paddle with glow
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#FFE66D';
    const paddleGradient = ctx.createLinearGradient(paddle.x, paddle.y, paddle.x + paddle.width, paddle.y);
    paddleGradient.addColorStop(0, '#FFE66D');
    paddleGradient.addColorStop(0.5, '#FFFFFF');
    paddleGradient.addColorStop(1, '#FFE66D');
    ctx.fillStyle = paddleGradient;
    ctx.beginPath();
    ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 7);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Update and draw particles
    game.particles = game.particles.filter((p) => {
      p.x += p.dx;
      p.y += p.dy;
      p.dy += 0.1; // gravity
      p.life -= p.decay;

      if (p.life > 0) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * p.life, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(p.life * 255).toString(16).padStart(2, '0');
        ctx.fill();
        return true;
      }
      return false;
    });

    animationFrameRef.current = requestAnimationFrame(gameLoop);
  };

  useEffect(() => {
    if (gameState === 'playing') {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      initGame();
      gameLoop();
    }
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameState]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!gameRef.current) return;
      if (e.key === 'ArrowLeft' || e.key === 'a') gameRef.current.keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') gameRef.current.keys.right = true;
    };

    const handleKeyUp = (e) => {
      if (!gameRef.current) return;
      if (e.key === 'ArrowLeft' || e.key === 'a') gameRef.current.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') gameRef.current.keys.right = false;
    };

    const handleMouseMove = (e) => {
      if (!gameRef.current || !canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      gameRef.current.paddle.x = Math.max(0, Math.min(x - gameRef.current.paddle.width / 2, gameRef.current.width - gameRef.current.paddle.width));
    };

    const handleTouchMove = (e) => {
      if (!gameRef.current || !canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const x = e.touches[0].clientX - rect.left;
      gameRef.current.paddle.x = Math.max(0, Math.min(x - gameRef.current.paddle.width / 2, gameRef.current.width - gameRef.current.paddle.width));
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    canvasRef.current?.addEventListener('mousemove', handleMouseMove);
    canvasRef.current?.addEventListener('touchmove', handleTouchMove);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const startGame = () => {
    setScore(0);
    setLives(3);
    setRevealedFunctions([]);
    setCurrentReveal(null);
    setGameState('playing');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-950 flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-cyan-400 rounded-full opacity-30"
            animate={{
              x: [Math.random() * window.innerWidth, Math.random() * window.innerWidth],
              y: [Math.random() * window.innerHeight, Math.random() * window.innerHeight],
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              repeatType: 'reverse',
            }}
          />
        ))}
      </div>

      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6 relative z-10"
      >
        <div className="flex items-center justify-center gap-3 mb-2">
          <Dna className="w-8 h-8 text-cyan-400" />
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Gene Breaker
          </h1>
          <Dna className="w-8 h-8 text-pink-400" />
        </div>
        <p className="text-slate-400 text-sm md:text-base">Break the sequence. Reveal the function.</p>
      </motion.div>

      {/* Score & Functions */}
      <div className="flex flex-wrap justify-center gap-4 mb-4 relative z-10">
        <div className="bg-slate-900/80 backdrop-blur-sm border border-cyan-500/30 rounded-xl px-6 py-3">
          <span className="text-slate-400 text-sm">Score</span>
          <p className="text-2xl font-bold text-cyan-400">{score.toLocaleString()}</p>
        </div>
        <div className="bg-slate-900/80 backdrop-blur-sm border border-purple-500/30 rounded-xl px-6 py-3">
          <span className="text-slate-400 text-sm">Genes Revealed</span>
          <p className="text-2xl font-bold text-purple-400">{revealedFunctions.length} / 25</p>
        </div>
        <div className="bg-slate-900/80 backdrop-blur-sm border border-red-500/30 rounded-xl px-6 py-3">
          <span className="text-slate-400 text-sm">Lives</span>
          <p className="text-2xl font-bold text-red-400">{'❤️'.repeat(lives)}</p>
        </div>
      </div>

      {/* Game Canvas */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={600}
          height={500}
          className="rounded-2xl border-2 border-cyan-500/20 shadow-2xl shadow-cyan-500/10 max-w-full"
        />

        {/* Menu Overlay */}
        <AnimatePresence>
          {gameState === 'menu' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center"
            >
              <Dna className="w-20 h-20 text-cyan-400 mb-6 animate-pulse" />
              <h2 className="text-3xl font-bold text-white mb-4">Gene Breaker</h2>
              <p className="text-slate-400 text-center mb-8 max-w-sm px-4">
                Break DNA base pairs to reveal hidden gene functions. Each sequence unlocks biological secrets!
              </p>
              <Button
                onClick={startGame}
                className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white px-8 py-6 text-lg rounded-xl"
              >
                <Play className="w-5 h-5 mr-2" /> Start Game
              </Button>
              <p className="text-slate-500 text-sm mt-4">Use mouse or arrow keys to move</p>
            </motion.div>
          )}

          {(gameState === 'won' || gameState === 'lost') && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center"
            >
              {gameState === 'won' ? (
                <>
                  <Sparkles className="w-16 h-16 text-yellow-400 mb-4" />
                  <h2 className="text-3xl font-bold text-white mb-2">Sequence Complete!</h2>
                  <p className="text-emerald-400 text-xl mb-2">All genes decoded!</p>
                </>
              ) : (
                <>
                  <Zap className="w-16 h-16 text-red-400 mb-4" />
                  <h2 className="text-3xl font-bold text-white mb-2">Sequence Lost</h2>
                  <p className="text-slate-400 mb-2">The DNA degraded...</p>
                </>
              )}
              <p className="text-2xl font-bold text-cyan-400 mb-6">Score: {score.toLocaleString()}</p>
              <Button
                onClick={startGame}
                className="bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 text-white px-8 py-4 rounded-xl"
              >
                <RotateCcw className="w-5 h-5 mr-2" /> Play Again
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Function Reveal Popup */}
        <AnimatePresence>
          {currentReveal && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-4 left-1/2 -translate-x-1/2 z-20"
            >
              <div className={`bg-gradient-to-r ${currentReveal.color} p-0.5 rounded-lg shadow-xl`}>
                <div className="bg-slate-900/95 backdrop-blur-sm rounded-lg px-4 py-2 flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                  <div className="text-left">
                    <h3 className="text-sm font-bold text-white">{currentReveal.name} - {currentReveal.function}</h3>
                    <p className="text-xs text-slate-400">{currentReveal.description}</p>
                  </div>
                  <div className="text-yellow-400 font-bold text-sm whitespace-nowrap">+500</div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Revealed Functions List */}
      {revealedFunctions.length > 0 && currentGenes.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 grid grid-cols-3 md:grid-cols-5 gap-2 max-w-4xl"
        >
          {revealedFunctions.map((idx) => (
            <div
              key={idx}
              className={`bg-gradient-to-br ${currentGenes[idx].color} p-0.5 rounded-lg`}
            >
              <div className="bg-slate-900 rounded-lg px-3 py-1.5 h-full">
                <p className="text-white font-bold text-xs">{currentGenes[idx].name}</p>
                <p className="text-slate-400 text-[10px]">{currentGenes[idx].function}</p>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* Legend */}
      <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm">
        {Object.entries(BASE_COLORS).map(([base, color]) => (
          <div key={base} className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: color }} />
            <span className="text-slate-400">
              {base === 'A' ? 'Adenine' : base === 'T' ? 'Thymine' : base === 'G' ? 'Guanine' : 'Cytosine'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}