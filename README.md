# 🎓 Système de Gestion Pédagogique ESFPP

![Java](https://img.shields.io/badge/Java-21-orange?logo=java)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5.15-green?logo=springboot)
![React](https://img.shields.io/badge/React-19-blue?logo=react)
![Vite](https://img.shields.io/badge/Vite-8-purple?logo=vite)
![Mistral AI](https://img.shields.io/badge/Mistral%20AI-Powered-red?logo=ai)

Une plateforme complète de gestion pédagogique pour l'**École Supérieure de Formation Pédagogique et Professionnelle (ESFPP)**, incluant un chatbot RAG intelligent alimenté par Mistral AI.

## 📋 Table des matières

- [Aperçu](#-aperçu)
- [Fonctionnalités](#-fonctionnalités)
- [Technologies](#-technologies)
- [Architecture](#-architecture)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Utilisation](#-utilisation)
- [Chatbot RAG](#-chatbot-rag)
- [API Documentation](#-api-documentation)
- [Contribution](#-contribution)
- [Licence](#-licence)

## 🎯 Aperçu

Le système ESFPP est une solution complète de gestion pédagogique qui permet de :

- **Suivre l'avancement académique** des filières et modules
- **Gérer les professeurs, matières et planifications**
- **Visualiser les logigrammes pédagogiques** interactifs
- **Générer des alertes** pour les retards et anomalies
- **Exporter des rapports** en PDF et Excel
- **Interagir avec un chatbot intelligent** pour obtenir des informations contextuelles

## ✨ Fonctionnalités

### 🎯 Gestion Pédagogique

- **Dashboard interactif** avec visualisations en temps réel
- **Logigrammes graphiques** pour suivre les parcours académiques
- **Suivi d'avancement** par filière, module et professeur
- **Système d'alertes** automatique (retards, examens non réalisés)
- **Gestion des utilisateurs** avec rôles et permissions (ADMIN, ENSEIGNANT, ETUDIANT)

### 🤖 Chatbot RAG Intelligent

- **Réponses contextuelles** basées sur les données pédagogiques
- **Extraction automatique du contexte** depuis le dashboard
- **Historique conversationnel** (jusqu'à 6 tours)
- **Retriever structuré** avec requêtes JPA ciblées
- **Powered by Mistral AI** (modèle `open-mistral-7b`)

### 📊 Référentiel

- Gestion des **années académiques**
- Gestion des **filières** et **niveaux**
- Gestion des **matières** et **modules**
- Gestion des **professeurs** et **affectations**
- Gestion des **planifications** et **examens**

### 📤 Export & Import

- **Export PDF** des logigrammes
- **Export Excel** des données pédagogiques
- **Import Excel** des planifications en masse
- **Export multi-professeurs** avec génération ZIP

## 🛠️ Technologies

### Backend

- **Java 21** - Langage de programmation
- **Spring Boot 3.5.15** - Framework web
- **Spring Security** - Authentification JWT
- **Spring Data JPA** - Accès aux données
- **H2 Database** - Base de données en mémoire (dev)
- **Maven** - Gestion des dépendances
- **Lombok** - Réduction du boilerplate
- **Apache POI** - Manipulation Excel

### Frontend

- **React 19** - Bibliothèque UI
- **Vite 8** - Build tool
- **Axios** - Client HTTP
- **Recharts** - Graphiques et visualisations
- **Lucide React** - Icônes
- **React Toastify** - Notifications
- **html2canvas & jsPDF** - Export PDF
- **xlsx** - Export/Import Excel

### IA & APIs

- **Mistral AI** - Large Language Model pour le chatbot
- **REST API** - Communication backend/frontend

## 🏗️ Architecture

```
ESFPP/
├── backend/                    # Application Spring Boot
│   ├── src/main/java/
│   │   └── net/esfpp/backend/
│   │       ├── client/         # Clients API (Mistral AI)
│   │       ├── config/         # Configuration (Security, CORS)
│   │       ├── controller/     # REST Controllers
│   │       ├── dto/            # Data Transfer Objects
│   │       ├── entity/         # Entités JPA
│   │       ├── repository/     # Repositories JPA
│   │       ├── security/       # JWT, UserDetails
│   │       └── service/        # Business Logic
│   └── src/main/resources/
│       └── application.properties
│
├── frontend/                   # Application React
│   ├── src/
│   │   ├── api/               # Services API
│   │   ├── components/        # Composants React
│   │   │   ├── Chat/         # Chatbot Widget
│   │   │   ├── Dashboard/    # Tableau de bord
│   │   │   ├── Header/       # En-tête
│   │   │   ├── Login/        # Authentification
│   │   │   ├── Referentiel/  # Gestion référentiel
│   │   │   ├── Sidebar/      # Navigation
│   │   │   ├── Users/        # Gestion utilisateurs
│   │   │   └── ui/           # Composants UI réutilisables
│   │   ├── context/          # Context API (Auth, Alerts, AcademicYear)
│   │   ├── hooks/            # Hooks personnalisés
│   │   ├── services/         # Services métier
│   │   └── utils/            # Utilitaires
│   └── package.json
│
└── CHATBOT_DEPLOYMENT.md      # Guide de déploiement du chatbot
```

## 🚀 Installation

### Prérequis

- **Java 21** ou supérieur
- **Node.js 22** ou supérieur
- **Maven 3.8+**
- **npm 10+**
- **Clé API Mistral AI** (pour le chatbot)

### 1. Cloner le repository

```bash
git clone https://github.com/votre-org/ESFPP.git
cd ESFPP
```

### 2. Configuration Backend

```bash
cd backend

# Configurer les variables d'environnement
export MISTRAL_API_KEY=your_mistral_api_key_here
export JWT_SECRET=your_secure_jwt_secret_here

# Installer les dépendances et démarrer
./mvnw spring-boot:run
```

Le backend démarre sur **http://localhost:8080**

### 3. Configuration Frontend

```bash
cd frontend

# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm run dev
```

Le frontend démarre sur **http://localhost:5173**

## ⚙️ Configuration

### Variables d'environnement Backend

```bash
# Obligatoire pour le chatbot
MISTRAL_API_KEY=your_mistral_api_key_here

# Sécurité JWT (changez en production !)
JWT_SECRET=your_secure_jwt_secret_here

# Base de données (optionnel, H2 par défaut)
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/esfpp
SPRING_DATASOURCE_USERNAME=esfpp_user
SPRING_DATASOURCE_PASSWORD=secure_password
```

### Configuration `application.properties`

```properties
# Mistral AI
mistral.api.key=${MISTRAL_API_KEY:}
mistral.api.url=https://api.mistral.ai/v1/chat/completions
mistral.model=open-mistral-7b
mistral.max.tokens=4096

# JWT
jwt.secret=${JWT_SECRET}
jwt.expiration=43200000

# H2 Database (dev uniquement)
spring.datasource.url=jdbc:h2:mem:dashboarddb
spring.h2.console.enabled=true
spring.h2.console.path=/h2-console
```

## 💡 Utilisation

### Connexion par défaut

```
Email    : admin@esfpp.ma
Password : admin123
```

### Dashboard

1. Accédez au **Dashboard** après connexion
2. Sélectionnez une **filière** et une **période**
3. Visualisez les **logigrammes** avec l'avancement des modules
4. Consultez les **alertes** en temps réel
5. Exportez en **PDF** ou **Excel**

### Chatbot RAG

1. Cliquez sur le bouton **💬** en bas à droite
2. Posez vos questions :
   - "Quel est l'avancement de la filière GI ?"
   - "Quelles sont les alertes en cours ?"
   - "Montrez-moi les examens à venir"
   - "Quelle est la charge horaire des professeurs ?"
3. Le chatbot analyse le contexte du dashboard et répond de manière contextuelle

### Gestion du référentiel

1. Accédez au menu **Référentiel**
2. Gérez les **Années académiques**
3. Gérez les **Filières** et **Niveaux**
4. Gérez les **Matières** et **Modules**
5. Gérez les **Professeurs**
6. Planifiez les **Enseignements** et **Examens**

## 🤖 Chatbot RAG

Le chatbot utilise une architecture **Retrieval Augmented Generation (RAG)** pour fournir des réponses précises basées sur les données réelles.

### Architecture RAG

```
Question utilisateur
    ↓
┌──────────────────────────────┐
│  ChatOrchestratorService     │
└──────────────────────────────┘
    ↓                      ↓
┌─────────────────┐   ┌──────────────────┐
│ Structured      │   │ Logigramme       │
│ Retriever       │   │ Extractor        │
│ (JPA Queries)   │   │ (DOM Context)    │
└─────────────────┘   └──────────────────┘
    ↓                      ↓
    └──────────┬───────────┘
               ↓
      ┌────────────────┐
      │ Context Merge  │
      │ + History (6)  │
      └────────────────┘
               ↓
      ┌────────────────┐
      │  Mistral AI    │
      │ open-mistral-7b│
      └────────────────┘
               ↓
          Réponse
```

### Retrievers Disponibles

1. **Structured Retriever** (JPA) :
   - Détection de mots-clés
   - Requêtes SQL ciblées
   - 6 méthodes : avancement, alertes, examens, professeurs, filières, matières

2. **Logigramme Retriever** (DOM) :
   - Extraction contexte dashboard
   - Filière/période sélectionnée
   - Modules avec avancement
   - Relations entre modules

3. **Vector Retriever** (À venir) :
   - Recherche sémantique
   - pgvector + embeddings
   - Documents pédagogiques

Pour plus de détails, consultez [CHATBOT_DEPLOYMENT.md](./CHATBOT_DEPLOYMENT.md)

## 📚 API Documentation

### Authentification

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@esfpp.ma",
  "password": "admin123"
}

Response:
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "email": "admin@esfpp.ma",
  "role": "ADMIN"
}
```

### Chatbot

```bash
POST /api/chat
Authorization: Bearer {token}
Content-Type: application/json

{
  "question": "Quel est l'avancement de la filière GI ?",
  "history": [],
  "logigrammeContext": {
    "filiere": "Génie Informatique",
    "periode": "Semestre 1",
    "nodes": [...]
  }
}

Response:
{
  "answer": "L'avancement de la filière GI est...",
  "sources": ["Base de données H2", "Contexte Logigramme"],
  "sessionId": "uuid",
  "success": true
}
```

### Dashboard

```bash
GET /api/dashboard/filiere-logigramme?anneeId={id}&filiereId={id}&periodeId={id}
Authorization: Bearer {token}

Response:
{
  "filiereNom": "Génie Informatique",
  "matieres": [...],
  "avancementGlobal": 75.5
}
```

## 🚧 Roadmap & Développement en Cours

### Sprint Actuel : PoC Chatbot RAG avec pgvector

L'équipe de développement travaille actuellement sur l'implémentation complète du système RAG avec recherche vectorielle.

#### 🛠️ Développeur 1 : Ingénieur DevOps & Data

**Infrastructure et Conteneurisation**

- **Ticket 1.1** : Base de données pgvector
  - Fichiers : `docker-compose.yml`, `infrastructure/init-pgvector.sql`
  - Configurer le conteneur `pgvector/pgvector:pg15`
  - Script SQL d'initialisation pour activer l'extension

- **Ticket 1.2** : Conteneurisation (Dockerfiles)
  - Fichiers : `backend/Dockerfile`, `embeddings-service/Dockerfile`, `.dockerignore`
  - Build isolé pour backend Java et microservice Python

- **Ticket 1.3** : Réseau et Variables d'Environnement
  - Fichiers : `.env`, `.env.example`
  - Sécurisation des accès (URL BDD, ports)

- **Ticket 1.4** : Pipeline CI/CD
  - Fichiers : `.github/workflows/main.yml`
  - Automatisation Maven/Gradle et tests sur GitHub Actions

#### 🧠 Développeur 2 : Ingénieur Backend & IA

**Pôle Sémantique & Vectoriel**

- **Ticket 2.1** : Service d'Embeddings (Microservice Python)
  - Fichiers : `embeddings-service/main.py`, `embeddings-service/requirements.txt`
  - API FastAPI avec modèle `paraphrase-multilingual-MiniLM`
  - Génération de vecteurs pour la recherche sémantique

- **Ticket 2.2** : Entités Vectorielles (Spring Boot)
  - Fichiers : `backend/pom.xml`, `backend/.../entity/Chunk.java`, `backend/.../config/DataInitializer.java`
  - Ajout de `hibernate-vector`
  - Entité `Chunk` avec colonne `vector(384)`
  - Script de peuplement des règles pédagogiques

- **Ticket 2.3** : Vector Retriever (Spring Boot)
  - Fichiers : `backend/.../repository/VectorRepository.java`, `backend/.../service/VectorRetrieverService.java`
  - Requête native PostgreSQL avec opérateur `<=>` pour recherche vectorielle
  - Intégration dans l'orchestrateur RAG

#### 🎨 Développeur 3 : Full-Stack (Frontend & Backend Chat)

**Interface Chatbot & Orchestration** ✅ **COMPLÉTÉ**

- **Ticket 3.1** : Endpoint REST & Structured Retriever ✅
  - `ChatController.java`, `StructuredRetrieverService.java`, DTOs
  - Endpoint `/api/chat` avec authentification JWT
  - 6 méthodes JPA pour requêtes contextuelles

- **Ticket 3.2** : Orchestrateur & Client Mistral AI ✅
  - `ChatOrchestratorService.java`, `ClaudeApiClient.java`
  - Merge des contextes (structured + logigramme)
  - Historique conversationnel (6 tours max)

- **Ticket 3.3** : Interface ChatWidget ✅
  - `ChatWidget.jsx`, `ChatWidget.css`, `useChatSession.js`
  - Bouton flottant + fenêtre conversationnelle
  - Suggestions et gestion d'erreurs

- **Ticket 3.4** : Extraction Contexte Logigramme ✅
  - `logigrammeExtractor.js`, `chatApi.js`
  - Parsing DOM avec data-attributes
  - Intégration dans le hook de session

### Architecture RAG Complète (À venir)

```
Question utilisateur
    ↓
┌──────────────────────────────────┐
│  ChatOrchestratorService         │
└──────────────────────────────────┘
    ↓            ↓            ↓
┌─────────┐  ┌────────┐  ┌──────────┐
│Structured│  │ Vector │  │Logigramme│
│Retriever │  │Retriever│  │Extractor │
│  (JPA)   │  │(pgvector)│  │  (DOM)  │
└─────────┘  └────────┘  └──────────┘
    ↓            ↓            ↓
    └────────────┴────────────┘
               ↓
      ┌────────────────┐
      │ Context Merge  │
      │ + History (6)  │
      └────────────────┘
               ↓
      ┌────────────────┐
      │  Mistral AI    │
      │ open-mistral-7b│
      └────────────────┘
               ↓
          Réponse
```

## 🤝 Contribution

Les contributions sont les bienvenues ! Pour contribuer :

1. **Fork** le projet
2. Créez une branche feature (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'feat: add AmazingFeature'`)
4. Pushez vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une **Pull Request**

### Conventions de commit

```
feat: nouvelle fonctionnalité
fix: correction de bug
docs: documentation
refactor: refactoring
test: ajout de tests
chore: tâches de maintenance
```

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](./LICENSE) pour plus de détails.

## 👥 Équipe

- **Samah El Qarnia** - Développeur Principal
- **ESFPP** - Client

## 📞 Support

Pour toute question ou support :

- 📧 Email : contact@esfpp.ma
- 🌐 Site web : https://esfpp.ma
- 📚 Documentation : [CHATBOT_DEPLOYMENT.md](./CHATBOT_DEPLOYMENT.md)

---

<p align="center">
  Développé avec ❤️ par l'équipe ESFPP
</p>
