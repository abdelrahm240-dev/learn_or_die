import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

const LEVEL_QUESTIONS = {
  A1: [
    {
      question: "What is your name?",
      options: ["My name is John", "I am fine", "Yes, please", "Thank you"],
      correct: 0,
    },
    {
      question: "Choose the correct article: ___ apple",
      options: ["a", "an", "the", "no article"],
      correct: 1,
    },
  ],
  A2: [
    {
      question: "I ___ to school every day.",
      options: ["go", "goes", "going", "went"],
      correct: 0,
    },
    {
      question: "She ___ her homework yesterday.",
      options: ["do", "does", "did", "done"],
      correct: 2,
    },
  ],
  B1: [
    {
      question: "If I ___ rich, I would travel the world.",
      options: ["am", "was", "were", "be"],
      correct: 2,
    },
    {
      question: "The book ___ by millions of people.",
      options: ["read", "reads", "is read", "reading"],
      correct: 2,
    },
  ],
  B2: [
    {
      question: "Despite ___ hard, he failed the exam.",
      options: ["study", "studying", "studied", "to study"],
      correct: 1,
    },
    {
      question: "The project ___ by next Friday.",
      options: ["will complete", "will be completed", "completes", "completing"],
      correct: 1,
    },
  ],
  C1: [
    {
      question: "Had I known about the meeting, I ___ attended.",
      options: ["would", "would have", "will", "will have"],
      correct: 1,
    },
    {
      question: "The phenomenon is ___ complex to understand easily.",
      options: ["too", "so", "very", "quite"],
      correct: 0,
    },
  ],
  C2: [
    {
      question: "The research findings are ___ with previous studies.",
      options: ["consistent", "persistent", "resistant", "insistent"],
      correct: 0,
    },
    {
      question: "She spoke with such ___ that everyone believed her.",
      options: ["conviction", "convention", "conversion", "conservation"],
      correct: 0,
    },
  ],
};

export function LevelTest() {
  const [currentLevel, setCurrentLevel] = useState<keyof typeof LEVEL_QUESTIONS>("A1");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [testStarted, setTestStarted] = useState(false);

  const updateProfile = useMutation(api.profiles.updateProfile);

  const levels = Object.keys(LEVEL_QUESTIONS) as (keyof typeof LEVEL_QUESTIONS)[];
  const questions = LEVEL_QUESTIONS[currentLevel];

  const handleAnswer = (answerIndex: number) => {
    const newAnswers = [...answers, answerIndex];
    setAnswers(newAnswers);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // Calculate score
      const correctAnswers = newAnswers.filter((answer, index) => 
        answer === questions[index].correct
      ).length;
      
      const percentage = (correctAnswers / questions.length) * 100;
      
      if (percentage >= 70) {
        // Passed this level, try next level if available
        const currentLevelIndex = levels.indexOf(currentLevel);
        if (currentLevelIndex < levels.length - 1) {
          const nextLevel = levels[currentLevelIndex + 1];
          setCurrentLevel(nextLevel);
          setCurrentQuestion(0);
          setAnswers([]);
        } else {
          // Completed all levels
          finishTest(currentLevel);
        }
      } else {
        // Failed this level, assign previous level or current if A1
        const finalLevel = currentLevel === "A1" ? "A1" : levels[levels.indexOf(currentLevel) - 1];
        finishTest(finalLevel);
      }
    }
  };

  const finishTest = async (level: string) => {
    try {
      await updateProfile({ level });
      toast.success(`Your level has been set to ${level}!`);
      setShowResults(true);
    } catch (error) {
      toast.error("Failed to update level");
    }
  };

  const resetTest = () => {
    setCurrentLevel("A1");
    setCurrentQuestion(0);
    setAnswers([]);
    setShowResults(false);
    setTestStarted(false);
  };

  if (!testStarted) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">📝 Level Assessment Test</h1>
          <p className="text-gray-300 mb-6">
            Take this test to determine your English proficiency level. 
            You'll start with A1 questions and progress through higher levels.
          </p>
        </div>

        <div className="bg-black bg-opacity-70 p-8 rounded-xl text-center">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white mb-4">Test Instructions</h2>
            <ul className="text-gray-300 text-left space-y-2">
              <li>• You'll start with A1 level questions</li>
              <li>• Answer at least 70% correctly to advance to the next level</li>
              <li>• The test stops when you can't pass a level</li>
              <li>• Your final level will be set based on your performance</li>
            </ul>
          </div>

          <button
            onClick={() => setTestStarted(true)}
            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white text-xl font-bold rounded-lg"
          >
            Start Test
          </button>
        </div>
      </div>
    );
  }

  if (showResults) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">🎉 Test Complete!</h1>
        </div>

        <div className="bg-black bg-opacity-70 p-8 rounded-xl text-center">
          <div className="text-6xl mb-4">🏆</div>
          <h2 className="text-3xl font-bold text-white mb-4">
            Your Level: {currentLevel}
          </h2>
          <p className="text-gray-300 mb-6">
            Great job! Your English proficiency level has been updated.
          </p>
          
          <button
            onClick={resetTest}
            className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg"
          >
            Take Test Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-white mb-4">📝 Level Test</h1>
        <div className="flex justify-center items-center gap-4 mb-4">
          <span className="text-white">Current Level: <strong>{currentLevel}</strong></span>
          <span className="text-gray-400">
            Question {currentQuestion + 1} of {questions.length}
          </span>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="bg-black bg-opacity-70 p-8 rounded-xl">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-6">
            {questions[currentQuestion].question}
          </h2>
          
          <div className="space-y-4">
            {questions[currentQuestion].options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswer(index)}
                className="w-full p-4 text-left bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors border-2 border-transparent hover:border-blue-500"
              >
                <span className="font-bold mr-3">{String.fromCharCode(65 + index)}.</span>
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
