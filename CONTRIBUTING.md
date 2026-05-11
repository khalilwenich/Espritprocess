# Contributing to ESPRIT Procedure Hub

## Développement local

1. Forkez le dépôt
2. Créez une branche : `git checkout -b feature/ma-fonctionnalite`
3. Committez vos changements : `git commit -m "feat: ajouter ma fonctionnalité"`
4. Poussez la branche : `git push origin feature/ma-fonctionnalite`
5. Ouvrez une Pull Request

## Conventions

### Commits
Suivez [Conventional Commits](https://www.conventionalcommits.org/) :

- `feat:` Nouvelle fonctionnalité
- `fix:` Correction de bug
- `refactor:` Refactoring sans changement fonctionnel
- `docs:` Documentation uniquement
- `test:` Ajout ou modification de tests
- `chore:` Tâches de maintenance (deps, CI, config)

### Code

- TypeScript strict mode — zero `any` non justifié
- Zod pour toute validation d'entrée (serveur)
- React Hook Form + Zod côté client
- Toutes les chaînes user-facing dans `locales/{fr,ar,en}.json`
- Pas de commentaires sauf si le POURQUOI est non-évident
- Toast sur chaque action utilisateur (succès/erreur)
- Dialog de confirmation pour les actions destructives

### Tests

- Tests unitaires pour tous les services
- Tests d'intégration pour tous les endpoints API
- Couverture minimale : 70% sur les modules cœur

### Branches

- `main` — Production, protégée
- `develop` — Intégration continue
- `feature/*` — Nouvelles fonctionnalités
- `fix/*` — Corrections de bugs
- `hotfix/*` — Correctifs urgents sur main

## Questions ?

Ouvrez une issue GitHub.
