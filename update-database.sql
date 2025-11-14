-- EventHub Database Update Script
-- This script contains all the sample data to populate the database

-- Clear existing data (optional - uncomment if needed)
-- DELETE FROM notifications;
-- DELETE FROM analytics;
-- DELETE FROM proposals;
-- DELETE FROM events;
-- DELETE FROM users;

-- Insert sample users
INSERT INTO users (
  name, email, password, role, department, position, phone, joindate, location,
  interests, budgetpreference, availability, dietaryrestrictions, mobility,
  profilevisibility, contactsharing, participationhistory, twofactorenabled, sociallogins
) VALUES 
('Jean Dupont', 'jean.dupont@example.com', '$2b$10$example_hashed_password', 'organizer', 'Management', 'Event Coordinator', '06 12 34 56 78', '2020-01-15', 'Paris', 
 '["team-building", "outdoor-activities", "leadership"]', 50, '["weekend", "evening"]', '[]', '["driving-license"]', 
 'public', true, true, false, '[]'),
('Sarah Martin', 'sarah.martin@example.com', '$2b$10$example_hashed_password', 'organizer', 'HR', 'HR Manager', '06 98 76 54 32', '2019-03-22', 'Lyon', 
 '["social-events", "karaoke", "team-building"]', 30, '["weekend"]', '["vegetarian"]', '["public-transport"]', 
 'members', true, true, true, '[]'),
('Thomas Dubois', 'thomas.dubois@example.com', '$2b$10$example_hashed_password', 'member', 'IT', 'Software Developer', '06 11 22 33 44', '2021-07-10', 'Paris', 
 '["escape-games", "technology", "puzzles"]', 25, '["evening"]', '[]', '["public-transport"]', 
 'public', false, true, false, '["github"]'),
('Sophie Lambert', 'sophie.lambert@example.com', '$2b$10$example_hashed_password', 'organizer', 'Training', 'Training Manager', '06 55 66 77 88', '2021-03-10', 'Paris', 
 '["training", "personal-development", "reading"]', 40, '["weekend", "evening"]', '["vegetarian"]', '["driving-license", "public-transport"]', 
 'members', true, true, false, '[]'),
('Marc Petit', 'marc.petit@example.com', '$2b$10$example_hashed_password', 'member', 'Marketing', 'Marketing Specialist', '06 33 44 55 66', '2020-07-22', 'Lyon', 
 '["sports", "travel", "photography"]', 25, '["weekend"]', '[]', '["public-transport"]', 
 'public', true, true, true, '["google"]'),
('Émilie Rousseau', 'emilie.rousseau@example.com', '$2b$10$example_hashed_password', 'member', 'Design', 'Graphic Designer', '06 77 88 99 00', '2021-11-05', 'Paris', 
 '["art", "crafts", "music"]', 30, '["evening"]', '["gluten-free"]', '["driving-license"]', 
 'members', false, true, true, '[]'),
('David Moreau', 'david.moreau@example.com', '$2b$10$example_hashed_password', 'member', 'IT', 'Software Engineer', '06 11 22 33 55', '2019-09-15', 'Paris', 
 '["technology", "AI", "video-games"]', 20, '["evening"]', '[]', '["public-transport"]', 
 'public', true, true, false, '["github"]'),
('Claire Bernard', 'claire.bernard@example.com', '$2b$10$example_hashed_password', 'member', 'HR', 'HR Specialist', '06 44 55 66 77', '2020-12-01', 'Bordeaux', 
 '["wellness", "yoga", "nature"]', 35, '["weekend"]', '["vegetarian", "lactose-free"]', '["driving-license"]', 
 'members', true, true, true, '[]');

-- Insert sample events
INSERT INTO events (
  title, description, date, time, enddate, endtime, location, organizer,
  participants, maxparticipants, minparticipants, budget, status, votes,
  category, image, registrationdeadline, waitlistenabled, allowplusones,
  departmentrestriction, prerequisites, difficulty, dresscode,
  transportprovided, accommodationprovided, mealsincluded, insuranceprovided,
  contactemergency, priceperparticipant, depositrequired, paymentmethods,
  cancellationpolicy, additionalfees, eventtype, recurrencepattern,
  externalpartners, createdby, approvedby, approvedat
) VALUES 
('Team Building Accrobranche', 
 'Une journée d''aventure en pleine nature pour renforcer la cohésion d''équipe. Venez défier vos collègues dans les arbres !', 
 '2025-12-15', '09:00:00', '2025-12-15', '17:00:00', 
 'Forêt de Fontainebleau, 77300 Fontainebleau', 'Jean Dupont',
 12, 20, 8, 1500.00, 'confirmed', 42,
 'Sport', '🌲', '2025-12-01', true, false,
 '', 'Tenue de sport, chaussures de marche', 3, 'Sportswear',
 true, false, 'Déjeuner sur place', true,
 '06 12 34 56 78', 75.00, 20.00, '["Carte bancaire", "Chèque"]',
 'Remboursement possible jusqu''à 7 jours avant l''événement', '',
 'Team Building', '',
 'Accrobranche Adventure', 'Jean Dupont', 'Sarah Martin', '2025-11-01 10:30:00'),
 
('Soirée Karaoké', 
 'Venez chanter vos chansons préférées entre collègues lors d''une soirée karaoké animée ! Buffet à volonté inclus.', 
 '2025-11-22', '19:30:00', '2025-11-22', '23:00:00', 
 'Le Studio, 123 Avenue des Champs-Élysées, 75008 Paris', 'Sarah Martin',
 25, 30, 10, 800.00, 'confirmed', 38,
 'Divertissement', '🎤', '2025-11-18', true, true,
 '', 'Aucun', 1, 'Décontracté',
 false, false, 'Buffet à volonté', false,
 '06 98 76 54 32', 25.00, 0.00, '["Carte bancaire", "Espèces"]',
 'Pas de remboursement après inscription', '',
 'Social', 'monthly',
 '', 'Sarah Martin', 'Jean Dupont', '2025-11-01 14:15:00'),
 
