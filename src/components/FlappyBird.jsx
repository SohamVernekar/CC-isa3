import React, { useState, useEffect, useRef } from 'react';
import redflappy from '../assets/png-transparent-red-flappy-bird-flappy-bird-blue-t-shirt-bird-game-animals-text-thumbnail-removebg-preview.svg';

const FlappyBird = () => {
  const [birdY, setBirdY] = useState(250);
  const [birdVelocity, setBirdVelocity] = useState(0);
  const [pipes, setPipes] = useState([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [highScore, setHighScore] = useState(() => parseInt(localStorage.getItem('flappyHighScore')) || 0);
  const gameAreaRef = useRef(null);
  const scoreRef = useRef(0);

  const gravity = 0.4;
  const jumpStrength = -10;
  const pipeWidth = 50;
  const pipeGap = 150;
  const basePipeSpeed = 3;
  const speedIncrement = 0.05;
  const birdSize = 30;
  const gameWidth = 400;
  const gameHeight = 600;

  // Jump function
  const jump = () => {
    if (!gameOver) {
      setBirdVelocity(jumpStrength);
    } else {
      restart();
    }
  };

  // Game loop
  useEffect(() => {
    if (gameOver) return;
    const gameLoop = () => {
      setBirdY(prev => {
        const newY = prev + birdVelocity;
        if (newY < 0 || newY > gameHeight - birdSize) {
          setGameOver(true);
          return prev;
        }
        return newY;
      });
      setBirdVelocity(prev => prev + gravity);

      const currentSpeed = basePipeSpeed + scoreRef.current * speedIncrement;
      setPipes(prev => prev.map(pipe => ({ ...pipe, x: pipe.x - currentSpeed })).filter(pipe => pipe.x > -pipeWidth));

      // Add new pipe
      if (pipes.length === 0 || pipes[pipes.length - 1].x < gameWidth - 200) {
        const topHeight = Math.random() * (gameHeight - pipeGap - 100) + 50;
        setPipes(prev => [...prev, { x: gameWidth, topHeight, bottomHeight: gameHeight - topHeight - pipeGap }]);
      }

      // Collision detection
      pipes.forEach(pipe => {
        if (birdY < pipe.topHeight || birdY + birdSize > gameHeight - pipe.bottomHeight) {
          if (pipe.x < 50 + birdSize && pipe.x + pipeWidth > 50) {
            setGameOver(true);
          }
        }
      });

      // Score
      setPipes(prev => prev.map(pipe => {
        if (pipe.x + pipeWidth < 50 && !pipe.scored) {
          setScore(s => {
            const newScore = s + 1;
            scoreRef.current = newScore;
            return newScore;
          });
          return { ...pipe, scored: true };
        }
        return pipe;
      }));
    };

    const interval = setInterval(gameLoop, 16); // ~60fps
    return () => clearInterval(interval);
  }, [birdVelocity, pipes, gameOver, birdY]);

  // Handle keypress
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameOver]);

  // Update high score on game over
  useEffect(() => {
    if (gameOver && score > highScore) {
      const newHighScore = score;
      setHighScore(newHighScore);
      localStorage.setItem('flappyHighScore', newHighScore.toString());
    }
  }, [gameOver, score, highScore]);

  const restart = () => {
    setBirdY(250);
    setBirdVelocity(0);
    setPipes([]);
    setScore(0);
    setGameOver(false);
    scoreRef.current = 0;
  };

  return (
    <div className={`game-container ${darkMode ? 'dark' : ''}`} ref={gameAreaRef} onClick={jump}>
      <img src={redflappy} className="bird" style={{ top: birdY + 'px', left: '50px' }} alt="bird" />
      {pipes.map((pipe, index) => (
        <div key={index}>
          <div className="pipe top" style={{ left: pipe.x + 'px', height: pipe.topHeight + 'px' }}></div>
          <div className="pipe bottom" style={{ left: pipe.x + 'px', height: pipe.bottomHeight + 'px', top: (gameHeight - pipe.bottomHeight) + 'px' }}></div>
        </div>
      ))}
      <div className="ground"></div>
      <div className="score-container">
        <div className="score">Score: {score}</div>
        <label className="dark-mode-toggle" onClick={(e) => e.stopPropagation()}>
          <input type="checkbox" checked={darkMode} onChange={() => setDarkMode(!darkMode)} />
          <span className="slider">
            <span className="sun">☀️</span>
            <span className="moon">🌙</span>
          </span>
        </label>
      </div>
      {gameOver && <div className="game-over">Game Over!<br />Score: {score}<br />High Score: {highScore}<br />Click to restart</div>}
    </div>
  );
};

export default FlappyBird;
