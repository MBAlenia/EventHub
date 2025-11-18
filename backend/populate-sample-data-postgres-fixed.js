const { Client } = require('pg');
const bcrypt = require('bcrypt');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'postgres',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'eventhub',
  user: process.env.DB_USER || 'eventhub_user',
  password: process.env.DB_PASSWORD || 'eventhub_password',
};

// Create PostgreSQL client
const client = new Client(dbConfig);

// Connect to the database
client.connect()
  .then(() => {
    console.log('Connected to the PostgreSQL database.');
    return populateSampleData();
  })
  .then(() => {
    console.log('Sample data populated successfully.');
    client.end();
  })
  .catch(err => {
    console.error('Error:', err.message);
    client.end();
  });

async function populateSampleData() {
  // Check if we already have sample data
  const eventCount = await client.query('SELECT COUNT(*) FROM events');
  const proposalCount = await client.query('SELECT COUNT(*) FROM proposals');
  
  if (parseInt(eventCount.rows[0].count) > 5) {
    console.log('Sample data already exists. Skipping population.');
    return;
  }
  
  // Insert sample events
  await insertSampleEvents();
  
  // Insert sample proposals
  await insertSampleProposals();
  
  // Insert additional sample users
  await insertSampleUsers();
  
  console.log('Sample data inserted successfully.');
}