('Escape Game', 
 'Mettez votre esprit d''équipe à l''épreuve dans un escape game palpitant. Travaillez ensemble pour résoudre les énigmes et sortir dans les temps !', 
 '2025-12-05', '14:00:00', '2025-12-05', '16:00:00', 
 'Escape City, 45 Rue de Rivoli, 75004 Paris', 'Thomas Dubois',
 18, 24, 6, 600.00, 'confirmed', 35,
 'Jeux', '🗝️', '2025-11-28', true, false,
 '', 'Aucun', 4, 'Décontracté',
 false, false, '', false,
 '06 11 22 33 44', 25.00, 0.00, '["Carte bancaire"]',
 'Remboursement possible jusqu''à 3 jours avant l''événement', '',
 'Team Building', '',
 'Escape City', 'Thomas Dubois', 'Sarah Martin', '2025-11-05 09:45:00'),
 
('Formation Leadership', 
 'Développez vos compétences de leadership avec cette formation intensive. Apprenez les techniques de management et de motivation d''équipe.', 
 '2026-01-20', '09:00:00', '2026-01-22', '17:00:00', 
 'Centre de Conférences, 789 Boulevard Saint-Germain, 75006 Paris', 'Sophie Lambert',
 15, 20, 8, 3000.00, 'open', 28,
 'Formation', '📚', '2025-12-20', true, false,
 'Management', 'Expérience managériale requise', 5, 'Business',
 true, true, 'Petits-déjeuners, déjeuners et dîners inclus', true,
 '06 55 66 77 88', 200.00, 50.00, '["Carte bancaire", "Virement"]',
 'Remboursement possible jusqu''à 14 jours avant l''événement', '',
 'Formation', 'annual',
 'Leadership Institute', 'Sophie Lambert', 'Jean Dupont', '2025-11-10 11:20:00'),
 
('Tournoi de Football', 
 'Participez à un tournoi de football amical entre collègues. Venez défendre les couleurs de votre département !', 
 '2025-12-10', '10:00:00', '2025-12-10', '18:00:00', 
 'Stade Municipal, 10 Avenue du Stade, 75016 Paris', 'Marc Petit',
 32, 40, 16, 1200.00, 'confirmed', 45,
 'Sport', '⚽', '2025-11-30', true, false,
 '', 'Tenue de sport, chaussures de football', 2, 'Sportswear',
 false, false, 'Boissons et collations fournies', true,
 '06 33 44 55 66', 30.00, 10.00, '["Carte bancaire"]',
 'Remboursement possible jusqu''à 5 jours avant l''événement', '',
 'Sport', 'annual',
 'Stade Municipal', 'Marc Petit', 'Sarah Martin', '2025-11-02 16:45:00');

-- Insert sample proposals
INSERT INTO proposals (
  title, description, justification, estimatedbudget, proposeddates,
  targetparticipants, suggestedvendors, attachments, submittedby,
  anonymous, private, votescount, status
) VALUES 
('Atelier de Poterie', 
 'Apprenez l''art ancestral de la poterie dans un atelier animé par un artisan local. Créez votre propre pièce unique à emporter !', 
 'Cet atelier permettrait de développer la créativité des employés et de favoriser les échanges informels entre départements.', 
 800.00, 'Week-end du 15-16 Février 2026 ou dates alternatives possibles',
 20, 'Atelier Poterie Créative', '', 'Émilie Rousseau',
 false, false, 18, 'submitted'),
 
('Conférence sur l''Intelligence Artificielle', 
 'Une conférence sur les dernières avancées en intelligence artificielle et leur impact sur notre secteur d''activité.', 
 'Permettre aux équipes techniques de se tenir informées des dernières innovations et d''identifier de nouvelles opportunités.', 
 2500.00, 'Journée du 10 Mars 2026',
 50, 'AI Conference Experts', '', 'David Moreau',
 false, false, 32, 'submitted'),
 
('Weekend de Bien-être en Montagne', 
 'Un weekend de détente en montagne avec spa, randonnées et ateliers de bien-être pour décompresser après la période de fêtes.', 
 'Offrir aux employés une opportunité de recharger leurs batteries et de renforcer les liens d''équipe dans un cadre naturel.', 
 4500.00, 'Week-end du 24-26 Janvier 2026',
 30, 'Mountain Retreats', '', 'Claire Bernard',
 false, false, 25, 'submitted');

-- Sample data for notifications table (optional)
-- INSERT INTO notifications (userid, title, message, type, read) VALUES
-- ('1', 'Bienvenue sur EventHub', 'Bienvenue sur notre plateforme de gestion d''événements d''entreprise !', 'info', false),
-- ('2', 'Nouvel événement proposé', 'Un nouvel événement a été proposé : Atelier de Poterie', 'info', false);

-- Sample data for analytics table (optional)
-- INSERT INTO analytics (metricname, value, recordedat) VALUES
-- ('total_events', 5, NOW()),
-- ('total_proposals', 3, NOW()),
-- ('total_users', 8, NOW());

-- Update sequences to match inserted data (PostgreSQL specific)
SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));
SELECT setval('events_id_seq', (SELECT MAX(id) FROM events));
SELECT setval('proposals_id_seq', (SELECT MAX(id) FROM proposals));