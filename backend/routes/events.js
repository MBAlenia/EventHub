const express = require('express');
const router = express.Router();

// We'll pass the database client and authenticateToken middleware as parameters
let client;
let authenticateToken;

const setDependencies = (dbClient, authMiddleware) => {
  client = dbClient;
  authenticateToken = authMiddleware;
  
  // Define routes after dependencies are set
  defineRoutes();
};

// Function to define routes after dependencies are set
const defineRoutes = () => {
  // Get all events with optional filtering
  router.get('/', async (req, res) => {
    try {
      const { search, category, startDate, endDate } = req.query;
      
      // Base query
      let query = 'SELECT * FROM events';
      const values = [];
      let conditions = [];
      
      // Add search filter
      if (search) {
        const searchValue = `%${search}%`;
        const searchIndex = values.length + 1;
        conditions.push(`(title ILIKE $${searchIndex} OR description ILIKE $${searchIndex} OR location ILIKE $${searchIndex})`);
        values.push(searchValue);
      }
      
      // Add category filter
      if (category && category !== 'all') {
        const categoryIndex = values.length + 1;
        conditions.push(`category ILIKE $${categoryIndex}`);
        values.push(category);
      }
      
      // Add date range filter
      if (startDate || endDate) {
        if (startDate) {
          const startDateIndex = values.length + 1;
          conditions.push(`date >= $${startDateIndex}`);
          values.push(startDate);
        }
        if (endDate) {
          const endDateIndex = values.length + 1;
          conditions.push(`date <= $${endDateIndex}`);
          values.push(endDate);
        }
      }
      
      // Add WHERE clause if there are conditions
      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }
      
      const result = await client.query(query, values);
      
      res.json(result.rows);
    } catch (err) {
      console.error('Get events error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Get event by ID
  router.get('/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const getEventQuery = 'SELECT * FROM events WHERE id = $1';
      const result = await client.query(getEventQuery, [id]);
      
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }
      
      res.json(result.rows[0]);
    } catch (err) {
      console.error('Get event error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Create a new event
  router.post('/', authenticateToken, async (req, res) => {
    try {
      const {
        title, description, date, time, endDate, endTime, location, organizer,
        maxParticipants, minParticipants, budget, status, category, image,
        registrationDeadline, waitlistEnabled, allowPlusOnes, departmentRestriction,
        prerequisites, difficulty, dressCode, transportProvided, accommodationProvided,
        mealsIncluded, insuranceProvided, contactEmergency, pricePerParticipant,
        depositRequired, paymentMethods, cancellationPolicy, additionalFees,
        eventType, recurrencePattern, externalPartners, createdBy, approvedBy, approvedAt
      } = req.body;
      
      // Server-side validation
      const errors = [];
      
      // Title validation
      if (!title || title.trim().length < 3) {
        errors.push('Le titre doit contenir au moins 3 caractères');
      }
      
      // Date validation
      if (!date) {
        errors.push('La date de début est requise');
      }
      
      if (!time) {
        errors.push('L\'heure de début est requise');
      }
      
      // Location validation
      if (!location || location.trim().length === 0) {
        errors.push('Le lieu est requis');
      }
      
      // Participant validation
      if (maxParticipants !== undefined && maxParticipants !== null && maxParticipants !== '') {
        const max = parseInt(maxParticipants);
        if (isNaN(max) || max < 1) {
          errors.push('Le nombre maximum de participants doit être un nombre supérieur à 0');
        }
      }
      
      if (minParticipants !== undefined && minParticipants !== null && minParticipants !== '') {
        const min = parseInt(minParticipants);
        if (isNaN(min) || min < 1) {
          errors.push('Le nombre minimum de participants doit être un nombre supérieur à 0');
        }
      }
      
      if (maxParticipants && minParticipants) {
        const max = parseInt(maxParticipants);
        const min = parseInt(minParticipants);
        if (!isNaN(max) && !isNaN(min) && max < min) {
          errors.push('Le nombre maximum de participants doit être supérieur ou égal au minimum');
        }
      }
      
      // Price validation
      if (pricePerParticipant !== undefined && pricePerParticipant !== null && pricePerParticipant !== '') {
        const price = parseFloat(pricePerParticipant);
        if (isNaN(price) || price < 0) {
          errors.push('Le prix par participant ne peut pas être négatif');
        }
      }
      
      // Budget validation
      if (budget !== undefined && budget !== null && budget !== '') {
        const budgetValue = parseFloat(budget);
        if (isNaN(budgetValue) || budgetValue < 0) {
          errors.push('Le budget ne peut pas être négatif');
        }
      }
      
      // End date validation
      if (endDate && date) {
        const startDate = new Date(`${date}T${time}`);
        const endDateTime = new Date(`${endDate}T${endTime || '00:00'}`);
        
        if (isNaN(startDate.getTime()) || isNaN(endDateTime.getTime())) {
          errors.push('Les dates doivent être valides');
        } else if (endDateTime < startDate) {
          errors.push('La date de fin doit être postérieure à la date de début');
        }
      }
      
      // Return validation errors if any
      if (errors.length > 0) {
        return res.status(400).json({ error: 'Validation failed', details: errors });
      }
      
      const insertEventQuery = `
        INSERT INTO events (
          title, description, date, time, endDate, endTime, location, organizer,
          maxParticipants, minParticipants, budget, status, category, image,
          registrationDeadline, waitlistEnabled, allowPlusOnes, departmentRestriction,
          prerequisites, difficulty, dressCode, transportProvided, accommodationProvided,
          mealsIncluded, insuranceProvided, contactEmergency, pricePerParticipant,
          depositRequired, paymentMethods, cancellationPolicy, additionalFees,
          eventType, recurrencePattern, externalPartners, createdBy, approvedBy, approvedAt
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17,
          $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32,
          $33, $34, $35, $36, $37
        ) RETURNING *
      `;
      
      // Convert boolean values to integers for PostgreSQL compatibility
      const waitlistEnabledValue = waitlistEnabled ? 1 : 0;
      const allowPlusOnesValue = allowPlusOnes ? 1 : 0;
      const transportProvidedValue = transportProvided ? 1 : 0;
      const accommodationProvidedValue = accommodationProvided ? 1 : 0;
      const insuranceProvidedValue = insuranceProvided ? 1 : 0;
      
      const values = [
        title, description, date, time, endDate, endTime, location, organizer,
        maxParticipants, minParticipants, budget, status, category, image,
        registrationDeadline, waitlistEnabledValue, allowPlusOnesValue, departmentRestriction,
        prerequisites, difficulty, dressCode, transportProvidedValue, accommodationProvidedValue,
        mealsIncluded, insuranceProvidedValue, contactEmergency, pricePerParticipant,
        depositRequired, paymentMethods, cancellationPolicy, additionalFees,
        eventType, recurrencePattern, externalPartners, createdBy, approvedBy, approvedAt
      ];
      
      const result = await client.query(insertEventQuery, values);
      
      // Send notification to all users about new event
      const newEvent = result.rows[0];
      const getUsersQuery = 'SELECT id FROM users';
      const usersResult = await client.query(getUsersQuery);
      
      const notificationPromises = usersResult.rows.map(user => {
        const insertNotificationQuery = `
          INSERT INTO notifications (userId, title, message, type, read, timestamp)
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING *
        `;
        
        const notificationValues = [
          user.id,
          'Nouvel événement',
          `Un nouvel événement a été créé : ${newEvent.title}`,
          'info',
          0, // unread
          new Date().toISOString()
        ];
        
        return client.query(insertNotificationQuery, notificationValues)
          .then(notificationResult => {
            // In a real implementation, you would send real-time notifications here
            return notificationResult.rows[0];
          });
      });
      
      // Wait for all notifications to be sent
      await Promise.all(notificationPromises);
      
      res.status(201).json(newEvent);
    } catch (err) {
      console.error('Create event error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Update an event
  router.put('/:id', authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const {
        title, description, date, time, endDate, endTime, location, organizer,
        maxParticipants, minParticipants, budget, status, category, image,
        registrationDeadline, waitlistEnabled, allowPlusOnes, departmentRestriction,
        prerequisites, difficulty, dressCode, transportProvided, accommodationProvided,
        mealsIncluded, insuranceProvided, contactEmergency, pricePerParticipant,
        depositRequired, paymentMethods, cancellationPolicy, additionalFees,
        eventType, recurrencePattern, externalPartners, approvedBy, approvedAt
      } = req.body;
      
      // First, check if the event exists
      const getEventQuery = 'SELECT * FROM events WHERE id = $1';
      const getEventResult = await client.query(getEventQuery, [id]);
      
      if (getEventResult.rows.length === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }
      
      // Server-side validation for update
      const errors = [];
      
      // Title validation
      if (title !== undefined && (!title || title.trim().length < 3)) {
        errors.push('Le titre doit contenir au moins 3 caractères');
      }
      
      // Date validation
      if (date !== undefined && !date) {
        errors.push('La date de début est requise');
      }
      
      if (time !== undefined && !time) {
        errors.push('L\'heure de début est requise');
      }
      
      // Location validation
      if (location !== undefined && (!location || location.trim().length === 0)) {
        errors.push('Le lieu est requis');
      }
      
      // Participant validation
      if (maxParticipants !== undefined && maxParticipants !== null && maxParticipants !== '') {
        const max = parseInt(maxParticipants);
        if (isNaN(max) || max < 1) {
          errors.push('Le nombre maximum de participants doit être un nombre supérieur à 0');
        }
      }
      
      if (minParticipants !== undefined && minParticipants !== null && minParticipants !== '') {
        const min = parseInt(minParticipants);
        if (isNaN(min) || min < 1) {
          errors.push('Le nombre minimum de participants doit être un nombre supérieur à 0');
        }
      }
      
      if (maxParticipants !== undefined && minParticipants !== undefined && maxParticipants && minParticipants) {
        const max = parseInt(maxParticipants);
        const min = parseInt(minParticipants);
        if (!isNaN(max) && !isNaN(min) && max < min) {
          errors.push('Le nombre maximum de participants doit être supérieur ou égal au minimum');
        }
      }
      
      // Price validation
      if (pricePerParticipant !== undefined && pricePerParticipant !== null && pricePerParticipant !== '') {
        const price = parseFloat(pricePerParticipant);
        if (isNaN(price) || price < 0) {
          errors.push('Le prix par participant ne peut pas être négatif');
        }
      }
      
      // Budget validation
      if (budget !== undefined && budget !== null && budget !== '') {
        const budgetValue = parseFloat(budget);
        if (isNaN(budgetValue) || budgetValue < 0) {
          errors.push('Le budget ne peut pas être négatif');
        }
      }
      
      // End date validation
      if (endDate !== undefined && date !== undefined && endDate && date) {
        const startDate = new Date(`${date}T${time || getEventResult.rows[0].time}`);
        const endDateTime = new Date(`${endDate}T${endTime || '00:00'}`);
        
        if (isNaN(startDate.getTime()) || isNaN(endDateTime.getTime())) {
          errors.push('Les dates doivent être valides');
        } else if (endDateTime < startDate) {
          errors.push('La date de fin doit être postérieure à la date de début');
        }
      }
      
      // Return validation errors if any
      if (errors.length > 0) {
        return res.status(400).json({ error: 'Validation failed', details: errors });
      }
      
      // Update the event
      const updateEventQuery = `
        UPDATE events SET
          title = $1, description = $2, date = $3, time = $4, endDate = $5, endTime = $6,
          location = $7, organizer = $8, maxParticipants = $9, minParticipants = $10,
          budget = $11, status = $12, category = $13, image = $14,
          registrationDeadline = $15, waitlistEnabled = $16, allowPlusOnes = $17,
          departmentRestriction = $18, prerequisites = $19, difficulty = $20,
          dressCode = $21, transportProvided = $22, accommodationProvided = $23,
          mealsIncluded = $24, insuranceProvided = $25, contactEmergency = $26,
          pricePerParticipant = $27, depositRequired = $28, paymentMethods = $29,
          cancellationPolicy = $30, additionalFees = $31, eventType = $32,
          recurrencePattern = $33, externalPartners = $34, approvedBy = $35,
          approvedAt = $36, updatedAt = $37
        WHERE id = $38
        RETURNING *
      `;
      
      // Convert boolean values to integers for PostgreSQL compatibility
      const waitlistEnabledValue = waitlistEnabled !== undefined ? (waitlistEnabled ? 1 : 0) : getEventResult.rows[0].waitlistenabled;
      const allowPlusOnesValue = allowPlusOnes !== undefined ? (allowPlusOnes ? 1 : 0) : getEventResult.rows[0].allowplusones;
      const transportProvidedValue = transportProvided !== undefined ? (transportProvided ? 1 : 0) : getEventResult.rows[0].transportprovided;
      const accommodationProvidedValue = accommodationProvided !== undefined ? (accommodationProvided ? 1 : 0) : getEventResult.rows[0].accommodationprovided;
      const insuranceProvidedValue = insuranceProvided !== undefined ? (insuranceProvided ? 1 : 0) : getEventResult.rows[0].insuranceprovided;
      
      // Handle numeric fields - convert empty strings to null
      const maxParticipantsValue = maxParticipants !== undefined ? 
        (maxParticipants === '' || maxParticipants === null ? null : maxParticipants) : 
        getEventResult.rows[0].maxparticipants;
        
      const minParticipantsValue = minParticipants !== undefined ? 
        (minParticipants === '' || minParticipants === null ? null : minParticipants) : 
        getEventResult.rows[0].minparticipants;
        
      const budgetValue = budget !== undefined ? 
        (budget === '' || budget === null ? null : budget) : 
        getEventResult.rows[0].budget;
        
      const pricePerParticipantValue = pricePerParticipant !== undefined ? 
        (pricePerParticipant === '' || pricePerParticipant === null ? null : pricePerParticipant) : 
        getEventResult.rows[0].priceperparticipant;
        
      const difficultyValue = difficulty !== undefined ? 
        (difficulty === '' || difficulty === null ? null : difficulty) : 
        getEventResult.rows[0].difficulty;
        
      const depositRequiredValue = depositRequired !== undefined ? 
        (depositRequired === '' || depositRequired === null ? null : depositRequired) : 
        getEventResult.rows[0].depositrequired;

      const values = [
        title || getEventResult.rows[0].title,
        description || getEventResult.rows[0].description,
        date || getEventResult.rows[0].date,
        time || getEventResult.rows[0].time,
        endDate || getEventResult.rows[0].enddate,
        endTime || getEventResult.rows[0].endtime,
        location || getEventResult.rows[0].location,
        organizer || getEventResult.rows[0].organizer,
        maxParticipantsValue,
        minParticipantsValue,
        budgetValue,
        status || getEventResult.rows[0].status,
        category || getEventResult.rows[0].category,
        image || getEventResult.rows[0].image,
        registrationDeadline || getEventResult.rows[0].registrationdeadline,
        waitlistEnabledValue,
        allowPlusOnesValue,
        departmentRestriction || getEventResult.rows[0].departmentrestriction,
        prerequisites || getEventResult.rows[0].prerequisites,
        difficultyValue,
        dressCode || getEventResult.rows[0].dresscode,
        transportProvidedValue,
        accommodationProvidedValue,
        mealsIncluded || getEventResult.rows[0].mealsincluded,
        insuranceProvidedValue,
        contactEmergency || getEventResult.rows[0].contactemergency,
        pricePerParticipantValue,
        depositRequiredValue,
        paymentMethods || getEventResult.rows[0].paymentmethods,
        cancellationPolicy || getEventResult.rows[0].cancellationpolicy,
        additionalFees || getEventResult.rows[0].additionalfees,
        eventType || getEventResult.rows[0].eventtype,
        recurrencePattern || getEventResult.rows[0].recurrencepattern,
        externalPartners || getEventResult.rows[0].externalpartners,
        approvedBy || getEventResult.rows[0].approvedby,
        approvedAt || getEventResult.rows[0].approvedat,
        new Date(),
        id
      ];
      
      const result = await client.query(updateEventQuery, values);
      
      // Send notification to all users about event update
      const updatedEvent = result.rows[0];
      const getUsersQuery = 'SELECT id FROM users';
      const usersResult = await client.query(getUsersQuery);
      
      const notificationPromises = usersResult.rows.map(user => {
        const insertNotificationQuery = `
          INSERT INTO notifications (userId, title, message, type, read, timestamp)
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING *
        `;
        
        const notificationValues = [
          user.id,
          'Événement mis à jour',
          `L'événement ${updatedEvent.title} a été mis à jour`,
          'info',
          0, // unread
          new Date().toISOString()
        ];
        
        return client.query(insertNotificationQuery, notificationValues)
          .then(notificationResult => {
            // In a real implementation, you would send real-time notifications here
            return notificationResult.rows[0];
          });
      });
      
      // Wait for all notifications to be sent
      await Promise.all(notificationPromises);
      
      res.json(updatedEvent);
    } catch (err) {
      console.error('Update event error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Delete an event
  router.delete('/:id', authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      
      // First, check if the event exists
      const getEventQuery = 'SELECT * FROM events WHERE id = $1';
      const getEventResult = await client.query(getEventQuery, [id]);
      
      if (getEventResult.rows.length === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }
      
      // Delete the event
      const deleteEventQuery = 'DELETE FROM events WHERE id = $1';
      await client.query(deleteEventQuery, [id]);
      
      // Send notification to all users about event cancellation
      const deletedEvent = getEventResult.rows[0];
      const getUsersQuery = 'SELECT id FROM users';
      const usersResult = await client.query(getUsersQuery);
      
      const notificationPromises = usersResult.rows.map(user => {
        const insertNotificationQuery = `
          INSERT INTO notifications (userId, title, message, type, read, timestamp)
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING *
        `;
        
        const notificationValues = [
          user.id,
          'Événement annulé',
          `L'événement ${deletedEvent.title} a été annulé`,
          'warning',
          0, // unread
          new Date().toISOString()
        ];
        
        return client.query(insertNotificationQuery, notificationValues)
          .then(notificationResult => {
            // In a real implementation, you would send real-time notifications here
            return notificationResult.rows[0];
          });
      });
      
      // Wait for all notifications to be sent
      await Promise.all(notificationPromises);
      
      res.json({ message: 'Event deleted successfully' });
    } catch (err) {
      console.error('Delete event error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  
  // Vote for an event
  router.post('/:id/vote', authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const { userId } = req.body;
      
      // Check if the event exists
      const getEventQuery = 'SELECT * FROM events WHERE id = $1';
      const getEventResult = await client.query(getEventQuery, [id]);
      
      if (getEventResult.rows.length === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }
      
      const event = getEventResult.rows[0];
      
      // Check if user has already voted for this event
      const checkVoteQuery = 'SELECT * FROM event_votes WHERE event_id = $1 AND user_id = $2';
      const voteResult = await client.query(checkVoteQuery, [id, userId]);
      
      if (voteResult.rows.length > 0) {
        return res.status(400).json({ error: 'User has already voted for this event' });
      }
      
      // Record the vote
      const insertVoteQuery = `
        INSERT INTO event_votes (event_id, user_id, created_at)
        VALUES ($1, $2, $3)
        RETURNING *
      `;
      
      await client.query(insertVoteQuery, [id, userId, new Date().toISOString()]);
      
      // Update the event's vote count
      const updateVotesQuery = 'UPDATE events SET votes = votes + 1 WHERE id = $1';
      await client.query(updateVotesQuery, [id]);
      
      // Get updated event
      const updatedEventResult = await client.query(getEventQuery, [id]);
      const updatedEvent = updatedEventResult.rows[0];
      
      res.json({ 
        success: true, 
        message: 'Vote recorded successfully',
        event: updatedEvent
      });
    } catch (err) {
      console.error('Vote for event error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
};

module.exports = { 
  router, 
  setDependencies
};