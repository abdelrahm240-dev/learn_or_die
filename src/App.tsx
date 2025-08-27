import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { useState } from "react";
import { MainGame } from "./components/MainGame";
import { WelcomeScreen } from "./components/WelcomeScreen";

export default function App() {
  const [showWelcome, setShowWelcome] = useState(true);

  return (
    <div className="min-h-screen bg-cover bg-center bg-no-repeat" 
         style={{ backgroundImage: 'url(https://drive.google.com/uc?export=download&id=1iwIK8c_qfaiUqbKk_AU_6CjUv-Q1SQMN)' }}>
      <div className="min-h-screen bg-black bg-opacity-50">
        <Authenticated>
          {showWelcome ? (
            <WelcomeScreen onContinue={() => setShowWelcome(false)} />
          ) : (
            <MainGame />
          )}
        </Authenticated>
        
        <Unauthenticated>
          <div className="min-h-screen flex items-center justify-center p-8">
            <div className="w-full max-w-md mx-auto">
              <div className="text-center mb-8">
                <h1 className="text-6xl font-bold text-white mb-4">
                  Learn or Die <span className="text-blue-400">🛡️</span>
                </h1>
                <p className="text-xl text-gray-300">
                  Master English or face elimination
                </p>
              </div>
              <SignInForm />
            </div>
          </div>
        </Unauthenticated>
      </div>
      <Toaster />
    </div>
  );
}
