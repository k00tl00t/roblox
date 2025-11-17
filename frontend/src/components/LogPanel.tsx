import { useEffect, useRef } from 'react';
import { Message } from '../types';

interface Props {
  messages: Message[];
  onClear?: () => void;
}

function LogPanel({ messages, onClear }: Props) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="h-48 bg-gray-900 border-t border-gray-700 flex flex-col">
      <div className="p-2 bg-gray-800 border-b border-gray-700 flex items-center justify-between">
        <h3 className="font-bold">Conversation Log</h3>
        {onClear && messages.length > 0 && (
          <button
            onClick={onClear}
            className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 rounded transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.length === 0 ? (
          <div className="text-gray-500 text-center py-4">
            No messages yet. Start the agents to see them communicate!
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className="bg-gray-800 rounded p-2 hover:bg-gray-700 transition-colors"
            >
              <div className="flex items-center gap-2 text-sm mb-1">
                <span className="text-gray-500">
                  {formatTime(message.created_at)}
                </span>
                <span className="font-bold text-blue-400">
                  {message.speaker_name || 'Unknown'}
                </span>
                {message.target_name && (
                  <>
                    <span className="text-gray-500">→</span>
                    <span className="font-bold text-green-400">
                      {message.target_name}
                    </span>
                  </>
                )}
              </div>
              <div className="text-white">{message.content}</div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}

export default LogPanel;
