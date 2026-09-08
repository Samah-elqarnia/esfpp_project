import { useState, useCallback } from 'react';
import { sendChatMessage } from '../services/chatApi';
import { extractLogigrammeContext } from '../utils/logigrammeExtractor';

/**
 * Hook personnalisé pour gérer une session de chat
 * Maintient l'historique et gère l'envoi des messages
 */
export function useChatSession() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = useCallback(async (userMessage) => {
    if (!userMessage || !userMessage.trim()) {
      return;
    }

    setIsLoading(true);
    setError(null);

    const userMsg = {
      role: 'user',
      content: userMessage.trim()
    };

    setMessages(prev => [...prev, userMsg]);

    try {
      const logigrammeContext = extractLogigrammeContext();

      const history = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const response = await sendChatMessage(userMessage, history, logigrammeContext);

      const assistantMsg = {
        role: 'assistant',
        content: response.answer || 'Désolé, je n\'ai pas pu générer de réponse.',
        sources: response.sources || [],
        sessionId: response.sessionId
      };

      setMessages(prev => [...prev, assistantMsg]);

    } catch (err) {
      setError(err.message || 'Une erreur est survenue');

      const errorMsg = {
        role: 'assistant',
        content: '❌ Une erreur est survenue lors du traitement de votre message. Veuillez réessayer.',
        isError: true
      };

      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  }, [messages]);

  const clearHistory = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearHistory
  };
}
