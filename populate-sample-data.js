const { Client } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.POSTGRES_DB_PROD || process.env.DB_NAME || 'eventhub',
  user: process.env.POSTGRES_USER_PROD || process.env.DB_USER || 'eventhub_user',
  password: process.env.POSTGRES_PASSWORD_PROD || process.env.DB_PASSWORD || 'eventhub_password',
};

// Create PostgreSQL client
const client = new Client(dbConfig);

// Sample events data
const sampleEvents = [
  {
    title: 'Team Building Accrobranche',
    description: 'Une journée d\'aventure en pleine nature pour renforcer la cohésion d\'équipe. Venez défier vos collègues dans les arbres !',
    date: '2025-12-15',
    time: '09:00:00',
    endDate: '2025-12-15',
    endTime: '17:00:00',
    location: 'Forêt de Fontainebleau, 77300 Fontainebleau',
    organizer: 'Jean Dupont',
    participants: 12,
    maxParticipants: 20,
    minParticipants: 8,
    budget: 1500.00,
    status: 'confirmed',
    votes: 42,
    category: 'Sport',
    image: '🌲',
    registrationDeadline: '2025-12-01',
    waitlistEnabled: true,
    allowPlusOnes: false,
    departmentRestriction: '',
    prerequisites: 'Tenue de sport, chaussures de marche',
    difficulty: 3,
    dressCode: 'Sportswear',
    transportProvided: true,
    accommodationProvided: false,
    mealsIncluded: 'Déjeuner sur place',
    insuranceProvided: true,
    contactEmergency: '06 12 34 56 78',
    pricePerParticipant: 75.00,
    depositRequired: 20.00,
    paymentMethods: '["Carte bancaire", "Chèque"]',
    cancellationPolicy: 'Remboursement possible jusqu\'à 7 jours avant l\'événement',
    additionalFees: '',
    eventType: 'Team Building',
    recurrencePattern: '',
    externalPartners: 'Accrobranche Adventure',
    createdBy: 'Jean Dupont',
    approvedBy: 'Sarah Martin',
    approvedAt: '2025-11-01 10:30:00'
  },
  {
    title: 'Soirée Karaoké',
    description: 'Détendez-vous et laissez libre cours à votre talent vocal lors d\'une soirée karaoké conviviale !',
    date: '2025-11-22',
    time: '19:00:00',
    endDate: '2025-11-22',
    endTime: '23:00:00',
    location: 'Salle de loisirs, 123 Avenue des Champs-Élysées, 75008 Paris',
    organizer: 'Sarah Martin',
    participants: 25,
    maxParticipants: 30,
    minParticipants: 10,
    budget: 300.00,
    status: 'confirmed',
    votes: 38,
    category: 'Loisirs',
    image: '🎤',
    registrationDeadline: '2025-11-20',
    waitlistEnabled: true,
    allowPlusOnes: true,
    departmentRestriction: '',
    prerequisites: 'Aucun',
    difficulty: 1,
    dressCode: 'Décontracté',
    transportProvided: false,
    accommodationProvided: false,
    mealsIncluded: 'Boissons et snacks',
    insuranceProvided: false,
    contactEmergency: '06 98 76 54 32',
    pricePerParticipant: 12.00,
    depositRequired: 0.00,
    paymentMethods: '["Espèces", "Carte bancaire"]',
    cancellationPolicy: 'Pas de remboursement après 48h',
    additionalFees: '',
    eventType: 'Soirée',
    recurrencePattern: 'monthly',
    externalPartners: '',
    createdBy: 'Sarah Martin',
    approvedBy: 'Jean Dupont',
    approvedAt: '2025-11-05 14:15:00'
  },
  {
    title: 'Escape Game',
    description: 'Testez votre esprit d\'équipe et votre logique dans un escape game palpitant !',
    date: '2025-12-05',
    time: '14:00:00',
    endDate: '2025-12-05',
    endTime: '16:00:00',
    location: 'Escape Room Paris, 45 Rue de Rivoli, 75004 Paris',
    organizer: 'Thomas Dubois',
    participants: 16,
    maxParticipants: 20,
    minParticipants: 4,
    budget: 400.00,
    status: 'confirmed',
    votes: 31,
    category: 'Jeux',
    image: '🗝️',
    registrationDeadline: '2025-12-01',
    waitlistEnabled: false,
    allowPlusOnes: false,
    departmentRestriction: '',
    prerequisites: 'Aucun',
    difficulty: 2,
    dressCode: 'Décontracté',
    transportProvided: false,
    accommodationProvided: false,
    mealsIncluded: '',
    insuranceProvided: false,
    contactEmergency: '06 11 22 33 44',
    pricePerParticipant: 25.00,
    depositRequired: 0.00,
    paymentMethods: '["Carte bancaire"]',
    cancellationPolicy: 'Remboursement possible jusqu\'à 3 jours avant l\'événement',
    additionalFees: '',
    eventType: 'Jeux',
    recurrencePattern: '',
    externalPartners: 'Escape Room Paris',
    createdBy: 'Thomas Dubois',
    approvedBy: 'Sarah Martin',
    approvedAt: '2025-11-10 09:45:00'
  },
  {
    title: 'Formation Leadership',
    description: 'Développez vos compétences de leadership et d\'animation d\'équipe avec nos experts !',
    date: '2026-01-15',
    time: '09:00:00',
    endDate: '2026-01-16',
    endTime: '17:00:00',
    location: 'Centre de Formation, 789 Boulevard Saint-Germain, 75006 Paris',
    organizer: 'Sarah Martin',
    participants: 0,
    maxParticipants: 25,
    minParticipants: 10,
    budget: 2500.00,
    status: 'planned',
    votes: 22,
    category: 'Formation',
    image: '🎓',
    registrationDeadline: '2025-12-31',
    waitlistEnabled: true,
    allowPlusOnes: false,
    departmentRestriction: 'Management',
    prerequisites: 'Expérience en management d\'équipe',
    difficulty: 4,
    dressCode: 'Business',
    transportProvided: true,
    accommodationProvided: true,
    mealsIncluded: 'Petit-déjeuner, déjeuner et dîner',
    insuranceProvided: true,
    contactEmergency: '06 98 76 54 32',
    pricePerParticipant: 0.00,
    depositRequired: 0.00,
    paymentMethods: '["Entreprise"]',
    cancellationPolicy: 'Remboursement possible jusqu\'à 14 jours avant l\'événement',
    additionalFees: '',
    eventType: 'Formation',
    recurrencePattern: 'yearly',
    externalPartners: 'Leadership Academy',
    createdBy: 'Sarah Martin',
    approvedBy: 'Jean Dupont',
    approvedAt: '2025-11-12 11:20:00'
  },
  {
    title: 'Tournoi de Football',
    description: 'Participez à un tournoi de football amical entre collègues !',
    date: '2026-05-20',
    time: '10:00:00',
    endDate: '2026-05-20',
    endTime: '18:00:00',
    location: 'Stade Municipal, 123 Avenue du Stade, 75016 Paris',
    organizer: 'Jean Dupont',
    participants: 0,
    maxParticipants: 40,
    minParticipants: 16,
    budget: 800.00,
    status: 'planned',
    votes: 56,
    category: 'Sport',
    image: '⚽',
    registrationDeadline: '2026-05-10',
    waitlistEnabled: true,
    allowPlusOnes: false,
    departmentRestriction: '',
    prerequisites: 'Tenue de sport, chaussures de football',
    difficulty: 2,
    dressCode: 'Sportswear',
    transportProvided: false,
    accommodationProvided: false,
    mealsIncluded: 'Boissons et collations',
    insuranceProvided: true,
    contactEmergency: '06 12 34 56 78',
    pricePerParticipant: 20.00,
    depositRequired: 10.00,
    paymentMethods: '["Carte bancaire", "Chèque"]',
    cancellationPolicy: 'Remboursement possible jusqu\'à 7 jours avant l\'événement',
    additionalFees: '',
    eventType: 'Sport',
    recurrencePattern: 'yearly',
    externalPartners: '',
    createdBy: 'Jean Dupont',
    approvedBy: 'Sarah Martin',
    approvedAt: '2025-11-15 13:45:00'
  }
];

