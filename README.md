
# BriefCase | BriefReady

### Turn ambiguous client requests into clear, actionable project briefs.

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

Built for **CodePulse Hackathon – Round 2**

[Live Demo](https://briefcase-peach.vercel.app/) | [GitHub Repository](https://github.com/hariharand28/BriefCase)

---

## Overview

BriefCase is an AI-powered client requirement analysis 
platform designed to bridge the communication gap between 
clients and project teams.

It transforms unstructured client messages into organized, 
actionable project briefs by identifying requirements, 
highlighting ambiguities, suggesting possible interpretations 
and generating clarification questions.

Instead of making assumptions, teams can clarify expectations 
before beginning development.

## Problem Statement

Client requirements are often incomplete, ambiguous and 
scattered across messages.

This leads to:

- Misunderstood client expectations
- Unclear project scope
- Missing requirements
- Unnecessary communication delays
- Increased development time and rework

BriefCase addresses these challenges by providing an 
intelligent workspace for requirement analysis and 
project clarification.

## Our Solution

BriefCase uses Google Gemini AI to analyze client requests 
and convert them into structured project information.

The platform enables users to review AI-generated insights, 
resolve ambiguities, refine requirements and create 
actionable project briefs while maintaining human control 
over the final decisions.

## Key Features

### AI-Powered Requirement Analysis
- Analyze unstructured client messages.
- Extract important project requirements.
- Convert client requests into structured information.

### Ambiguity Detection
- Identify unclear or incomplete requirements.
- Highlight relevant phrases from the original message.
- Compare possible interpretations.

### Smart Clarification Questions
- Generate relevant follow-up questions.
- Identify information that requires client confirmation.
- Reduce unnecessary assumptions.

### Interactive Project Workspace
- Edit extracted requirements.
- Manage project checklists.
- Review and refine AI-generated suggestions.

### Brief Generation and Export
- Generate structured project briefs.
- Copy briefs to the clipboard.
- Export briefs using Print / PDF.

### Google Integration
- Secure Google authentication through Supabase.
- Open prefilled Gmail messages for client communication.
- Create calendar events through Google Calendar.

### Project History
- Local project history for guest users.
- Cloud-based project history for authenticated users.
- Owner-only database access policies.

### Guest Mode and Fallback
- Explore the application without creating an account.
- Rule-based analysis when the AI service is unavailable.
- Built-in demonstration scenarios.

## How It Works

1. Enter or paste a client request.
2. Analyze the request using Gemini AI.
3. Review extracted requirements and ambiguities.
4. Compare possible interpretations.
5. Review clarification questions.
6. Refine the requirements and project checklist.
7. Generate and export the final project brief.

## System Architecture

```mermaid
flowchart TD
    A[Client Request] --> B[Next.js Workspace]
    B --> C[Server-side Review API]
    C --> D{AI Available?}
    D -->|Yes| E[Google Gemini AI]
    D -->|No| F[Rule-Based Analysis]
    E --> G[Structured Analysis]
    F --> G
    G --> H[Human Review and Refinement]
    H --> I[Final Project Brief]
    H --> J[Project History]
    J --> K[Local Storage - Guest]
    J --> L[Supabase - Signed In]
    I --> M[Copy / PDF]
    I --> N[Gmail / Google Calendar]
```

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack application framework |
| TypeScript | Type-safe application development |
| Google Gemini API | Intelligent requirement analysis |
| Supabase | Authentication and database |
| PostgreSQL | Cloud project storage |
| Google OAuth | User authentication |
| Local Storage | Guest project history |
| Vercel | Application deployment |
| GitHub | Version control |

## Getting Started

### Prerequisites

- Node.js 24
- npm
- Git
- Gemini API key (optional for rule-based mode)
- Supabase project (optional for guest mode)

### 1. Clone the Repository

```bash
git clone https://github.com/hariharand28/BriefCase.git
cd BriefCase
```

### 2. Install Dependencies

```bash
npm ci
```

### 3. Configure Environment Variables

Create a `.env.local` file using `.env.example` 
as a reference.

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_gemini_model
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_key
```

Never commit `.env.local` or private API keys to GitHub.

### 4. Start the Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### 5. Production Build

```bash
npm run build
npm start
```

## Deployment

The application is deployed using Vercel.

To deploy your own instance:

1. Fork or clone this repository.
2. Import the repository into Vercel.
3. Configure the environment variables.
4. Deploy the application.
5. Configure the production redirect URLs in Supabase.

## Security and Privacy

- Server-side Gemini API key management.
- Environment variables for sensitive credentials.
- Supabase Row Level Security for project data.
- Owner-only access to authenticated project history.
- Human verification of AI-generated results.
- Guest project history stored locally.

Use synthetic or redacted client messages when testing 
the AI analysis. Configure API quotas and rate limits 
before operating a public production deployment.

## Innovation and Impact

BriefCase combines intelligent requirement analysis 
with an interactive human-in-the-loop workflow.

Its goal is to:

- Reduce miscommunication between clients and teams.
- Improve requirement clarity.
- Minimize avoidable development rework.
- Accelerate project planning.
- Improve collaboration and decision-making.

## Use Cases

- Software development teams
- Freelance developers
- Project managers
- Digital agencies
- Business analysts
- Startup teams
- Product development teams

## Future Enhancements

- Multi-language requirement analysis
- Document and attachment analysis
- Collaborative team workspaces
- Requirement version tracking
- Jira and Trello integration
- Advanced project estimation
- Requirement conflict detection

## Current Limitations

- AI-generated suggestions require human verification.
- Rule-based fallback has limited English-language analysis.
- Gmail and Google Calendar actions require user confirmation.
- Simultaneous cloud edits follow a last-write-wins approach.

## Hackathon

**Event:** CodePulse Hackathon  
**Round:** Round 2  
**Project:** BriefCase – BriefReady

## Author

**Hariharan D**

GitHub: [@hariharand28](https://github.com/hariharand28)

---

**BriefCase — From unclear requests to confident execution.**

If you find this project useful, consider giving the 
repository a star!
