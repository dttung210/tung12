import { GoogleGenAI } from "@google/genai";
import { GradeLevel, Attachment } from "../types";
import { DEFAULT_SYSTEM_INSTRUCTION } from "../constants";

const apiKey = process.env.API_KEY;

let aiClient: GoogleGenAI | null = null;

if (apiKey) {
  aiClient = new GoogleGenAI({ apiKey: apiKey });
}

export const sendMessageToGemini = async (
  message: string,
  attachments: Attachment[] | undefined,
  grade: GradeLevel,
  history: { role: string; parts: { text?: string; inlineData?: any }[] }[]
) => {
  if (!aiClient) {
    throw new Error("API Key chưa được cấu hình.");
  }

  // Với các tác vụ Reasoning (Toán học) phức tạp, dùng gemini-2.5-flash (hoặc Pro nếu có thể, nhưng Flash nhanh hơn)
  const modelId = "gemini-2.5-flash"; 
  
  let systemInstruction = DEFAULT_SYSTEM_INSTRUCTION;
  if (grade) {
    systemInstruction += `\n\n[CHẾ ĐỘ: TOÁN LỚP ${grade}]. Hãy giải bài toán bằng kiến thức và phương pháp của Lớp ${grade}.`;
  } else {
    systemInstruction += `\n\n[CHẾ ĐỘ: TOÁN THCS CHUNG].`;
  }

  try {
    // Xây dựng nội dung tin nhắn hiện tại
    const currentParts: any[] = [];
    
    // Thêm text
    if (message) {
      currentParts.push({ text: message });
    }

    // Thêm attachments (ảnh/pdf)
    if (attachments && attachments.length > 0) {
        attachments.forEach(att => {
            currentParts.push({
                inlineData: {
                    mimeType: att.mimeType,
                    data: att.data
                }
            });
        });
    }

    // Nếu không có text và không có ảnh (trường hợp hiếm), thêm text placeholder
    if (currentParts.length === 0) {
        currentParts.push({ text: "Giải giúp mình bài này." });
    }

    // Convert history format
    // Lưu ý: Gemini API yêu cầu history phải clean, không chứa error messages
    const chatHistory = history.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: msg.parts
    }));

    const chat = aiClient.chats.create({
      model: modelId,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.6, // Giảm nhiệt độ để tăng độ chính xác cho Toán
      },
      history: chatHistory,
    });

    // Gửi tin nhắn với đa phương thức (Multimodal)
    // FIX: Sử dụng 'message' thay vì 'content' để đúng với interface của SDK
    const result = await chat.sendMessage({ 
        message: { parts: currentParts }
    });
    
    return result.text;
  } catch (error) {
    console.error("Lỗi khi gọi Gemini API:", error);
    throw error;
  }
};