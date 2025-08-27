interface WelcomeScreenProps {
  onContinue: () => void;
}

export function WelcomeScreen({ onContinue }: WelcomeScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-8xl font-bold text-white mb-8">
          Welcome to the game
        </h1>
        <h2 className="text-6xl font-bold text-white mb-12">
          Learn or Die <span className="text-blue-400">🛡️</span>
        </h2>
        <button
          onClick={onContinue}
          className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white text-2xl font-bold rounded-lg transition-colors"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
