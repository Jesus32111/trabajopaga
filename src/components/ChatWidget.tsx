import { useState, useEffect, useRef } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import './ChatWidget.css';

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ text: string; sender: 'user' | 'bot' }[]>([
    { text: '¡Hola! 👋 Soy tu asistente laboral. Cuéntame en qué te puedo ayudar hoy.', sender: 'bot' }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatBoxRef = useRef<HTMLDivElement>(null);

  // CRÍTICO: Clave de API hardcodeada según tu solicitud.
  // En un entorno de producción, se recomienda encarecidamente usar variables de entorno o un servicio de gestión de secretos.
  const API_KEY = 'AIzaSyD-QphuQjOpaya-r4PHfm-gs8N-okVqun4';

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const appendMessage = (text: string, sender: 'user' | 'bot') => {
    setMessages((prevMessages) => [...prevMessages, { text, sender }]);
  };

  const sendMessage = async () => {
    const text = userInput.trim();
    if (!text || isLoading) return;

    appendMessage(text, 'user');
    setUserInput('');
    setIsLoading(true);
    appendMessage('Escribiendo...', 'bot'); // Mensaje de carga

    try {
      const genAI = new GoogleGenerativeAI(API_KEY);
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

      // Detección básica de intención laboral
      const keywords = ['trabajo', 'empleo', 'currículum', 'cv', 'postular', 'entrevista', 'buscar trabajo', 'linkedin'];
      const isJobRelated = keywords.some((k) => text.toLowerCase().includes(k));

      let prompt;
      if (isJobRelated) {
        prompt = `
Eres un asesor laboral empático y profesional.
Da consejos prácticos para mejorar la búsqueda de empleo, entrevistas, currículum y LinkedIn.
Responde de manera concisa y útil.

Usuario: ${text}
Respuesta:`;
      } else {
        prompt = `
Eres un chatbot amable.
Si el usuario no pide ayuda laboral, dile que tu especialidad es dar consejos para conseguir trabajo.
Responde de manera concisa y útil.

Usuario: ${text}
Respuesta:`;
      }

      const result = await model.generateContent(prompt);
      const response = result.response.text();

      setMessages((prevMessages) => prevMessages.filter((msg) => msg.text !== 'Escribiendo...')); // Eliminar mensaje de carga
      appendMessage(response, 'bot');
    } catch (err) {
      console.error('Error al comunicarse con Gemini AI:', err);
      setMessages((prevMessages) => prevMessages.filter((msg) => msg.text !== 'Escribiendo...')); // Eliminar mensaje de carga
      appendMessage('⚠️ Ocurrió un error al procesar tu mensaje. Inténtalo de nuevo más tarde.', 'bot');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="chat-widget-container">
      <div className={`chat-window ${isOpen ? 'open' : ''}`}>
        <div className="chat-header">
          <h3>🤖 Asistente Laboral IA</h3>
          <button onClick={toggleChat} className="close-chat-btn">&times;</button>
        </div>
        <div className="chat-box" id="chatBox" ref={chatBoxRef}>
          {messages.map((msg, index) => (
            <div key={index} className={`message ${msg.sender === 'user' ? 'user-msg' : 'bot-msg'}`}>
              {msg.text}
            </div>
          ))}
        </div>
        <div className="chat-input">
          <textarea
            id="userInput"
            rows={1}
            placeholder="Escribe tu mensaje..."
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
          ></textarea>
          <button id="sendBtn" onClick={sendMessage} disabled={isLoading}>
            Enviar
          </button>
        </div>
      </div>
      <button onClick={toggleChat} className="chat-bubble">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="32" height="32">
          <path d="M12 2C6.486 2 2 5.589 2 10c0 2.908 1.897 5.515 5 6.934V22l5.34-4.005C17.044 17.587 22 14.258 22 10c0-4.411-4.486-8-10-8zm0 14h-.051c-1.262.022-4.132 1.231-4.949 1.867V16.58c.021-.016.042-.032.063-.048.005-.004.01-.007.015-.011A7.95 7.95 0 0 1 4 10c0-3.309 3.589-6 8-6s8 2.691 8 6-3.589 6-8 6z"/>
          <path d="M9.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm5 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/>
        </svg>
      </button>
    </div>
  );
}
