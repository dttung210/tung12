import React from 'react';
import { Message, Sender } from '../types';
import { Bot, User, AlertCircle, FileText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isBot = message.sender === Sender.BOT;

  return (
    <div className={`flex w-full mb-6 ${isBot ? 'justify-start' : 'justify-end'} animate-fadeIn`}>
      <div className={`flex max-w-[90%] md:max-w-[80%] ${isBot ? 'flex-row' : 'flex-row-reverse'} items-start gap-3`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 h-9 w-9 rounded-full flex items-center justify-center shadow-sm ${isBot ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
          {isBot ? <Bot size={20} /> : <User size={20} />}
        </div>

        {/* Message Container */}
        <div className={`flex flex-col ${isBot ? 'items-start' : 'items-end'} w-full`}>
          
          {/* User Attachments */}
          {message.attachments && message.attachments.length > 0 && (
            <div className={`flex flex-wrap gap-2 mb-2 ${isBot ? 'justify-start' : 'justify-end'}`}>
                {message.attachments.map((att, index) => (
                    <div key={index} className="relative group overflow-hidden rounded-lg border border-gray-200 shadow-sm bg-white">
                        {att.mimeType.startsWith('image/') ? (
                            <img 
                                src={att.previewUrl || `data:${att.mimeType};base64,${att.data}`} 
                                alt="User upload" 
                                className="h-32 w-auto object-cover"
                            />
                        ) : (
                            <div className="h-20 w-32 flex flex-col items-center justify-center bg-gray-50 p-2">
                                <FileText className="text-red-500 mb-1" size={24} />
                                <span className="text-[10px] text-gray-600 truncate w-full text-center">{att.fileName || 'Document'}</span>
                            </div>
                        )}
                    </div>
                ))}
            </div>
          )}

          {/* Text Content */}
          {(message.text || message.isError) && (
            <div 
                className={`px-5 py-3.5 rounded-2xl text-sm md:text-base shadow-sm overflow-hidden transition-all ${
                isBot 
                    ? 'bg-white text-gray-800 border border-gray-200 rounded-tl-none shadow-sm' 
                    : 'bg-blue-600 text-white rounded-tr-none shadow-md bg-gradient-to-r from-blue-600 to-blue-500'
                } ${message.isError ? 'bg-red-50 border-red-200 text-red-600' : ''}`}
            >
                {message.isError ? (
                    <div className="flex items-center gap-2">
                        <AlertCircle size={18} />
                        <span>{message.text}</span>
                    </div>
                ) : (
                    <div className={`prose ${isBot ? 'prose-slate' : 'prose-invert'} max-w-none prose-p:my-1 prose-headings:my-2 prose-li:my-0 prose-pre:bg-gray-800 prose-pre:text-gray-100`}>
                    <ReactMarkdown 
                        remarkPlugins={[remarkMath, remarkGfm]}
                        rehypePlugins={[rehypeKatex]}
                        components={{
                        code({node, inline, className, children, ...props}: any) {
                            const match = /language-(\w+)/.exec(className || '')
                            return !inline ? (
                                <div className="relative">
                                    <code className={`${className} block bg-gray-800 text-gray-100 p-2 rounded my-2 overflow-x-auto text-xs sm:text-sm`} {...props}>
                                        {children}
                                    </code>
                                </div>
                            ) : (
                                <code className={`${className} ${isBot ? 'bg-gray-100 text-pink-600 font-bold' : 'bg-blue-700 text-white'} rounded px-1 py-0.5 font-mono text-sm`} {...props}>
                                    {children}
                                </code>
                            )
                        },
                        // Styling for paragraphs to handle math display blocks properly
                        p: ({node, children}) => {
                            return <p className="leading-relaxed whitespace-pre-wrap">{children}</p>
                        }
                        }}
                    >
                        {message.text}
                    </ReactMarkdown>
                    </div>
                )}
            </div>
          )}
          
          <span className="text-[10px] text-gray-400 mt-1 px-1 font-medium opacity-70">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;