async function insertSampleEvents() {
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
      description: 'Venez chanter vos chansons préférées entre collègues lors d\'une soirée karaoké animée ! Buffet à volonté inclus.',
      date: '2025-11-22',
      time: '19:30:00',
      endDate: '2025-11-22',
      endTime: '23:00:00',
      location: 'Le Studio, 123 Avenue des Champs-Élysées, 75008 Paris',
      organizer: 'Sarah Martin',
      participants: 25,
      maxParticipants: 30,
      minParticipants: 10,
      budget: 800.00,
      status: 'confirmed',
      votes: 38,
      category: 'Divertissement',
      image: '🎤',
      registrationDeadline: '2025-11-18',
      waitlistEnabled: true,
      allowPlusOnes: true,
      departmentRestriction: '',
      prerequisites: 'Aucun',
      difficulty: 1,
      dressCode: 'Décontracté',
      transportProvided: false,
      accommodationProvided: false,
      mealsIncluded: 'Buffet à volonté',
      insuranceProvided: false,
      contactEmergency: '06 98 76 54 32',
      pricePerParticipant: 25.00,
      depositRequired: 0.00,
      paymentMethods: '["Carte bancaire", "Espèces"]',
      cancellationPolicy: 'Pas de remboursement après inscription',
      additionalFees: '',
      eventType: 'Social',
      recurrencePattern: 'monthly',
      externalPartners: '',
      createdBy: 'Sarah Martin',
      approvedBy: 'Jean Dupont',
      approvedAt: '2025-11-01 14:15:00'
    },
    {
      title: 'Escape Game',
      description: 'Mettez votre esprit d\'équipe à l\'épreuve dans un escape game palpitant. Travaillez ensemble pour résoudre les énigmes et sortir dans les temps !',
      date: '2025-12-05',
      time: '14:00:00',
      endDate: '2025-12-05',
      endTime: '16:00:00',
      location: 'Escape City, 45 Rue de Rivoli, 75004 Paris',
      organizer: 'Thomas Dubois',
      participants: 18,
      maxParticipants: 24,
      minParticipants: 6,
      budget: 600.00,
      status: 'confirmed',
      votes: 35,
      category: 'Jeux',
      image: '🗝️',
      registrationDeadline: '2025-11-28',
      waitlistEnabled: true,
      allowPlusOnes: false,
      departmentRestriction: '',
      prerequisites: 'Aucun',
      difficulty: 4,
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
      eventType: 'Team Building',
      recurrencePattern: '',
      externalPartners: 'Escape City',
      createdBy: 'Thomas Dubois',
      approvedBy: 'Sarah Martin',
      approvedAt: '2025-11-05 09:45:00'
    },
    {
      title: 'Formation Leadership',
      description: 'Développez vos compétences de leadership avec cette formation intensive. Apprenez les techniques de management et de motivation d\'équipe.',
      date: '2026-01-20',
      time: '09:00:00',
      endDate: '2026-01-22',
      endTime: '17:00:00',
      location: 'Centre de Conférences, 789 Boulevard Saint-Germain, 75006 Paris',
      organizer: 'Sophie Lambert',
      participants: 15,
      maxParticipants: 20,
      minParticipants: 8,
      budget: 3000.00,
      status: 'open',
      votes: 28,
      category: 'Formation',
      image: '📚',
      registrationDeadline: '2025-12-20',
      waitlistEnabled: true,
      allowPlusOnes: false,
      departmentRestriction: 'Management',
      prerequisites: 'Expérience managériale requise',
      difficulty: 5,
      dressCode: 'Business',
      transportProvided: true,
      accommodationProvided: true,
      mealsIncluded: 'Petits-déjeuners, déjeuners et dîners inclus',
      insuranceProvided: true,
      contactEmergency: '06 55 66 77 88',
      pricePerParticipant: 200.00,
      depositRequired: 50.00,
      paymentMethods: '["Carte bancaire", "Virement"]',
      cancellationPolicy: 'Remboursement possible jusqu\'à 14 jours avant l\'événement',
      additionalFees: '',
      eventType: 'Formation',
      recurrencePattern: 'annual',
      externalPartners: 'Leadership Institute',
      createdBy: 'Sophie Lambert',
      approvedBy: 'Jean Dupont',
      approvedAt: '2025-11-10 11:20:00'
    },
    {
      title: 'Tournoi de Football',
      description: 'Participez à un tournoi de football amical entre collègues. Venez défendre les couleurs de votre département !',
      date: '2025-12-10',
      time: '10:00:00',
      endDate: '2025-12-10',
      endTime: '18:00:00',
      location: 'Stade Municipal, 10 Avenue du Stade, 75016 Paris',
      organizer: 'Marc Petit',
      participants: 32,
      maxParticipants: 40,
      minParticipants: 16,
      budget: 1200.00,
      status: 'confirmed',
      votes: 45,
      category: 'Sport',
      image: '⚽',
      registrationDeadline: '2025-11-30',
      waitlistEnabled: true,
      allowPlusOnes: false,
      departmentRestriction: '',
      prerequisites: 'Tenue de sport, chaussures de football',
      difficulty: 2,
      dressCode: 'Sportswear',
      transportProvided: false,
      accommodationProvided: false,
      mealsIncluded: 'Boissons et collations fournies',
      insuranceProvided: true,
      contactEmergency: '06 33 44 55 66',
      pricePerParticipant: 30.00,
      depositRequired: 10.00,
      paymentMethods: '["Carte bancaire"]',
      cancellationPolicy: 'Remboursement possible jusqu\'à 5 jours avant l\'événement',
      additionalFees: '',
      eventType: 'Sport',
      recurrencePattern: 'annual',
      externalPartners: 'Stade Municipal',
      createdBy: 'Marc Petit',
      approvedBy: 'Sarah Martin',
      approvedAt: '2025-11-02 16:45:00'
    }
  ];

  for (const event of sampleEvents) {
    const insertEventQuery = `
      INSERT INTO events (
        title, description, date, time, enddate, endtime, location, organizer,
        participants, maxparticipants, minparticipants, budget, status, votes,
        category, image, registrationdeadline, waitlistenabled, allowplusones,
        departmentrestriction, prerequisites, difficulty, dresscode,
        transportprovided, accommodationprovided, mealsincluded, insuranceprovided,
        contactemergency, priceperparticipant, depositrequired, paymentmethods,
        cancellationpolicy, additionalfees, eventtype, recurrencepattern,
        externalpartners, createdby, approvedby, approvedat, createdat, updatedat
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16,
        $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30,
        $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41)
    `;

    // Convert boolean values to integers for PostgreSQL compatibility
    const waitlistEnabledValue = event.waitlistEnabled ? 1 : 0;
    const allowPlusOnesValue = event.allowPlusOnes ? 1 : 0;
    const transportProvidedValue = event.transportProvided ? 1 : 0;
    const accommodationProvidedValue = event.accommodationProvided ? 1 : 0;
    const insuranceProvidedValue = event.insuranceProvided ? 1 : 0;

    const values = [
      event.title, event.description, event.date, event.time, event.endDate,
      event.endTime, event.location, event.organizer, event.participants,
      event.maxParticipants, event.minParticipants, event.budget, event.status,
      event.votes, event.category, event.image, event.registrationDeadline,
      waitlistEnabledValue, allowPlusOnesValue, event.departmentRestriction,
      event.prerequisites, event.difficulty, event.dressCode,
      transportProvidedValue, accommodationProvidedValue, event.mealsIncluded,
      insuranceProvidedValue, event.contactEmergency, event.pricePerParticipant,
      event.depositRequired, event.paymentMethods, event.cancellationPolicy,
      event.additionalFees, event.eventType, event.recurrencePattern,
      event.externalPartners, event.createdBy, event.approvedBy, event.approvedAt,
      new Date(), new Date()
    ];

    try {
      await client.query(insertEventQuery, values);
      console.log(`Event '${event.title}' inserted successfully.`);
    } catch (err) {
      console.error(`Error inserting event '${event.title}':`, err.message);
    }
  }
}

