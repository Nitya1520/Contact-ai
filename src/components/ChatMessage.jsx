import React from 'react';
import { Sparkles, User } from 'lucide-react';
import ContactResultCard from './ContactResultCard';
import MarkdownRenderer from './MarkdownRenderer';

const ChatMessage = ({ message }) => {
  const isAi = message.sender === 'ai';

  return (
    <div className={`flex gap-3 my-4 ${isAi ? 'justify-start' : 'justify-end'} animate-fade-in`}>
      {/* Sender Avatar */}
      {isAi && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-500 to-purple-500 flex items-center justify-center text-white flex-shrink-0 shadow-md">
          <Sparkles className="w-4 h-4" />
        </div>
      )}

      {/* Message content */}
      <div className={`flex flex-col max-w-[75%] ${isAi ? 'items-start' : 'items-end'}`}>
        <div
          className={`p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
            isAi
              ? 'bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200/40 dark:border-slate-800/40 rounded-tl-none'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-none'
          }`}
        >
          {message.isTyping ? (
            /* Typing Indicator */
            <div className="flex gap-1.5 items-center py-1.5 px-1">
              <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-600 typing-dot" />
              <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-600 typing-dot" />
              <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-600 typing-dot" />
            </div>
          ) : (
            <MarkdownRenderer content={message.text} />
          )}
        </div>

        {/* Contact Results if they exist in the message */}
        {message.contacts && message.contacts.length > 0 && (
          <div className="flex flex-col gap-2 mt-2 w-full">
            {message.contacts.map((contact) => (
              <ContactResultCard key={contact.id} contact={contact} />
            ))}
          </div>
        )}

        {/* Timestamp / Status (Optional) */}
        <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 px-1">
          {message.timestamp}
        </span>
      </div>

      {!isAi && (
        <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 flex-shrink-0 shadow-sm border border-slate-300 dark:border-slate-700">
          <User className="w-4 h-4" />
        </div>
      )}
    </div>
  );
};

export default ChatMessage;
