
import React from 'react';

interface ChatHeaderProps {
  isTtsEnabled: boolean;
  onToggleTts: () => void;
}

const SpeakerOnIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
  </svg>
);

const SpeakerOffIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6.375a1.5 1.5 0 1 0-3 0V12a1.5 1.5 0 0 0 3 0V5.625Zm3.75 0a1.5 1.5 0 1 0-3 0V12a1.5 1.5 0 0 0 3 0V5.625Zm3.75 0a1.5 1.5 0 1 0-3 0V12a1.5 1.5 0 0 0 3 0V5.625Zm3.75 0a1.5 1.5 0 1 0-3 0V12a1.5 1.5 0 0 0 3 0V5.625Z" />
    </svg>
);


export const ChatHeader: React.FC<ChatHeaderProps> = ({ isTtsEnabled, onToggleTts }) => {
  return (
    <header className="bg-gray-800 p-4 shadow-md flex justify-between items-center z-10 border-b border-gray-700">
      <h1 className="text-xl font-bold text-cyan-400">AI Voice Chat</h1>
      <button
        onClick={onToggleTts}
        className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 transition-colors duration-200 ${
          isTtsEnabled
            ? 'bg-cyan-500 hover:bg-cyan-600 text-white'
            : 'bg-gray-600 hover:bg-gray-500 text-gray-200'
        }`}
        aria-label={isTtsEnabled ? 'Disable text-to-speech' : 'Enable text-to-speech'}
      >
        {isTtsEnabled ? <SpeakerOnIcon className="w-5 h-5" /> : <SpeakerOffIcon className="w-5 h-5" />}
        <span>{isTtsEnabled ? 'Reading Aloud' : 'Play Now'}</span>
      </button>
    </header>
  );
};
