import api from './api';

const chatBase = '/chat';

/**
 * Envoie une question au chatbot RAG
 * @param {string} question - La question de l'utilisateur
 * @param {Array} history - L'historique de la conversation
 * @param {Object} logigrammeContext - Le contexte du logigramme affiché
 * @returns {Promise<Object>} La réponse du chatbot
 */
export async function sendChatMessage(question, history = [], logigrammeContext = null) {
  try {
    const response = await api.request(chatBase, {
      method: 'POST',
      body: {
        question,
        history,
        logigrammeContext
      }
    });

    return response;
  } catch (error) {
    console.error('Erreur lors de l\'envoi du message:', error);
    throw error;
  }
}

/**
 * Vérifie la santé de l'API Chat
 */
export async function checkChatHealth() {
  try {
    const response = await api.request(`${chatBase}/health`, { method: 'GET' });
    return response;
  } catch (error) {
    console.error('Erreur lors de la vérification de la santé:', error);
    return null;
  }
}

export default {
  sendChatMessage,
  checkChatHealth
};
