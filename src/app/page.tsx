'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function HomePage() {
  const router = useRouter();
  const [joinGameId, setJoinGameId] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Ensure player has an ID
  const getPlayerId = () => {
    if (typeof window === 'undefined') return '';
    let id = localStorage.getItem('chess-player-id');
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('chess-player-id', id);
    }
    return id;
  };

  const handleCreateGame = async () => {
    setIsCreating(true);
    setError(null);

    try {
      const playerId = getPlayerId();
      const res = await fetch('/api/game/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to create game');
        setIsCreating(false);
        return;
      }

      router.push(`/game/${data.gameId}`);
    } catch (err) {
      setError('Failed to connect to server');
      setIsCreating(false);
    }
  };

  const handleJoinGame = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinGameId.trim()) return;
    setShowJoinModal(false);
    router.push(`/game/${joinGameId.trim()}`);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] relative overflow-hidden">
      {/* Background gradient effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[150px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-indigo-600/15 rounded-full blur-[150px]" />
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_transparent_0%,_#0a0a0f_70%)]" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-3xl">♛</span>
          <span className="text-xl font-bold text-white tracking-tight">PlayChess</span>
        </div>
        <div className="hidden md:flex items-center gap-8">
          <button
            onClick={() => setShowJoinModal(true)}
            className="text-gray-400 hover:text-white transition-colors"
          >
            Join Game
          </button>
          <a href="#features" className="text-gray-400 hover:text-white transition-colors">Features</a>
          <a href="#about" className="text-gray-400 hover:text-white transition-colors">About</a>
        </div>
        <button
          onClick={handleCreateGame}
          disabled={isCreating}
          className="px-5 py-2.5 bg-white/10 hover:bg-white/15 text-white text-sm font-medium rounded-full border border-white/20 transition-all hover:border-white/40"
        >
          {isCreating ? 'Creating...' : 'Sign In'}
        </button>
      </nav>

      {/* Main content */}
      <main className="relative z-10 max-w-7xl mx-auto px-8 pt-12 md:pt-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Text content */}
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-sm text-gray-300">1,234 players online</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold text-white leading-[1.1] tracking-tight">
              Master the Game of
              <span className="block bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent">
                Kings & Queens
              </span>
            </h1>

            <p className="text-lg md:text-xl text-gray-400 max-w-lg leading-relaxed">
              Challenge friends to real-time chess matches. No downloads, no sign-ups required.
              Just pure strategic gameplay.
            </p>

            {error && (
              <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200">
                {error}
              </div>
            )}

            <div className="flex flex-wrap gap-4 pt-4">
              <button
                onClick={handleCreateGame}
                disabled={isCreating}
                className="group px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-lg rounded-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 shadow-lg shadow-purple-500/25 flex items-center gap-3"
              >
                {isCreating ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Creating...
                  </>
                ) : (
                  <>
                    Play Now
                    <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </>
                )}
              </button>

              <button
                onClick={() => setShowJoinModal(true)}
                className="px-8 py-4 bg-white/5 hover:bg-white/10 text-white font-semibold text-lg rounded-2xl border border-white/20 hover:border-white/40 transition-all duration-300"
              >
                Join Game
              </button>
            </div>

            {/* Stats */}
            <div className="flex gap-12 pt-8 border-t border-white/10">
              <div>
                <div className="text-3xl font-bold text-white">50K+</div>
                <div className="text-sm text-gray-500">Games Played</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-white">10K+</div>
                <div className="text-sm text-gray-500">Active Players</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-white">99%</div>
                <div className="text-sm text-gray-500">Uptime</div>
              </div>
            </div>
          </div>

          {/* Right side - Chess piece image */}
          <div className="relative flex items-center justify-center lg:justify-end">
            <div className="relative w-[400px] h-[500px] md:w-[500px] md:h-[600px]">
              {/* Glow effect behind the image */}
              <div className="absolute inset-0 bg-gradient-to-tr from-purple-600/30 via-transparent to-indigo-600/30 blur-[80px] rounded-full" />

              {/* Chess piece image */}
              <div className="relative w-full h-full flex items-center justify-center">
                <Image
                  src="/replicate-prediction-gdzf8x7e2srma0ctzsqvppxfj0.png"
                  alt="Chess King Piece"
                  width={500}
                  height={600}
                  className="object-contain drop-shadow-2xl"
                  priority
                />
              </div>

              {/* Floating elements */}
              <div className="absolute top-20 -left-4 px-4 py-2 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 animate-float">
                <span className="text-white text-sm font-medium">♔ Real-time moves</span>
              </div>
              <div className="absolute bottom-32 -right-4 px-4 py-2 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 animate-float-delayed">
                <span className="text-white text-sm font-medium">♕ Free to play</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Join Game Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowJoinModal(false)}
          />
          <div className="relative bg-[#12121a] rounded-3xl p-8 w-full max-w-md border border-white/10 shadow-2xl">
            <button
              onClick={() => setShowJoinModal(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h2 className="text-2xl font-bold text-white mb-2">Join a Game</h2>
            <p className="text-gray-400 mb-6">Enter the Game ID shared by your friend</p>

            <form onSubmit={handleJoinGame} className="space-y-4">
              <input
                type="text"
                value={joinGameId}
                onChange={(e) => setJoinGameId(e.target.value)}
                placeholder="Enter Game ID"
                className="w-full px-4 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-lg"
                autoFocus
              />
              <button
                type="submit"
                disabled={!joinGameId.trim()}
                className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-lg rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Join Game
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Custom animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animate-float-delayed {
          animation: float-delayed 4s ease-in-out infinite;
          animation-delay: 1s;
        }
      `}</style>
    </div>
  );
}
