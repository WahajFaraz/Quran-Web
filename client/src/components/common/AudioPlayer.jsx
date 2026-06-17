import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  FiPlay, FiPause, FiSkipBack, FiSkipForward,
  FiVolume2, FiVolume1, FiVolumeX, FiDownload,
  FiRepeat, FiChevronDown,
} from 'react-icons/fi';

const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];

export default function AudioPlayer({
  src,
  surahName,
  qariName,
  onComplete,
  autoPlay = false,
  className = '',
}) {
  const audioRef = useRef(null);
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const ctxRef = useRef(null);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [repeatMode, setRepeatMode] = useState('none'); // 'none', 'one', 'ayah'
  const [loading, setLoading] = useState(true);

  const formatTime = (t) => {
    if (!t || isNaN(t)) return '0:00';
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const stopVisualizer = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  }, []);

  const drawVisualizer = useCallback(() => {
    if (!analyserRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animFrameRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const barWidth = (canvas.width / bufferLength) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height;
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, '#2d8a5e');
        gradient.addColorStop(0.5, '#d4921a');
        gradient.addColorStop(1, '#e8a820');
        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 1;
      }
    };
    draw();
  }, []);

  const setupAudioContext = useCallback(() => {
    if (!audioRef.current || ctxRef.current) return;
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    const source = audioCtx.createMediaElementSource(audioRef.current);
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
    sourceRef.current = source;
    analyserRef.current = analyser;
    ctxRef.current = audioCtx;
    drawVisualizer();
  }, [drawVisualizer]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoad = () => {
      setDuration(audio.duration);
      setLoading(false);
    };
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onEnded = () => {
      setPlaying(false);
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play();
        setPlaying(true);
      } else {
        onComplete?.();
      }
    };

    audio.addEventListener('loadedmetadata', onLoad);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('canplay', () => setLoading(false));

    return () => {
      audio.removeEventListener('loadedmetadata', onLoad);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
      stopVisualizer();
    };
  }, [onComplete, repeatMode, stopVisualizer]);

  useEffect(() => {
    if (autoPlay && src) {
      audioRef.current?.play().then(() => setPlaying(true)).catch(() => {});
    }
  }, [src, autoPlay]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      if (!ctxRef.current) setupAudioContext();
      audio.play().then(() => setPlaying(true)).catch(() => {});
      if (ctxRef.current?.state === 'suspended') ctxRef.current.resume();
    }
  }, [playing, setupAudioContext]);

  const seek = useCallback((e) => {
    const audio = audioRef.current;
    if (!audio) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    audio.currentTime = pct * duration;
  }, [duration]);

  const changeVolume = useCallback((e) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    if (audioRef.current) {
      audioRef.current.volume = v;
      setMuted(v === 0);
    }
  }, []);

  const toggleMute = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.muted = !muted;
      setMuted(!muted);
    }
  }, [muted]);

  const changeSpeed = useCallback((s) => {
    setSpeed(s);
    if (audioRef.current) audioRef.current.playbackRate = s;
    setShowSpeedMenu(false);
  }, []);

  const skipForward = useCallback(() => {
    if (audioRef.current) audioRef.current.currentTime = Math.min(audioRef.current.currentTime + 10, duration);
  }, [duration]);

  const skipBack = useCallback(() => {
    if (audioRef.current) audioRef.current.currentTime = Math.max(audioRef.current.currentTime - 10, 0);
  }, []);

  const toggleRepeat = useCallback(() => {
    setRepeatMode(prev => prev === 'none' ? 'one' : 'none');
  }, []);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className={`bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg p-5 ${className}`}>
      <audio ref={audioRef} src={src} preload="metadata" />

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          {surahName && <h4 className="font-bold text-gray-900 dark:text-gray-100 text-sm">{surahName}</h4>}
          {qariName && <p className="text-xs text-gray-500 dark:text-gray-400">{qariName}</p>}
        </div>
        <a
          href={src}
          download
          className="p-2 rounded-lg text-gray-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
          aria-label="Download"
        >
          <FiDownload className="w-4 h-4" />
        </a>
      </div>

      {/* Visualizer */}
      <canvas ref={canvasRef} width={300} height={40} className="w-full h-10 rounded-lg mb-3" />

      {/* Seek bar */}
      <div className="mb-3">
        <div
          className="relative h-2 bg-gray-200 dark:bg-gray-800 rounded-full cursor-pointer group"
          onClick={seek}
        >
          <motion.div
            className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 rounded-full relative"
            style={{ width: `${progress}%` }}
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white dark:bg-gray-300 rounded-full shadow-md border-2 border-emerald-500"
            style={{ left: `calc(${progress}% - 8px)` }}
          />
        </div>
        <div className="flex items-center justify-between mt-1">
          <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">{formatTime(currentTime)}</span>
          <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        {/* Repeat */}
        <button
          onClick={toggleRepeat}
          className={`p-2 rounded-lg transition-colors ${repeatMode === 'one' ? 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          aria-label="Repeat"
        >
          <FiRepeat className="w-4 h-4" />
          {repeatMode === 'one' && <span className="absolute text-[8px] font-bold">1</span>}
        </button>

        {/* Skip back */}
        <button onClick={skipBack} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" aria-label="Skip back 10s">
          <FiSkipBack className="w-4 h-4" />
        </button>

        {/* Play/Pause */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={togglePlay}
          disabled={loading}
          className="w-12 h-12 rounded-full bg-gradient-to-r from-emerald-500 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/30 disabled:opacity-50 transition-all"
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : playing ? (
            <FiPause className="w-5 h-5" />
          ) : (
            <FiPlay className="w-5 h-5 ml-0.5" />
          )}
        </motion.button>

        {/* Skip forward */}
        <button onClick={skipForward} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" aria-label="Skip forward 10s">
          <FiSkipForward className="w-4 h-4" />
        </button>

        {/* Speed */}
        <div className="relative">
          <button
            onClick={() => setShowSpeedMenu(!showSpeedMenu)}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-xs font-bold"
            aria-label="Playback speed"
          >
            {speed}x
          </button>
          {showSpeedMenu && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg p-1 min-w-[80px]"
            >
              {speeds.map((s) => (
                <button
                  key={s}
                  onClick={() => changeSpeed(s)}
                  className={`w-full px-3 py-1.5 text-xs rounded-lg transition-colors ${speed === s ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 font-medium' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                >
                  {s}x
                </button>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-2 mt-3">
        <button onClick={toggleMute} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
          {muted || volume === 0 ? <FiVolumeX className="w-4 h-4" /> : volume < 0.5 ? <FiVolume1 className="w-4 h-4" /> : <FiVolume2 className="w-4 h-4" />}
        </button>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={muted ? 0 : volume}
          onChange={changeVolume}
          className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full appearance-none cursor-pointer accent-emerald-500"
          aria-label="Volume"
        />
      </div>
    </div>
  );
}