async function insertSampleProposals() {
  const sampleProposals = [
    {
      title: 'Atelier de Poterie',
      description: 'Apprenez l\'art ancestral de la poterie dans un atelier animé par un artisan local. Créez votre propre pièce unique à emporter !',
      justification: 'Cet atelier permettrait de développer la créativité des employés et de favoriser les échanges informels entre départements.',
      estimatedBudget: 800.00,
      proposedDates: 'Week-end du 15-16 Février 2026 ou dates alternatives possibles',
      targetParticipants: 20,
      suggestedVendors: 'Atelier Poterie Créative',
      attachments: '',
      submittedBy: 'Émilie Rousseau',
      anonymous: false,
      private: false,
      votesCount: 18,
      status: 'submitted'
    },
    {
      title: 'Conférence sur l\'Intelligence Artificielle',
      description: 'Une conférence sur les dernières avancées en intelligence artificielle et leur impact sur notre secteur d\'activité.',
      justification: 'Permettre aux équipes techniques de se tenir informées des dernières innovations et d\'identifier de nouvelles opportunités.',
      estimatedBudget: 2500.00,
      proposedDates: 'Journée du 10 Mars 2026',
      targetParticipants: 50,
      suggestedVendors: 'AI Conference Experts',
      attachments: '',
      submittedBy: 'David Moreau',
      anonymous: false,
      private: false,
      votesCount: 32,
      status: 'submitted'
    },
    {
      title: 'Weekend de Bien-être en Montagne',
      description: 'Un weekend de détente en montagne avec spa, randonnées et ateliers de bien-être pour décompresser après la période de fêtes.',
      justification: 'Offrir aux employés une opportunité de recharger leurs batteries et de renforcer les liens d\'équipe dans un cadre naturel.',
      estimatedBudget: 4500.00,
      proposedDates: 'Week-end du 24-26 Janvier 2026',
      targetParticipants: 30,
      suggestedVendors: 'Mountain Retreats',
      attachments: '',
      submittedBy: 'Claire Bernard',
      anonymous: false,
      private: false,
      votesCount: 25,
      status: 'submitted'
    }
  ];

  for (const proposal of sampleProposals) {
    const insertProposalQuery = `
      INSERT INTO proposals (
        title, description, justification, estimatedbudget, proposeddates,
        targetparticipants, suggestedvendors, attachments, submittedby,
        anonymous, private, votescount, status, createdat, updatedat
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
    `;

    // Convert boolean values to integers for PostgreSQL compatibility
    const anonymousValue = proposal.anonymous ? 1 : 0;
    const privateValue = proposal.private ? 1 : 0;

    const values = [
      proposal.title, proposal.description, proposal.justification,
      proposal.estimatedBudget, proposal.proposedDates, proposal.targetParticipants,
      proposal.suggestedVendors, proposal.attachments, proposal.submittedBy,
      anonymousValue, privateValue, proposal.votesCount, proposal.status,
      new Date(), new Date()
    ];

    try {
      await client.query(insertProposalQuery, values);
      console.log(`Proposal '${proposal.title}' inserted successfully.`);
    } catch (err) {
      console.error(`Error inserting proposal '${proposal.title}':`, err.message);
    }
  }
}