// Sample proposals data
const sampleProposals = [
  {
    title: 'Weekend Ski Alpes',
    description: 'Un weekend de ski dans les Alpes pour détendre l\'équipe après une période de forte activité.',
    justification: 'Après une période de forte activité, l\'équipe a besoin de se détendre et de renforcer ses liens.',
    estimatedBudget: 3000.00,
    proposedDates: '["2026-02-12", "2026-02-14"]',
    targetParticipants: 20,
    suggestedVendors: '["Alpine Ski Resort", "Mountain Lodge"]',
    attachments: '["ski_trip_plan.pdf"]',
    submittedBy: 'Jean Dupont',
    anonymous: false,
    private: false,
    votesCount: 15,
    status: 'submitted'
  },
  {
    title: 'Atelier Photographie',
    description: 'Un atelier pour découvrir les bases de la photographie avec un photographe professionnel.',
    justification: 'Beaucoup d\'employés s\'intéressent à la photographie et cela pourrait être un excellent moyen de développement personnel.',
    estimatedBudget: 500.00,
    proposedDates: '["2026-03-15"]',
    targetParticipants: 15,
    suggestedVendors: '["Photo Art Studio"]',
    attachments: '["photography_workshop.pdf"]',
    submittedBy: 'Thomas Dubois',
    anonymous: false,
    private: false,
    votesCount: 28,
    status: 'submitted'
  },
  {
    title: 'Conférence IA et Futur du Travail',
    description: 'Une conférence sur l\'impact de l\'IA sur le monde du travail et comment s\'y préparer.',
    justification: 'L\'IA va transformer notre secteur d\'activité, il est important de se préparer à ces changements.',
    estimatedBudget: 1500.00,
    proposedDates: '["2026-04-20"]',
    targetParticipants: 50,
    suggestedVendors: '["Tech Conference Center"]',
    attachments: '["ai_conference.pdf"]',
    submittedBy: 'Sarah Martin',
    anonymous: false,
    private: false,
    votesCount: 42,
    status: 'submitted'
  }
];

