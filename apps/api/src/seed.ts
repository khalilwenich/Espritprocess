/**
 * ⚠️  DEVELOPMENT SEED SCRIPT — DO NOT RUN IN PRODUCTION
 * All seeded passwords are: Esprit2026!
 */
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import './config';
import { connectDB } from './config/database';
import { User } from './modules/users/user.model';
import { Department } from './modules/departments/department.model';
import { Procedure } from './modules/procedures/procedure.model';
import { Internship } from './modules/internships/internship.model';
import { Event } from './modules/events/event.model';
import { FinancialRecord } from './modules/finance/financialRecord.model';
import { logger } from './utils/logger';

const DEFAULT_PASSWORD = 'Esprit2026!';
const BCRYPT_ROUNDS = 10;

async function seed() {
  await connectDB();
  logger.warn('⚠️  Clearing existing data...');

  await Promise.all([
    User.deleteMany({}),
    Department.deleteMany({}),
    Procedure.deleteMany({}),
    Internship.deleteMany({}),
    Event.deleteMany({}),
    FinancialRecord.deleteMany({}),
  ]);

  const hashedPwd = await bcrypt.hash(DEFAULT_PASSWORD, BCRYPT_ROUNDS);

  // ── Departments ──────────────────────────────────────────────────────────
  const [hr, log, intern, adm, fin] = await Department.insertMany([
    { name: 'Ressources Humaines', code: 'HR', description: 'Gestion du personnel et des recrutements' },
    { name: 'Logistique & Événements', code: 'LOG', description: 'Organisation des événements et gestion des ressources' },
    { name: 'Stages & Carrières', code: 'INT', description: 'Gestion des stages étudiants et relations entreprises' },
    { name: 'Administration Académique', code: 'ADM', description: 'Inscriptions, notes, discipline et gestion académique' },
    { name: 'Finance & Comptabilité', code: 'FIN', description: 'Facturation, paiements et suivi budgétaire' },
  ]);

  // ── Users ────────────────────────────────────────────────────────────────
  const admin = await User.create({
    email: 'admin@esprit.tn', password: hashedPwd, firstName: 'Super', lastName: 'Admin',
    role: 'admin', preferredLanguage: 'fr', emailVerified: true, twoFactorEnabled: false,
    phone: '+21612345678',
  });

  const director = await User.create({
    email: 'directeur@esprit.tn', password: hashedPwd, firstName: 'Mohamed', lastName: 'Directeur',
    role: 'director', department: adm._id, preferredLanguage: 'fr', emailVerified: true,
    phone: '+21698765432',
  });

  const [adminMgr1, adminMgr2] = await User.insertMany([
    { email: 'mgr.adm@esprit.tn', password: hashedPwd, firstName: 'Sonia', lastName: 'Administrat', role: 'admin_manager', department: adm._id, preferredLanguage: 'fr', emailVerified: true, phone: '+21622334455' },
    { email: 'mgr.fin@esprit.tn', password: hashedPwd, firstName: 'Khaled', lastName: 'Finance', role: 'admin_manager', department: fin._id, preferredLanguage: 'fr', emailVerified: true, phone: '+21633445566' },
  ]);

  const [pedMgr1, _pedMgr2, _pedMgr3] = await User.insertMany([
    { email: 'responsable.stages@esprit.tn', password: hashedPwd, firstName: 'Lamine', lastName: 'Chouaieb', role: 'pedagogical_manager', department: intern._id, preferredLanguage: 'fr', emailVerified: true, phone: '+21644556677' },
    { email: 'responsable.4eme@esprit.tn', password: hashedPwd, firstName: 'Fatma', lastName: 'Mansouri', role: 'pedagogical_manager', department: adm._id, preferredLanguage: 'fr', emailVerified: true, phone: '+21655667788' },
    { email: 'responsable.3eme@esprit.tn', password: hashedPwd, firstName: 'Youssef', lastName: 'Trabelsi', role: 'pedagogical_manager', department: adm._id, preferredLanguage: 'fr', emailVerified: true, phone: '+21666778899' },
  ]);

  const teachers = await User.insertMany([
    { email: 'prof.ben.ali@esprit.tn', password: hashedPwd, firstName: 'Bilel', lastName: 'Ben Ali', role: 'teacher', department: adm._id, preferredLanguage: 'fr', emailVerified: true, phone: '+21677889900' },
    { email: 'prof.chaabane@esprit.tn', password: hashedPwd, firstName: 'Manel', lastName: 'Chaabane', role: 'teacher', department: adm._id, preferredLanguage: 'fr', emailVerified: true, phone: '+21688990011' },
    { email: 'prof.karray@esprit.tn', password: hashedPwd, firstName: 'Nizar', lastName: 'Karray', role: 'teacher', department: adm._id, preferredLanguage: 'fr', emailVerified: true, phone: '+21699001122' },
    { email: 'prof.zouari@esprit.tn', password: hashedPwd, firstName: 'Ines', lastName: 'Zouari', role: 'teacher', department: adm._id, preferredLanguage: 'fr', emailVerified: true, phone: '+21611002233' },
    { email: 'prof.hamdi@esprit.tn', password: hashedPwd, firstName: 'Tarek', lastName: 'Hamdi', role: 'teacher', department: adm._id, preferredLanguage: 'fr', emailVerified: true, phone: '+21622003344' },
  ]);

  const students = await User.insertMany(
    Array.from({ length: 20 }, (_, i) => ({
      email: `etudiant${i + 1}@esprit.tn`,
      password: hashedPwd,
      firstName: ['Ahmed', 'Sara', 'Mohamed', 'Aya', 'Khalil', 'Nour', 'Rami', 'Safa', 'Oussama', 'Mariam', 'Islem', 'Adam', 'Yosra', 'Anis', 'Dhouha', 'Firas', 'Wiem', 'Bassem', 'Cyrine', 'Haythem'][i],
      lastName: ['Ben Salah', 'Mejri', 'Gharbi', 'Bouzid', 'Hammami', 'Guitouni', 'Sfar', 'Dridi', 'Kaabi', 'Slim', 'Ferchichi', 'Ayed', 'Oueslati', 'Jlassi', 'Nasr', 'Belhadj', 'Mbarek', 'Haddad', 'Tlili', 'Bouaziz'][i],
      role: 'student',
      studentId: `ESP${2021 + (i % 4)}-${(1000 + i).toString()}`,
      department: adm._id,
      preferredLanguage: i % 3 === 0 ? 'ar' : 'fr',
      emailVerified: true,
      phone: `+216${(20000000 + i).toString()}`,
    }))
  );

  const _parents = await User.insertMany(
    Array.from({ length: 10 }, (_, i) => ({
      email: `parent${i + 1}@gmail.com`,
      password: hashedPwd,
      firstName: `Parent${i + 1}`,
      lastName: students[i * 2].lastName,
      role: 'parent',
      preferredLanguage: 'fr',
      emailVerified: true,
      phone: `+216${(30000000 + i).toString()}`,
      parentOf: [students[i * 2]._id],
    }))
  );

  const suppliers = await User.insertMany([
    { email: 'contact@techsolutions.tn', password: hashedPwd, firstName: 'Sofiane', lastName: 'Boubaker', role: 'supplier', preferredLanguage: 'fr', emailVerified: true, phone: '+21622111222', supplierProfile: { companyName: 'TechSolutions TN', fiscalId: '1234567/A/P/000', contactInfo: '+216 22 111 222' } },
    { email: 'rh@infotek.tn', password: hashedPwd, firstName: 'Amira', lastName: 'Sghaier', role: 'supplier', preferredLanguage: 'fr', emailVerified: true, phone: '+21633222333', supplierProfile: { companyName: 'InfoTek Tunisie', fiscalId: '2345678/B/M/000', contactInfo: '+216 33 222 333' } },
    { email: 'stages@vermeg.com', password: hashedPwd, firstName: 'Karim', lastName: 'Souissi', role: 'supplier', preferredLanguage: 'fr', emailVerified: true, phone: '+21644333444', supplierProfile: { companyName: 'Vermeg', fiscalId: '3456789/C/A/000', contactInfo: '+216 44 333 444' } },
    { email: 'internship@telnet.tn', password: hashedPwd, firstName: 'Leila', lastName: 'Belhaj', role: 'supplier', preferredLanguage: 'fr', emailVerified: true, phone: '+21655444555', supplierProfile: { companyName: 'Telnet Holding', fiscalId: '4567890/D/B/000', contactInfo: '+216 55 444 555' } },
    { email: 'rh@onetech.tn', password: hashedPwd, firstName: 'Samir', lastName: 'Ghannouchi', role: 'supplier', preferredLanguage: 'fr', emailVerified: true, phone: '+21666555666', supplierProfile: { companyName: 'OneTech', fiscalId: '5678901/E/C/000', contactInfo: '+216 66 555 666' } },
  ]);

  // Update departments heads
  await Department.findByIdAndUpdate(hr._id, { head: adminMgr1._id });
  await Department.findByIdAndUpdate(log._id, { head: adminMgr1._id });
  await Department.findByIdAndUpdate(intern._id, { head: pedMgr1._id });
  await Department.findByIdAndUpdate(adm._id, { head: director._id });
  await Department.findByIdAndUpdate(fin._id, { head: adminMgr2._id });

  // ── Procedures ───────────────────────────────────────────────────────────
  await Procedure.insertMany([
    {
      title: "Procédure de fraude à l'examen",
      slug: 'fraude-examen',
      department: adm._id,
      category: 'discipline',
      description: "Procédure à suivre lorsqu'un étudiant est surpris en train de tricher lors d'un examen. Couvre la constatation, le rapport, la convocation et la sanction.",
      applicableRoles: ['teacher', 'pedagogical_manager', 'admin_manager', 'director'],
      status: 'published',
      publishedBy: admin._id,
      publishedAt: new Date(),
      version: 1,
      tags: ['discipline', 'examen', 'fraude', 'triche'],
      legalReferences: ["Règlement intérieur ESPRIT Art. 45", "Code de l'éducation tunisien Art. 12"],
      steps: [
        {
          order: 1,
          title: "Constatation de la fraude",
          description: "Le surveillant constate la fraude et confisque les pièces à conviction (antisèche, téléphone, copie d'examen d'un autre étudiant, etc.).",
          actorRole: 'teacher',
          actionType: 'form_fill',
          formSchema: {
            fields: [
              { name: 'examTitle', label: "Intitulé de l'examen", type: 'text', required: true },
              { name: 'examDate', label: "Date de l'examen", type: 'date', required: true },
              { name: 'room', label: 'Salle', type: 'text', required: true },
              { name: 'caughtRedhanded', label: 'Flagrant délit', type: 'boolean', required: true },
              { name: 'evidenceDescription', label: 'Description des pièces à conviction', type: 'textarea', required: true },
              { name: 'witnesses', label: 'Témoins présents', type: 'text', required: false },
            ]
          },
          slaHours: 2,
        },
        {
          order: 2,
          title: "Décision : Flagrant délit ?",
          description: "Le responsable pédagogique décide si la fraude est établie en flagrant délit ou contestée.",
          actorRole: 'pedagogical_manager',
          actionType: 'decision',
          decisionBranches: [
            { condition: 'Flagrant délit confirmé', nextStepOrder: 3, label: 'Oui — Flagrant délit' },
            { condition: 'Fraude contestée ou partielle', nextStepOrder: 5, label: 'Non — Enquête requise' },
          ],
          slaHours: 24,
        },
        {
          order: 3,
          title: "Génération du PV de fraude",
          description: "Génération automatique du Procès-Verbal de fraude signé électroniquement par le responsable pédagogique.",
          actorRole: 'pedagogical_manager',
          actionType: 'document_upload',
          requiredAttachments: ["PV de fraude signé"],
          slaHours: 48,
        },
        {
          order: 4,
          title: "Convocation et sanction — Flagrant délit",
          description: "L'étudiant est convoqué devant le conseil de discipline. La note 0 est automatiquement attribuée à l'examen concerné.",
          actorRole: 'director',
          actionType: 'approval',
          formSchema: {
            fields: [
              { name: 'sanction', label: 'Sanction appliquée', type: 'select', options: ['Zéro à l\'examen', 'Avertissement', 'Blâme', 'Exclusion temporaire', 'Exclusion définitive'], required: true },
              { name: 'additionalNotes', label: 'Observations', type: 'textarea', required: false },
            ]
          },
          slaHours: 72,
        },
        {
          order: 5,
          title: "Collecte des témoignages",
          description: "En cas de fraude contestée, le responsable pédagogique collecte les témoignages des surveillants et témoins présents.",
          actorRole: 'pedagogical_manager',
          actionType: 'document_upload',
          requiredAttachments: ["Témoignages écrits des surveillants", "Rapport complémentaire"],
          slaHours: 72,
        },
        {
          order: 6,
          title: "Délibération et décision finale",
          description: "Le conseil de discipline délibère sur la base des témoignages collectés et rend sa décision.",
          actorRole: 'director',
          actionType: 'approval',
          formSchema: {
            fields: [
              { name: 'decision', label: 'Décision du conseil', type: 'select', options: ['Non-lieu', 'Avertissement', 'Blâme', 'Zéro à l\'examen', 'Exclusion temporaire'], required: true },
              { name: 'motif', label: 'Motif de la décision', type: 'textarea', required: true },
            ]
          },
          slaHours: 96,
        },
        {
          order: 7,
          title: "Notification de la décision",
          description: "L'étudiant et ses parents (s'il est mineur) sont notifiés de la décision par courrier officiel.",
          actorRole: 'admin_manager',
          actionType: 'notification',
          slaHours: 24,
        },
      ],
    },
    {
      title: "Demande de congé — Personnel",
      slug: 'demande-conge-personnel',
      department: hr._id,
      category: 'rh',
      description: "Procédure de demande de congé annuel, maladie ou exceptionnel pour le personnel ESPRIT.",
      applicableRoles: ['teacher', 'admin_manager', 'pedagogical_manager'],
      status: 'published',
      publishedBy: admin._id,
      publishedAt: new Date(),
      version: 1,
      tags: ['congé', 'rh', 'personnel'],
      steps: [
        { order: 1, title: 'Soumission de la demande', actorRole: 'teacher', actionType: 'form_fill', description: 'Remplir le formulaire de demande de congé avec les dates et le motif.', formSchema: { fields: [{ name: 'type', label: 'Type de congé', type: 'select', options: ['Annuel', 'Maladie', 'Exceptionnel'], required: true }, { name: 'startDate', label: 'Date de début', type: 'date', required: true }, { name: 'endDate', label: 'Date de fin', type: 'date', required: true }, { name: 'reason', label: 'Motif', type: 'textarea', required: false }] }, slaHours: 48 },
        { order: 2, title: 'Validation RH', actorRole: 'admin_manager', actionType: 'approval', description: 'Le responsable RH valide ou rejette la demande.', slaHours: 48 },
        { order: 3, title: 'Notification', actorRole: 'admin_manager', actionType: 'notification', description: 'Le demandeur est informé de la décision.', slaHours: 4 },
      ],
      legalReferences: ["Code du travail tunisien Art. 117"],
    },
    {
      title: "Inscription / Réinscription",
      slug: 'inscription-reinscription',
      department: adm._id,
      category: 'enrollment',
      description: "Procédure d'inscription ou de réinscription d'un étudiant pour l'année académique.",
      applicableRoles: ['student'],
      status: 'published',
      publishedBy: admin._id,
      publishedAt: new Date(),
      version: 1,
      tags: ['inscription', 'étudiant', 'scolarité'],
      steps: [
        { order: 1, title: 'Dépôt du dossier', actorRole: 'student', actionType: 'document_upload', description: 'Déposer les pièces justificatives requises.', requiredAttachments: ["CIN ou Passeport", "Relevé de notes", "Photo d'identité", "Reçu de paiement"], slaHours: 72 },
        { order: 2, title: 'Vérification du dossier', actorRole: 'admin_manager', actionType: 'approval', description: "L'administration vérifie les documents et valide le dossier.", slaHours: 48 },
        { order: 3, title: "Confirmation d'inscription", actorRole: 'admin_manager', actionType: 'notification', description: "L'étudiant reçoit sa confirmation et sa carte étudiant.", slaHours: 24 },
      ],
    },
    {
      title: "Demande de convention de stage",
      slug: 'convention-stage',
      department: intern._id,
      category: 'internship',
      description: "Procédure pour obtenir une convention de stage tripartite ESPRIT/Entreprise/Étudiant.",
      applicableRoles: ['student'],
      status: 'published',
      publishedBy: admin._id,
      publishedAt: new Date(),
      version: 1,
      tags: ['stage', 'convention', 'entreprise'],
      steps: [
        { order: 1, title: "Soumission de l'offre de stage", actorRole: 'student', actionType: 'form_fill', description: "L'étudiant soumet les informations sur l'entreprise et le poste.", slaHours: 48 },
        { order: 2, title: "Validation pédagogique", actorRole: 'pedagogical_manager', actionType: 'approval', description: "Le responsable des stages valide l'adéquation avec le programme.", slaHours: 48 },
        { order: 3, title: "Génération de la convention", actorRole: 'pedagogical_manager', actionType: 'document_upload', description: "La convention tripartite est générée et envoyée à l'entreprise.", requiredAttachments: ["Convention signée par l'entreprise"], slaHours: 72 },
        { order: 4, title: "Signature finale", actorRole: 'director', actionType: 'approval', description: "Le directeur signe la convention.", slaHours: 24 },
      ],
    },
    {
      title: "Demande de certificat de scolarité",
      slug: 'certificat-scolarite',
      department: adm._id,
      category: 'documents',
      description: "Obtenir un certificat officiel de scolarité pour l'année académique en cours.",
      applicableRoles: ['student'],
      status: 'published',
      publishedBy: admin._id,
      publishedAt: new Date(),
      version: 1,
      tags: ['certificat', 'scolarité', 'document'],
      steps: [
        { order: 1, title: 'Demande en ligne', actorRole: 'student', actionType: 'form_fill', description: 'Remplir la demande en ligne avec le motif.', slaHours: 24 },
        { order: 2, title: 'Génération et remise', actorRole: 'admin_manager', actionType: 'document_upload', description: "L'administration génère et remet le certificat.", slaHours: 24 },
      ],
    },
    {
      title: "Réservation de salle",
      slug: 'reservation-salle',
      department: log._id,
      category: 'logistics',
      description: "Réserver une salle ou un équipement pour un événement ou une activité.",
      applicableRoles: ['teacher', 'pedagogical_manager', 'admin_manager'],
      status: 'published',
      publishedBy: admin._id,
      publishedAt: new Date(),
      version: 1,
      tags: ['salle', 'réservation', 'logistique'],
      steps: [
        { order: 1, title: 'Demande de réservation', actorRole: 'teacher', actionType: 'form_fill', description: 'Remplir le formulaire de réservation.', slaHours: 24 },
        { order: 2, title: 'Confirmation logistique', actorRole: 'admin_manager', actionType: 'approval', description: 'Le responsable logistique confirme la disponibilité.', slaHours: 24 },
      ],
    },
    {
      title: "Signalement d'absence injustifiée",
      slug: 'absence-injustifiee',
      department: adm._id,
      category: 'discipline',
      description: "Signalement et suivi d'un étudiant avec absences répétées non justifiées.",
      applicableRoles: ['teacher', 'pedagogical_manager'],
      status: 'published',
      publishedBy: admin._id,
      publishedAt: new Date(),
      version: 1,
      tags: ['absence', 'discipline', 'étudiant'],
      steps: [
        { order: 1, title: 'Signalement', actorRole: 'teacher', actionType: 'form_fill', description: "Le professeur signale les absences de l'étudiant.", slaHours: 24 },
        { order: 2, title: 'Convocation étudiant', actorRole: 'pedagogical_manager', actionType: 'notification', description: "Le responsable convoque l'étudiant.", slaHours: 48 },
        { order: 3, title: 'Entretien et suivi', actorRole: 'pedagogical_manager', actionType: 'approval', description: 'Entretien et décision sur les mesures à prendre.', slaHours: 72 },
      ],
    },
    {
      title: "Traitement d'une facture fournisseur",
      slug: 'facture-fournisseur',
      department: fin._id,
      category: 'finance',
      description: "Processus de réception, vérification et paiement d'une facture fournisseur.",
      applicableRoles: ['supplier'],
      status: 'published',
      publishedBy: admin._id,
      publishedAt: new Date(),
      version: 1,
      tags: ['facture', 'fournisseur', 'paiement'],
      steps: [
        { order: 1, title: 'Dépôt de la facture', actorRole: 'supplier', actionType: 'document_upload', description: 'Le fournisseur dépose sa facture.', requiredAttachments: ["Facture originale", "Bon de livraison ou PV de prestation"], slaHours: 72 },
        { order: 2, title: 'Vérification', actorRole: 'admin_manager', actionType: 'approval', description: 'La finance vérifie la facture.', slaHours: 48 },
        { order: 3, title: 'Ordonnancement du paiement', actorRole: 'director', actionType: 'approval', description: 'Le directeur approuve le paiement.', slaHours: 48 },
        { order: 4, title: 'Notification de paiement', actorRole: 'admin_manager', actionType: 'notification', description: 'Le fournisseur est notifié du virement.', slaHours: 24 },
      ],
    },
    {
      title: "Recrutement — Appel à candidatures",
      slug: 'recrutement-appel-candidatures',
      department: hr._id,
      category: 'rh',
      description: "Publication et gestion d'un appel à candidatures pour un poste ouvert.",
      applicableRoles: ['admin', 'director'],
      status: 'published',
      publishedBy: admin._id,
      publishedAt: new Date(),
      version: 1,
      tags: ['recrutement', 'rh', 'emploi'],
      steps: [
        { order: 1, title: 'Création de la fiche de poste', actorRole: 'admin_manager', actionType: 'form_fill', description: 'Rédiger la description du poste.', slaHours: 48 },
        { order: 2, title: 'Validation direction', actorRole: 'director', actionType: 'approval', description: 'La direction valide la fiche de poste.', slaHours: 48 },
        { order: 3, title: 'Publication et collecte des candidatures', actorRole: 'admin_manager', actionType: 'notification', description: 'Publication sur les canaux ESPRIT.', slaHours: 240 },
        { order: 4, title: 'Sélection et entretiens', actorRole: 'admin_manager', actionType: 'approval', description: 'Sélection des candidats et organisation des entretiens.', slaHours: 480 },
        { order: 5, title: 'Décision finale', actorRole: 'director', actionType: 'approval', description: 'Décision de recrutement.', slaHours: 48 },
      ],
    },
    {
      title: "Organisation d'un événement",
      slug: 'organisation-evenement',
      department: log._id,
      category: 'events',
      description: "Procédure complète d'organisation d'un événement académique ou culturel à ESPRIT.",
      applicableRoles: ['teacher', 'pedagogical_manager', 'admin_manager'],
      status: 'published',
      publishedBy: admin._id,
      publishedAt: new Date(),
      version: 1,
      tags: ['événement', 'logistique', 'organisation'],
      steps: [
        { order: 1, title: "Proposition d'événement", actorRole: 'teacher', actionType: 'form_fill', description: 'Soumettre la proposition avec objectifs, public cible et budget estimé.', slaHours: 72 },
        { order: 2, title: "Validation logistique", actorRole: 'admin_manager', actionType: 'approval', description: 'Vérification disponibilité des ressources.', slaHours: 48 },
        { order: 3, title: "Validation direction", actorRole: 'director', actionType: 'approval', description: 'Accord de la direction.', slaHours: 24 },
        { order: 4, title: "Exécution", actorRole: 'admin_manager', actionType: 'notification', description: 'Événement organisé.', slaHours: 720 },
        { order: 5, title: "Rapport post-événement", actorRole: 'teacher', actionType: 'document_upload', description: 'Rapport bilan de l\'événement.', slaHours: 168 },
      ],
    },
    {
      title: "Demande de relevé de notes",
      slug: 'releve-notes',
      department: adm._id,
      category: 'documents',
      description: "Procédure pour obtenir un relevé de notes officiel et certifié.",
      applicableRoles: ['student'],
      status: 'published',
      publishedBy: admin._id,
      publishedAt: new Date(),
      version: 1,
      tags: ['notes', 'document', 'relevé'],
      steps: [
        { order: 1, title: 'Demande en ligne', actorRole: 'student', actionType: 'form_fill', description: 'Soumettre la demande avec l\'année académique concernée.', slaHours: 24 },
        { order: 2, title: 'Génération et remise', actorRole: 'admin_manager', actionType: 'document_upload', description: 'Le relevé de notes est généré et mis à disposition.', slaHours: 48 },
      ],
    },
    {
      title: "Demande de report d'examen",
      slug: 'report-examen',
      department: adm._id,
      category: 'enrollment',
      description: "Procédure pour demander un report d'examen pour motif médical ou exceptionnel.",
      applicableRoles: ['student'],
      status: 'published',
      publishedBy: admin._id,
      publishedAt: new Date(),
      version: 1,
      tags: ['examen', 'report', 'médical'],
      steps: [
        { order: 1, title: 'Dépôt de la demande', actorRole: 'student', actionType: 'document_upload', description: 'Soumettre la demande avec justificatif médical.', requiredAttachments: ["Certificat médical", "Justificatif"], slaHours: 24 },
        { order: 2, title: 'Instruction médicale', actorRole: 'pedagogical_manager', actionType: 'approval', description: 'Analyse du dossier médical.', slaHours: 24 },
        { order: 3, title: 'Décision', actorRole: 'director', actionType: 'approval', description: 'Décision finale.', slaHours: 24 },
        { order: 4, title: 'Notification', actorRole: 'admin_manager', actionType: 'notification', description: "L'étudiant est informé.", slaHours: 4 },
      ],
    },
    {
      title: "Règlement d'un différend entre étudiant et professeur",
      slug: 'differend-etudiant-professeur',
      department: adm._id,
      category: 'discipline',
      description: "Procédure de médiation et résolution d'un différend académique.",
      applicableRoles: ['student', 'teacher'],
      status: 'published',
      publishedBy: admin._id,
      publishedAt: new Date(),
      version: 1,
      tags: ['médiation', 'discipline', 'conflit'],
      steps: [
        { order: 1, title: 'Déclaration du différend', actorRole: 'student', actionType: 'form_fill', description: 'Description écrite du différend.', slaHours: 48 },
        { order: 2, title: 'Réponse du professeur', actorRole: 'teacher', actionType: 'form_fill', description: 'Le professeur répond par écrit.', slaHours: 48 },
        { order: 3, title: 'Médiation', actorRole: 'pedagogical_manager', actionType: 'approval', description: 'Entretien de médiation.', slaHours: 72 },
        { order: 4, title: 'Décision', actorRole: 'director', actionType: 'approval', description: 'Décision définitive.', slaHours: 48 },
      ],
    },
    {
      title: "Demande de bourse ou aide financière",
      slug: 'aide-financiere',
      department: fin._id,
      category: 'finance',
      description: "Demande d'aide financière ou de facilité de paiement pour les frais de scolarité.",
      applicableRoles: ['student', 'parent'],
      status: 'published',
      publishedBy: admin._id,
      publishedAt: new Date(),
      version: 1,
      tags: ['bourse', 'aide', 'finance', 'paiement'],
      steps: [
        { order: 1, title: 'Soumission du dossier', actorRole: 'student', actionType: 'document_upload', description: 'Déposer le dossier avec justificatifs financiers.', requiredAttachments: ["Attestation de revenu parental", "Demande écrite motivée"], slaHours: 72 },
        { order: 2, title: 'Étude du dossier', actorRole: 'admin_manager', actionType: 'approval', description: 'La finance étudie le dossier.', slaHours: 120 },
        { order: 3, title: 'Décision direction', actorRole: 'director', actionType: 'approval', description: 'Accord ou refus de la direction.', slaHours: 72 },
        { order: 4, title: 'Notification', actorRole: 'admin_manager', actionType: 'notification', description: 'La décision est communiquée.', slaHours: 24 },
      ],
    },
    {
      title: "Évaluation mi-parcours stage",
      slug: 'evaluation-mi-parcours',
      department: intern._id,
      category: 'internship',
      description: "Processus d'évaluation à mi-parcours du stage par le superviseur en entreprise et le responsable pédagogique.",
      applicableRoles: ['student', 'supplier', 'teacher'],
      status: 'published',
      publishedBy: admin._id,
      publishedAt: new Date(),
      version: 1,
      tags: ['stage', 'évaluation', 'mi-parcours'],
      steps: [
        { order: 1, title: 'Rapport étudiant', actorRole: 'student', actionType: 'document_upload', description: "L'étudiant soumet son rapport mi-parcours.", requiredAttachments: ["Rapport de mi-parcours"], slaHours: 24 },
        { order: 2, title: 'Évaluation entreprise', actorRole: 'supplier', actionType: 'form_fill', description: 'Le superviseur en entreprise évalue l\'étudiant.', slaHours: 72 },
        { order: 3, title: 'Évaluation pédagogique', actorRole: 'teacher', actionType: 'form_fill', description: 'Le tuteur pédagogique valide.', slaHours: 48 },
      ],
    },
  ]);

  // ── Internships ──────────────────────────────────────────────────────────
  const _internships = await Internship.insertMany(
    Array.from({ length: 10 }, (_, i) => ({
      student: students[i]._id,
      company: suppliers[i % 5]._id,
      title: ['Développement Web Full Stack', 'DevOps et CI/CD', 'Data Engineering', 'Mobile Flutter', 'Cybersécurité', 'Cloud AWS', 'IA & Machine Learning', 'Développement Backend Node.js', 'Frontend React', 'Embedded Systems'][i],
      description: 'Stage de fin d\'études dans le domaine de l\'informatique.',
      startDate: new Date('2026-07-01'),
      endDate: new Date('2026-09-30'),
      type: i % 3 === 0 ? 'final_project' : i % 3 === 1 ? 'summer' : 'mandatory',
      status: ['proposed', 'pending_validation', 'active', 'completed', 'active'][i % 5],
      pedagogicalSupervisor: teachers[i % 5]._id,
      companySupervisor: {
        name: `Superviseur ${i + 1}`,
        email: `superviseur${i + 1}@entreprise.tn`,
        phone: `+216${(40000000 + i).toString()}`,
        position: 'Chef de projet',
      },
    }))
  );

  // ── Events ───────────────────────────────────────────────────────────────
  await Event.insertMany([
    { title: 'Journée Portes Ouvertes ESPRIT 2026', description: 'Découvrez nos formations et rencontrez nos équipes.', type: 'conference', startDate: new Date('2026-06-15'), endDate: new Date('2026-06-15'), location: 'Campus ESPRIT, Ariana', capacity: 500, organizer: adminMgr1._id, status: 'planned' },
    { title: 'Hackathon ESPRIT Tech 2026', description: 'Compétition de développement sur 48h.', type: 'workshop', startDate: new Date('2026-05-20'), endDate: new Date('2026-05-22'), location: 'Amphithéâtre ESPRIT', capacity: 200, organizer: pedMgr1._id, status: 'open_registration' },
    { title: 'Cérémonie de remise des diplômes', description: 'Remise des diplômes de la promotion 2026.', type: 'graduation', startDate: new Date('2026-07-10'), endDate: new Date('2026-07-10'), location: 'Grand Auditorium', capacity: 1000, organizer: director._id, status: 'planned' },
    { title: 'Forum Entreprises ESPRIT', description: 'Rencontre entre étudiants et recruteurs.', type: 'conference', startDate: new Date('2026-04-25'), endDate: new Date('2026-04-26'), location: 'Hall Principal', capacity: 300, organizer: pedMgr1._id, status: 'completed' },
    { title: 'Tournoi de Football Inter-classes', description: 'Compétition sportive annuelle.', type: 'sports', startDate: new Date('2026-05-10'), endDate: new Date('2026-05-10'), location: 'Terrain de sport ESPRIT', capacity: 150, organizer: adminMgr1._id, status: 'open_registration' },
  ]);

  // ── Financial Records ────────────────────────────────────────────────────
  await FinancialRecord.insertMany(
    students.slice(0, 10).flatMap((s, i) => [
      {
        user: s._id,
        type: 'tuition',
        amount: 3200,
        currency: 'TND',
        status: i % 3 === 0 ? 'pending' : i % 3 === 1 ? 'paid' : 'overdue',
        dueDate: new Date('2026-09-30'),
        paidAt: i % 3 === 1 ? new Date('2026-09-15') : undefined,
        reference: `TUI-ESP-${2026}-${(s.studentId ?? `S${i}`).replace('/', '-')}`,
        description: 'Frais de scolarité 2025-2026',
      },
    ])
  );

  logger.info('✅ Seed completed!');
  logger.info(`   Admin:     admin@esprit.tn / Esprit2026!`);
  logger.info(`   Director:  directeur@esprit.tn / Esprit2026!`);
  logger.info(`   Student:   etudiant1@esprit.tn / Esprit2026!`);
  logger.info(`   Supplier:  contact@techsolutions.tn / Esprit2026!`);
  logger.warn('⚠️  Change all passwords before going to production!');

  await mongoose.disconnect();
}

seed().catch((err) => {
  logger.error('Seed failed:', err);
  process.exit(1);
});