async function insertSampleUsers() {
  const sampleUsers = [
    {
      name: 'Jean Dupont',
      email: 'jean.dupont@example.com',
      password: 'password123',
      role: 'admin',
      department: 'Marketing',
      position: 'Manager',
      phone: '06 12 34 56 78',
      joinDate: '2020-01-15',
      location: 'Paris',
      interests: '["sport", "culture", "cuisine"]',
      budgetPreference: 50,
      availability: '["weekend", "evening"]',
      dietaryRestrictions: '["vegetarian"]',
      mobility: '["driving-license"]',
      profileVisibility: 'members',
      contactSharing: true,
      participationHistory: true,
      twoFactorEnabled: true,
      socialLogins: '["google"]'
    },
    {
      name: 'Sarah Martin',
      email: 'sarah.martin@example.com',
      password: 'password123',
      role: 'organizer',
      department: 'HR',
      position: 'Team Leader',
      phone: '06 98 76 54 32',
      joinDate: '2019-03-22',
      location: 'Lyon',
      interests: '["travel", "music", "reading"]',
      budgetPreference: 30,
      availability: '["weekend"]',
      dietaryRestrictions: '[]',
      mobility: '["driving-license", "public-transport"]',
      profileVisibility: 'public',
      contactSharing: true,
      participationHistory: true,
      twoFactorEnabled: false,
      socialLogins: '["facebook"]'
    },
    {
      name: 'Thomas Dubois',
      email: 'thomas.dubois@example.com',
      password: 'password123',
      role: 'member',
      department: 'IT',
      position: 'Developer',
      phone: '06 11 22 33 44',
      joinDate: '2021-07-10',
      location: 'Paris',
      interests: '["gaming", "technology", "movies"]',
      budgetPreference: 20,
      availability: '["evening"]',
      dietaryRestrictions: '["gluten-free"]',
      mobility: '["public-transport"]',
      profileVisibility: 'members',
      contactSharing: false,
      participationHistory: true,
      twoFactorEnabled: true,
      socialLogins: '[]'
    },
    {
      name: 'Sophie Lambert',
      email: 'sophie.lambert@example.com',
      password: 'password123',
      role: 'organizer',
      department: 'Formation',
      position: 'Training Manager',
      phone: '06 55 66 77 88',
      joinDate: '2021-03-10',
      location: 'Paris',
      interests: '["formation", "développement personnel", "lecture"]',
      budgetPreference: 40,
      availability: '["weekend", "evening"]',
      dietaryRestrictions: '["vegetarian"]',
      mobility: '["driving-license", "public-transport"]',
      profileVisibility: 'members',
      contactSharing: true,
      participationHistory: true,
      twoFactorEnabled: false,
      socialLogins: '[]'
    },
    {
      name: 'Marc Petit',
      email: 'marc.petit@example.com',
      password: 'password123',
      role: 'member',
      department: 'Marketing',
      position: 'Marketing Specialist',
      phone: '06 33 44 55 66',
      joinDate: '2020-07-22',
      location: 'Lyon',
      interests: '["sport", "voyage", "photographie"]',
      budgetPreference: 25,
      availability: '["weekend"]',
      dietaryRestrictions: '[]',
      mobility: '["public-transport"]',
      profileVisibility: 'public',
      contactSharing: true,
      participationHistory: true,
      twoFactorEnabled: true,
      socialLogins: '["google"]'
    },
    {
      name: 'Émilie Rousseau',
      email: 'emilie.rousseau@example.com',
      password: 'password123',
      role: 'member',
      department: 'Design',
      position: 'Graphic Designer',
      phone: '06 77 88 99 00',
      joinDate: '2021-11-05',
      location: 'Paris',
      interests: '["art", "artisanat", "musique"]',
      budgetPreference: 30,
      availability: '["evening"]',
      dietaryRestrictions: '["gluten-free"]',
      mobility: '["driving-license"]',
      profileVisibility: 'members',
      contactSharing: false,
      participationHistory: true,
      twoFactorEnabled: true,
      socialLogins: '[]'
    },
    {
      name: 'David Moreau',
      email: 'david.moreau@example.com',
      password: 'password123',
      role: 'member',
      department: 'IT',
      position: 'Software Engineer',
      phone: '06 11 22 33 55',
      joinDate: '2019-09-15',
      location: 'Paris',
      interests: '["technologie", "IA", "jeux vidéo"]',
      budgetPreference: 20,
      availability: '["evening"]',
      dietaryRestrictions: '[]',
      mobility: '["public-transport"]',
      profileVisibility: 'public',
      contactSharing: true,
      participationHistory: true,
      twoFactorEnabled: false,
      socialLogins: '["github"]'
    },
    {
      name: 'Claire Bernard',
      email: 'claire.bernard@example.com',
      password: 'password123',
      role: 'member',
      department: 'RH',
      position: 'HR Specialist',
      phone: '06 44 55 66 77',
      joinDate: '2020-12-01',
      location: 'Bordeaux',
      interests: '["bien-être", "yoga", "nature"]',
      budgetPreference: 35,
      availability: '["weekend"]',
      dietaryRestrictions: '["vegetarian", "lactose-free"]',
      mobility: '["driving-license"]',
      profileVisibility: 'members',
      contactSharing: true,
      participationHistory: true,
      twoFactorEnabled: true,
      socialLogins: '[]'
    }
  ];

  for (const user of sampleUsers) {
    // Check if user already exists
    const checkUserQuery = 'SELECT * FROM users WHERE email = $1';
    const checkResult = await client.query(checkUserQuery, [user.email]);
    
    if (checkResult.rows.length > 0) {
      console.log(`User ${user.name} already exists. Skipping.`);
      continue;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(user.password, 10);

    const insertUserQuery = `
      INSERT INTO users (
        name, email, password, role, department, position, phone, joindate, location,
        interests, budgetpreference, availability, dietaryrestrictions, mobility,
        profilevisibility, contactsharing, participationhistory, twofactorenabled, sociallogins, createdat, updatedat
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
    `;

    // Convert boolean values to integers for PostgreSQL compatibility
    const contactSharingValue = user.contactSharing ? 1 : 0;
    const participationHistoryValue = user.participationHistory ? 1 : 0;
    const twoFactorEnabledValue = user.twoFactorEnabled ? 1 : 0;

    const values = [
      user.name, user.email, hashedPassword, user.role, user.department, user.position,
      user.phone, user.joinDate, user.location, user.interests, user.budgetPreference,
      user.availability, user.dietaryRestrictions, user.mobility, user.profileVisibility,
      contactSharingValue, participationHistoryValue, twoFactorEnabledValue, user.socialLogins,
      new Date(), new Date()
    ];

    try {
      await client.query(insertUserQuery, values);
      console.log(`User ${user.name} inserted successfully.`);
    } catch (err) {
      console.error(`Error inserting user ${user.name}:`, err.message);
    }
  }
}