// Connect to database and insert sample data
client.connect()
  .then(() => {
    console.log('Connected to the PostgreSQL database.');
    
    // Clear existing data
    return client.query('DELETE FROM events')
      .then(() => client.query('DELETE FROM proposals'))
      .then(() => console.log('Cleared existing events and proposals.'));
  })
  .then(() => {
    // Insert sample events
    console.log('Inserting sample events...');
    
    const insertPromises = sampleEvents.map(event => {
      const insertEventQuery = `
        INSERT INTO events (
          title, description, date, time, enddate, endtime, location, organizer,
          participants, maxparticipants, minparticipants, budget, status, votes, category, image,
          registrationdeadline, waitlistenabled, allowplusones, departmentrestriction,
          prerequisites, difficulty, dresscode, transportprovided, accommodationprovided,
          mealsincluded, insuranceprovided, contactemergency, priceperparticipant,
          depositrequired, paymentmethods, cancellationpolicy, additionalfees,
          eventtype, recurrencepattern, externalpartners, createdby, approvedby, approvedat
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19,
                  $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39)
      `;
      
      const values = [
        event.title, event.description, event.date, event.time, event.endDate, event.endTime, event.location, event.organizer,
        event.participants, event.maxParticipants, event.minParticipants, event.budget, event.status, event.votes, event.category, event.image,
        event.registrationDeadline, event.waitlistEnabled, event.allowPlusOnes, event.departmentRestriction,
        event.prerequisites, event.difficulty, event.dressCode, event.transportProvided, event.accommodationProvided,
        event.mealsIncluded, event.insuranceProvided, event.contactEmergency, event.pricePerParticipant,
        event.depositRequired, event.paymentMethods, event.cancellationPolicy, event.additionalFees,
        event.eventType, event.recurrencePattern, event.externalPartners, event.createdBy, event.approvedBy, event.approvedAt
      ];
      
      return client.query(insertEventQuery, values)
        .then(() => console.log(`Event "${event.title}" inserted successfully.`))
        .catch(err => console.error(`Error inserting event "${event.title}":`, err.message));
    });
    
    return Promise.all(insertPromises);
  })
  .then(() => {
    // Insert sample proposals
    console.log('Inserting sample proposals...');
    
    const insertPromises = sampleProposals.map(proposal => {
      const insertProposalQuery = `
        INSERT INTO proposals (
          title, description, justification, estimatedbudget, proposeddates,
          targetparticipants, suggestedvendors, attachments, submittedby,
          anonymous, private, votescount, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      `;
      
      const values = [
        proposal.title, proposal.description, proposal.justification, proposal.estimatedBudget, proposal.proposedDates,
        proposal.targetParticipants, proposal.suggestedVendors, proposal.attachments, proposal.submittedBy,
        proposal.anonymous, proposal.private, proposal.votesCount, proposal.status
      ];
      
      return client.query(insertProposalQuery, values)
        .then(() => console.log(`Proposal "${proposal.title}" inserted successfully.`))
        .catch(err => console.error(`Error inserting proposal "${proposal.title}":`, err.message));
    });
    
    return Promise.all(insertPromises);
  })
  .then(() => {
    console.log('All sample data inserted successfully.');
    client.end();
  })
  .catch(err => {
    console.error('Error connecting to database:', err.message);
    client.end();
  });