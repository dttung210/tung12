import React, { useState, useRef, useEffect } from 'react';
import { Message, Sender, GradeLevel, Attachment } from './types';
import { sendMessageToGemini } from './services/geminiService';
import MessageBubble from './components/MessageBubble';
import GradeSelector from './components/GradeSelector';
import { Send, Eraser, Sparkles, Paperclip, Image as ImageIcon, X, FileText } from 'lucide-react';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      text: 'Xin chào! Mình là trợ lý AI chuyên giải toán THCS. \n\nBạn có thể chọn lớp (6-9), tải file hoặc **dán ảnh trực tiếp (Ctrl+V)** để mình giải giúp nhé!',
      sender: Sender.BOT,
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, attachments]);

  // Helper chuyển đổi file sang base64
  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
  };

  // Xử lý sự kiện Paste toàn cục (Global Paste)
  useEffect(() => {
    const handleGlobalPaste = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      const newAttachments: Attachment[] = [];
      let hasMedia = false;

      for (let i = 0; i < items.length; i++) {
        // Chỉ xử lý nếu là file (image hoặc pdf)
        if (items[i].kind === 'file') {
          const file = items[i].getAsFile();
          
          if (file && (file.type.startsWith('image/') || file.type === 'application/pdf')) {
            hasMedia = true;
            try {
              const base64Data = await convertFileToBase64(file);
              const cleanBase64 = base64Data.split(',')[1];
              
              // Xác định đuôi file
              let ext = 'png';
              if (file.type === 'application/pdf') ext = 'pdf';
              else if (file.type.includes('jpeg')) ext = 'jpg';
              else if (file.type.includes('webp')) ext = 'webp';

              const isImage = file.type.startsWith('image/');

              newAttachments.push({
                mimeType: file.type,
                data: cleanBase64,
                previewUrl: isImage ? base64Data : undefined,
                fileName: file.name || `Pasted_File_${new Date().getTime()}.${ext}`
              });
            } catch (err) {
              console.error("Lỗi đọc file từ clipboard:", err);
            }
          }
        }
      }

      if (hasMedia && newAttachments.length > 0) {
        e.preventDefault(); // Ngăn chặn hành vi mặc định
        setAttachments(prev => [...prev, ...newAttachments]);
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => {
      window.removeEventListener('paste', handleGlobalPaste);
    };
  }, []);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAttachments: Attachment[] = [];

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const isImage = file.type.startsWith('image/');
        const isPDF = file.type === 'application/pdf';

        if (!isImage && !isPDF) {
            alert("Chỉ hỗ trợ file ảnh (PNG, JPG, WEBP) hoặc PDF.");
            continue;
        }

        try {
            const base64Data = await convertFileToBase64(file);
            const cleanBase64 = base64Data.split(',')[1];
            
            newAttachments.push({
                mimeType: file.type,
                data: cleanBase64,
                previewUrl: isImage ? base64Data : undefined,
                fileName: file.name
            });
        } catch (err) {
            console.error("Lỗi đọc file:", err);
        }
    }

    setAttachments(prev => [...prev, ...newAttachments]);
    e.target.value = ''; // Reset input
  };

  const removeAttachment = (index: number) => {
      setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSendMessage = async () => {
    if ((!inputValue.trim() && attachments.length === 0) || isLoading) return;

    const userText = inputValue.trim();
    const currentAttachments = [...attachments];

    const newMessage: Message = {
      id: Date.now().toString(),
      text: userText,
      sender: Sender.USER,
      timestamp: new Date(),
      attachments: currentAttachments.length > 0 ? currentAttachments : undefined
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputValue('');
    setAttachments([]);
    setIsLoading(true);

    if (inputRef.current) {
        inputRef.current.style.height = 'auto';
    }

    try {
        const history = messages.map(msg => ({
            role: msg.sender === Sender.USER ? 'user' : 'model',
            parts: [
                { text: msg.text }
            ]
        }));

      const responseText = await sendMessageToGemini(userText, currentAttachments, selectedGrade, history);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: responseText || 'Mình không tìm thấy câu trả lời phù hợp.',
        sender: Sender.BOT,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Có lỗi xảy ra khi xử lý yêu cầu (có thể do file quá lớn hoặc lỗi mạng).',
        sender: Sender.BOT,
        timestamp: new Date(),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearChat = () => {
      if (window.confirm("Xóa toàn bộ đoạn chat này?")) {
          setMessages([{
            id: Date.now().toString(),
            text: 'Sẵn sàng! Gửi bài toán tiếp theo đi nào.',
            sender: Sender.BOT,
            timestamp: new Date(),
          }]);
          setAttachments([]);
      }
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <GradeSelector 
        selectedGrade={selectedGrade} 
        onSelect={setSelectedGrade} 
      />

      {/* Main Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth">
        <div className="max-w-4xl mx-auto min-h-full flex flex-col justify-end">
            <div className="flex-1"></div>
            
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          
          {isLoading && (
            <div className="flex w-full mb-6 justify-start animate-fadeIn">
              <div className="flex items-center gap-3">
                 <div className="flex-shrink-0 h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-sm">
                    <Sparkles size={18} className="animate-pulse" />
                 </div>
                 <div className="bg-white px-5 py-4 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm flex gap-1.5 items-center">
                    <span className="text-gray-500 text-sm mr-2 font-medium">Đang suy nghĩ</span>
                    <span className="typing-dot w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                    <span className="typing-dot w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                    <span className="typing-dot w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                 </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area Container */}
      <div className="bg-white border-t border-gray-200 px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-20">
        <div className="max-w-4xl mx-auto">
            
            {/* Attachment Previews */}
            {attachments.length > 0 && (
                <div className="flex gap-3 mb-3 overflow-x-auto py-2 px-1">
                    {attachments.map((att, index) => (
                        <div key={index} className="relative group flex-shrink-0 animate-popIn">
                            <button 
                                onClick={() => removeAttachment(index)}
                                className="absolute -top-2 -right-2 bg-gray-800 text-white rounded-full p-1 shadow-md z-10 hover:bg-red-500 transition-colors"
                            >
                                <X size={12} />
                            </button>
                            <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                                {att.mimeType.startsWith('image/') ? (
                                    <img src={att.previewUrl} alt="preview" className="h-full w-full object-cover" />
                                ) : (
                                    <div className="h-full w-full bg-gray-50 flex flex-col items-center justify-center text-gray-500">
                                        <FileText size={24} />
                                        <span className="text-[8px] truncate w-full text-center px-1 mt-1">{att.fileName}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="flex gap-2 md:gap-4 items-end">
                <button 
                    onClick={handleClearChat}
                    className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors mb-1"
                    title="Xóa hội thoại"
                >
                    <Eraser size={20} />
                </button>

                {/* File Upload Button */}
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-3 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-full transition-colors mb-1 flex-shrink-0"
                    title="Gửi ảnh hoặc PDF"
                >
                    <input 
                        type="file" 
                        multiple 
                        accept="image/*,application/pdf" 
                        className="hidden" 
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                    />
                    {attachments.length > 0 ? <Paperclip size={20} /> : <ImageIcon size={20} />}
                </button>
                
                <div className="flex-1 bg-gray-50 hover:bg-gray-100 focus-within:bg-white border border-gray-200 focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-50/50 rounded-2xl transition-all duration-200 flex items-end">
                    <textarea
                    ref={inputRef}
                    value={inputValue}
                    onChange={(e) => {
                        setInputValue(e.target.value);
                        e.target.style.height = 'auto';
                        e.target.style.height = Math.min(e.target.scrollHeight, 150) + 'px';
                    }}
                    onKeyDown={handleKeyDown}
                    // Removed specific onPaste here to rely on Global Paste
                    placeholder={selectedGrade ? `Toán Lớp ${selectedGrade} (nhập hoặc dán ảnh Ctrl+V)...` : "Nhập đề bài, dán ảnh (Ctrl+V)..."}
                    className="w-full bg-transparent border-none focus:ring-0 p-3.5 max-h-32 min-h-[52px] resize-none text-gray-800 placeholder-gray-400 text-sm md:text-base leading-relaxed"
                    rows={1}
                    />
                </div>

                <button
                    onClick={handleSendMessage}
                    disabled={(!inputValue.trim() && attachments.length === 0) || isLoading}
                    className={`p-3.5 rounded-full flex-shrink-0 transition-all duration-200 mb-1 shadow-sm ${
                    (!inputValue.trim() && attachments.length === 0) || isLoading
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0'
                    }`}
                >
                    <Send size={20} className={isLoading ? 'opacity-0' : 'opacity-100'} />
                    {isLoading && <div className="absolute inset-0 flex items-center justify-center"><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div></div>}
                </button>
            </div>
            <div className="text-center mt-2 hidden sm:block">
                <p className="text-[11px] text-gray-400 font-medium">
                    AI hỗ trợ LaTeX và nhận diện hình ảnh. Hãy kiểm tra lại kết quả trước khi sử dụng.
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default App;