# Changelog

All notable changes to ESPRIT Procedure Hub will be documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.0.0/)

## [Unreleased]

### Added
- Full monorepo bootstrap (npm workspaces)
- Express API with TypeScript strict mode
- MongoDB models: User, Department, Procedure, ProcedureInstance, DocumentTemplate,
  Internship, Event, RoomResource, FinancialRecord, Notification, Message, Conversation,
  AIConversation, AuditLog
- JWT auth with refresh tokens (httpOnly cookies)
- TOTP 2FA (mandatory for admin/director/admin_manager)
- RBAC middleware (`requireRole`, `requireSelfOrRole`)
- Full procedure engine: create, publish, initiate, advance, decision branches
- 15 seeded procedures including the flagship "Fraude à l'examen" with 7-step decision tree
- 5 departments, 1 admin, 1 director, 2 admin managers, 3 pedagogical managers, 5 teachers,
  20 students, 10 parents, 5 suppliers — all seeded with `Esprit2026!`
- Socket.io real-time notifications
- BullMQ + Nodemailer async email queue
- AI assistant: Grok (primary) + OpenAI (fallback), RAG via MongoDB text search,
  question classifier, off-topic refusal in FR/AR/EN, rate limiting
- React 18 frontend with Vite + TypeScript
- TailwindCSS with ESPRIT Red (#C8102E) theme + dark mode
- Sidebar navigation (role-aware), Topbar, Auth layout (split screen)
- Pages: Login, Dashboard, Procedures catalog, Instances (list + detail with timeline),
  Internships, Events, Finance, Profile, Admin Users, Admin Departments, Analytics
- AI chat panel (slide-over, streaming, suggestions, source citations, feedback)
- i18next multilingual (FR default, AR with RTL, EN)
- Shared components: ProcedureCard, StatusBadge, RoleBadge, KpiCard, TimelineItem, EspritLogo
- Recharts analytics dashboard
- docker-compose.yml (dev) + docker-compose.prod.yml
- GitHub Actions CI (lint → test → build → deploy)
- Jest + Supertest: auth integration tests, token unit tests
- Comprehensive README with setup, env vars, architecture, API reference
