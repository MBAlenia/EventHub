const express = require('express');
const router = express.Router();

// We'll pass the database client and authenticateToken middleware as parameters
let client;
let authenticateToken;
let authorizeAdmin;

const setDependencies = (dbClient, authMiddleware, adminMiddleware) => {
  client = dbClient;
  authenticateToken = authMiddleware;
  authorizeAdmin = adminMiddleware;
  
  // Define routes after dependencies are set
  defineRoutes();
};

// Function to define routes after dependencies are set
const defineRoutes = () => {
  // Register user for an event
  router.post('/:id/register', authenticateToken, async (req, res) => {
    try {
      const { id: eventId } = req.params;
      const { userId } = req.body;
      
      // Check if the event exists
      const getEventQuery = 'SELECT * FROM events WHERE id = $1';
      const eventResult = await client.query(getEventQuery, [eventId]);
      
      if (eventResult.rows.length === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }
      
      const event = eventResult.rows[0];
      
      // Check if user is already registered
      const checkRegistrationQuery = 'SELECT * FROM event_registrations WHERE event_id = $1 AND user_id = $2';
      const registrationResult = await client.query(checkRegistrationQuery, [eventId, userId]);
      
      if (registrationResult.rows.length > 0) {
        // If already registered, just update the favorite status to false if it was a favorite
        const updateRegistrationQuery = 'UPDATE event_registrations SET is_favorite = false WHERE event_id = $1 AND user_id = $2';
        await client.query(updateRegistrationQuery, [eventId, userId]);
        
        return res.status(400).json({ error: 'ALREADY_REGISTERED', message: 'User already registered for this event' });
      }
      
      // Check if event is full
      if (event.participants >= event.maxparticipants) {
        return res.status(400).json({ error: 'EVENT_FULL', message: 'Event is full' });
      }
      
      // Register user for the event
      const insertRegistrationQuery = `
        INSERT INTO event_registrations (event_id, user_id, registration_date, is_favorite)
        VALUES ($1, $2, $3, $4)
        RETURNING *
      `;
      
      const registrationValues = [
        eventId,
        userId,
        new Date().toISOString(),
        false // Not a favorite by default when registering
      ];
      
      await client.query(insertRegistrationQuery, registrationValues);
      
      // Update event participant count
      const updateEventQuery = 'UPDATE events SET participants = participants + 1 WHERE id = $1';
      await client.query(updateEventQuery, [eventId]);
      
      // Get updated event
      const updatedEventResult = await client.query(getEventQuery, [eventId]);
      const updatedEvent = updatedEventResult.rows[0];
      
      // Create notification for the registered user
      try {
        const getUserQuery = 'SELECT * FROM users WHERE id = $1';
        const userResult = await client.query(getUserQuery, [userId]);
        
        if (userResult.rows.length > 0) {
          const user = userResult.rows[0];
          const insertNotificationQuery = `
            INSERT INTO notifications (userId, title, message, type, read, timestamp)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
          `;
          
          const notificationValues = [
            userId,
            'Inscription confirmée',
            `Vous êtes inscrit à l'événement "${updatedEvent.title}"`,
            'success',
            0, // unread
            new Date().toISOString()
          ];
          
          await client.query(insertNotificationQuery, notificationValues);
          
          // Create notification for the event organizer
          try {
            const organizerId = updatedEvent.organizer; // Assuming organizer is stored as user ID
            if (organizerId && organizerId !== userId) {
              const organizerNotificationValues = [
                organizerId,
                'Nouvelle inscription',
                `${user.name} s'est inscrit à votre événement "${updatedEvent.title}"`,
                'info',
                0, // unread
                new Date().toISOString()
              ];
              
              await client.query(insertNotificationQuery, organizerNotificationValues);
            }
          } catch (organizerNotificationError) {
            console.error('Error creating organizer notification:', organizerNotificationError);
            // Continue execution even if notification fails
          }
        }
      } catch (notificationError) {
        console.error('Error creating registration notification:', notificationError);
        // Continue execution even if notification fails
      }
      
      res.status(201).json({ 
        message: 'User registered for event successfully',
        event: updatedEvent
      });
    } catch (err) {
      console.error('Register for event error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Unregister user from an event
  router.post('/:id/unregister', authenticateToken, async (req, res) => {
    try {
      const { id: eventId } = req.params;
      const { userId } = req.body;
      
      // Check if the event exists
      const getEventQuery = 'SELECT * FROM events WHERE id = $1';
      const eventResult = await client.query(getEventQuery, [eventId]);
      
      if (eventResult.rows.length === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }
      
      // Check if user is registered
      const checkRegistrationQuery = 'SELECT * FROM event_registrations WHERE event_id = $1 AND user_id = $2';
      const registrationResult = await client.query(checkRegistrationQuery, [eventId, userId]);
      
      if (registrationResult.rows.length === 0) {
        return res.status(400).json({ error: 'NOT_REGISTERED', message: 'User is not registered for this event' });
      }
      
      // Check if this was a favorite
      const isFavorite = registrationResult.rows[0].is_favorite;
      
      if (isFavorite) {
        // If it was a favorite, just update the registration status but keep it as favorite
        const updateRegistrationQuery = 'UPDATE event_registrations SET registration_date = NULL WHERE event_id = $1 AND user_id = $2';
        await client.query(updateRegistrationQuery, [eventId, userId]);
      } else {
        // If it wasn't a favorite, remove the registration entirely
        const deleteRegistrationQuery = 'DELETE FROM event_registrations WHERE event_id = $1 AND user_id = $2';
        await client.query(deleteRegistrationQuery, [eventId, userId]);
        
        // Update event participant count
        const updateEventQuery = 'UPDATE events SET participants = participants - 1 WHERE id = $1';
        await client.query(updateEventQuery, [eventId]);
      }
      
      // Get updated event
      const updatedEventResult = await client.query(getEventQuery, [eventId]);
      const updatedEvent = updatedEventResult.rows[0];
      
      res.json({ 
        message: 'User unregistered from event successfully',
        event: updatedEvent
      });
    } catch (err) {
      console.error('Unregister from event error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Add event to favorites
  router.post('/:id/favorite', authenticateToken, async (req, res) => {
    try {
      const { id: eventId } = req.params;
      const { userId } = req.body;
      
      // Check if the event exists
      const getEventQuery = 'SELECT * FROM events WHERE id = $1';
      const eventResult = await client.query(getEventQuery, [eventId]);
      
      if (eventResult.rows.length === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }
      
      // Check if user already has a registration record for this event
      const checkRegistrationQuery = 'SELECT * FROM event_registrations WHERE event_id = $1 AND user_id = $2';
      const registrationResult = await client.query(checkRegistrationQuery, [eventId, userId]);
      
      if (registrationResult.rows.length > 0) {
        // If already registered, update the favorite status
        const updateRegistrationQuery = 'UPDATE event_registrations SET is_favorite = true WHERE event_id = $1 AND user_id = $2';
        await client.query(updateRegistrationQuery, [eventId, userId]);
      } else {
        // If not registered, create a new registration record with favorite status
        const insertRegistrationQuery = `
          INSERT INTO event_registrations (event_id, user_id, registration_date, is_favorite)
          VALUES ($1, $2, NULL, $3)
          RETURNING *
        `;
        
        const registrationValues = [
          eventId,
          userId,
          null, // No registration date for favorites
          true // Mark as favorite
        ];
        
        await client.query(insertRegistrationQuery, registrationValues);
      }
      
      res.status(200).json({ message: 'Event added to favorites successfully' });
    } catch (err) {
      console.error('Add to favorites error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Remove event from favorites
  router.post('/:id/unfavorite', authenticateToken, async (req, res) => {
    try {
      const { id: eventId } = req.params;
      const { userId } = req.body;
      
      // Check if the event exists
      const getEventQuery = 'SELECT * FROM events WHERE id = $1';
      const eventResult = await client.query(getEventQuery, [eventId]);
      
      if (eventResult.rows.length === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }
      
      // Check if user has a registration record for this event
      const checkRegistrationQuery = 'SELECT * FROM event_registrations WHERE event_id = $1 AND user_id = $2';
      const registrationResult = await client.query(checkRegistrationQuery, [eventId, userId]);
      
      if (registrationResult.rows.length === 0) {
        return res.status(400).json({ error: 'NO_RECORD', message: 'User has no record for this event' });
      }
      
      // Check if user is registered for the event
      const registration = registrationResult.rows[0];
      if (registration.registration_date) {
        // If registered, just update the favorite status
        const updateRegistrationQuery = 'UPDATE event_registrations SET is_favorite = false WHERE event_id = $1 AND user_id = $2';
        await client.query(updateRegistrationQuery, [eventId, userId]);
      } else {
        // If not registered (only favorited), remove the record entirely
        const deleteRegistrationQuery = 'DELETE FROM event_registrations WHERE event_id = $1 AND user_id = $2';
        await client.query(deleteRegistrationQuery, [eventId, userId]);
      }
      
      res.status(200).json({ message: 'Event removed from favorites successfully' });
    } catch (err) {
      console.error('Remove from favorites error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Get user's favorite events
  router.get('/user/:userId/favorites', authenticateToken, async (req, res) => {
    try {
      const { userId } = req.params;
      
      // Get favorite events for the user
      const getFavoriteEventsQuery = `
        SELECT e.*, 
               er.registration_date as registration_date
        FROM events e
        JOIN event_registrations er ON e.id = er.event_id
        WHERE er.user_id = $1 AND er.is_favorite = true
        ORDER BY e.date ASC
      `;
      
      const eventsResult = await client.query(getFavoriteEventsQuery, [userId]);
      
      res.json(eventsResult.rows);
    } catch (err) {
      console.error('Get favorite events error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Get event participants (admin only)
  router.get('/:id/participants', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
      const { id: eventId } = req.params;
      
      // Check if the event exists
      const getEventQuery = 'SELECT * FROM events WHERE id = $1';
      const eventResult = await client.query(getEventQuery, [eventId]);
      
      if (eventResult.rows.length === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }
      
      // Get participants
      const getParticipantsQuery = `
        SELECT u.id, u.name, u.email, u.role, er.registration_date
        FROM event_registrations er
        JOIN users u ON er.user_id = u.id
        WHERE er.event_id = $1 AND er.registration_date IS NOT NULL
        ORDER BY er.registration_date
      `;
      
      const participantsResult = await client.query(getParticipantsQuery, [eventId]);
      
      res.json(participantsResult.rows);
    } catch (err) {
      console.error('Get event participants error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Add participant to event (admin only)
  router.post('/:id/participants', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
      const { id: eventId } = req.params;
      const { userId } = req.body;
      
      // Check if the event exists
      const getEventQuery = 'SELECT * FROM events WHERE id = $1';
      const eventResult = await client.query(getEventQuery, [eventId]);
      
      if (eventResult.rows.length === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }
      
      const event = eventResult.rows[0];
      
      // Check if user is already registered
      const checkRegistrationQuery = 'SELECT * FROM event_registrations WHERE event_id = $1 AND user_id = $2';
      const registrationResult = await client.query(checkRegistrationQuery, [eventId, userId]);
      
      if (registrationResult.rows.length > 0) {
        // If already registered, return an error
        if (registrationResult.rows[0].registration_date) {
          return res.status(400).json({ error: 'User already registered for this event' });
        }
        // If only favorited, update the registration date
        const updateRegistrationQuery = 'UPDATE event_registrations SET registration_date = $3 WHERE event_id = $1 AND user_id = $2';
        await client.query(updateRegistrationQuery, [eventId, userId, new Date().toISOString()]);
      } else {
        // If not registered, create a new registration
        const insertRegistrationQuery = `
          INSERT INTO event_registrations (event_id, user_id, registration_date, is_favorite)
          VALUES ($1, $2, $3, $4)
          RETURNING *
        `;
        
        const registrationValues = [
          eventId,
          userId,
          new Date().toISOString(),
          false // Not a favorite by default when added by admin
        ];
        
        await client.query(insertRegistrationQuery, registrationValues);
      }
      
      // Update event participant count
      const updateEventQuery = 'UPDATE events SET participants = participants + 1 WHERE id = $1';
      await client.query(updateEventQuery, [eventId]);
      
      // Get updated event
      const updatedEventResult = await client.query(getEventQuery, [eventId]);
      const updatedEvent = updatedEventResult.rows[0];
      
      res.status(201).json({ 
        message: 'Participant added to event successfully',
        event: updatedEvent
      });
    } catch (err) {
      console.error('Add participant to event error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Remove participant from event (admin only)
  router.delete('/:id/participants/:userId', authenticateToken, authorizeAdmin, async (req, res) => {
    try {
      const { id: eventId, userId } = req.params;
      
      // Check if the event exists
      const getEventQuery = 'SELECT * FROM events WHERE id = $1';
      const eventResult = await client.query(getEventQuery, [eventId]);
      
      if (eventResult.rows.length === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }
      
      // Check if user is registered
      const checkRegistrationQuery = 'SELECT * FROM event_registrations WHERE event_id = $1 AND user_id = $2 AND registration_date IS NOT NULL';
      const registrationResult = await client.query(checkRegistrationQuery, [eventId, userId]);
      
      if (registrationResult.rows.length === 0) {
        return res.status(400).json({ error: 'User is not registered for this event' });
      }
      
      // Check if user has favorited this event
      const registration = registrationResult.rows[0];
      if (registration.is_favorite) {
        // If favorited, just set registration_date to NULL but keep the record
        const updateRegistrationQuery = 'UPDATE event_registrations SET registration_date = NULL WHERE event_id = $1 AND user_id = $2';
        await client.query(updateRegistrationQuery, [eventId, userId]);
      } else {
        // If not favorited, remove the record entirely
        const deleteRegistrationQuery = 'DELETE FROM event_registrations WHERE event_id = $1 AND user_id = $2';
        await client.query(deleteRegistrationQuery, [eventId, userId]);
      }
      
      // Update event participant count
      const updateEventQuery = 'UPDATE events SET participants = participants - 1 WHERE id = $1';
      await client.query(updateEventQuery, [eventId]);
      
      // Get updated event
      const updatedEventResult = await client.query(getEventQuery, [eventId]);
      const updatedEvent = updatedEventResult.rows[0];
      
      res.json({ 
        message: 'Participant removed from event successfully',
        event: updatedEvent
      });
    } catch (err) {
      console.error('Remove participant from event error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  
  // Get events for a specific user
  router.get('/user/:userId/events', authenticateToken, async (req, res) => {
    try {
      const { userId } = req.params;
      
      // Get events for the user
      const getUserEventsQuery = `
        SELECT e.*, 
               er.registration_date as registration_date
        FROM events e
        JOIN event_registrations er ON e.id = er.event_id
        WHERE er.user_id = $1 AND er.registration_date IS NOT NULL
        ORDER BY e.date ASC
      `;
      
      const eventsResult = await client.query(getUserEventsQuery, [userId]);
      
      res.json(eventsResult.rows);
    } catch (err) {
      console.error('Get user events error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
};

module.exports = { 
  router, 
  setDependencies
};