/**
 * Extrait le contexte du logigramme affiché sur le dashboard
 * pour l'envoyer au chatbot RAG
 */

export function extractLogigrammeContext() {
  try {
    const context = {
      filiere: null,
      periode: null,
      nodes: [],
      edges: []
    };

    const dashboardElement = document.querySelector('[data-dashboard-context]');
    if (dashboardElement) {
      const rawContext = dashboardElement.getAttribute('data-dashboard-context');
      if (rawContext) {
        return JSON.parse(rawContext);
      }
    }

    const matiereCards = document.querySelectorAll('[data-matiere]');
    if (matiereCards.length > 0) {
      context.nodes = Array.from(matiereCards).map((card, index) => {
        const nom = card.getAttribute('data-matiere-nom') || card.textContent.trim();
        const avancementText = card.getAttribute('data-avancement') || '0';
        const avancement = parseInt(avancementText, 10) || 0;

        let statut = 'unknown';
        if (avancement >= 80) statut = 'on_track';
        else if (avancement >= 50) statut = 'in_progress';
        else statut = 'delayed';

        return {
          id: `m${index + 1}`,
          label: nom,
          avancement,
          statut,
          metadata: {
            vhg: card.getAttribute('data-vhg') || null,
            professeur: card.getAttribute('data-professeur') || null
          }
        };
      });
    }

    const filiereSelector = document.querySelector('[data-filiere-selected]');
    if (filiereSelector) {
      context.filiere = filiereSelector.getAttribute('data-filiere-selected') ||
                       filiereSelector.value ||
                       filiereSelector.textContent.trim();
    }

    const periodeSelector = document.querySelector('[data-periode-selected]');
    if (periodeSelector) {
      context.periode = periodeSelector.getAttribute('data-periode-selected') ||
                       periodeSelector.value ||
                       periodeSelector.textContent.trim();
    }

    return context.nodes.length > 0 ? context : null;

  } catch (error) {
    console.error('Erreur lors de l\'extraction du contexte logigramme:', error);
    return null;
  }
}

/**
 * Extrait un snapshot textuel du logigramme pour debug
 */
export function getLogigrammeSnapshot() {
  const context = extractLogigrammeContext();
  if (!context) return "Aucun logigramme actif";

  let snapshot = `Filière: ${context.filiere || 'N/A'}, Période: ${context.periode || 'N/A'}\n\n`;
  snapshot += `Modules (${context.nodes.length}):\n`;

  context.nodes.forEach((node) => {
    snapshot += `- ${node.label}: ${node.avancement}% (${node.statut})\n`;
  });

  return snapshot;
}
