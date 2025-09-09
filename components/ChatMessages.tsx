
import React from 'react';
import type { ChatMessage } from '../types';

interface ChatMessagesProps {
  messages: ChatMessage[];
}

const ModelIcon = () => (
    <div className="w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center font-bold text-white flex-shrink-0">
        AI
    </div>
);

const UserIcon = () => (
    <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center flex-shrink-0">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-300" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
        </svg>
    </div>
);


const MessageBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const isUser = message.role === 'user';
  const bubbleClasses = isUser
    ? 'bg-blue-600 text-white self-end'
    : 'bg-gray-700 text-gray-200 self-start';
  
  const formattedText = message.text.split('\n').map((line, index) => (
    <span key={index}>{line}<br/></span>
  ));

  return (
    <div className={`flex items-start gap-3 my-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
       {isUser ? <UserIcon /> : <ModelIcon />}
      <div className={`max-w-xl lg:max-w-2xl px-4 py-3 rounded-2xl shadow-md ${bubbleClasses}`}>
        {message.image && (
          <img src={message.image} alt="User upload" className="rounded-lg mb-2 max-h-64" />
        )}
        <p className="text-sm md:text-base whitespace-pre-wrap">{formattedText}</p>
      </div>
    </div>
  );
};


export const ChatMessages = React.forwardRef<HTMLDivElement, ChatMessagesProps>(({ messages }, ref) => {
    return (
        <main ref={ref} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
            {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <p className="text-lg">Start a conversation</p>
                    <p>Send a message or upload an image to begin.</p>
                </div>
            ) : (
                messages.map(msg => <MessageBubble key={msg.id} message={msg} />)
            )}
        </main>
    );
});
