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
        return res.status(400).json({ error: 'User already registered for this event' });
      }
      
      // Check if event is full
      if (event.participants >= event.maxparticipants) {
        return res.status(400).json({ error: 'Event is full' });
      }
      
      // Register user for the event
      const insertRegistrationQuery = `
        INSERT INTO event_registrations (event_id, user_id, registration_date)
        VALUES ($1, $2, $3)
        RETURNING *
      `;
      
      const registrationValues = [
        eventId,
        userId,
        new Date().toISOString()
      ];
      
      await client.query(insertRegistrationQuery, registrationValues);
      
      // Update event participant count
      const updateEventQuery = 'UPDATE events SET participants = participants + 1 WHERE id = $1';
      await client.query(updateEventQuery, [eventId]);
      
      // Get updated event
      const updatedEventResult = await client.query(getEventQuery, [eventId]);
      const updatedEvent = updatedEventResult.rows[0];
      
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
        return res.status(400).json({ error: 'User is not registered for this event' });
      }
      
      // Unregister user from the event
      const deleteRegistrationQuery = 'DELETE FROM event_registrations WHERE event_id = $1 AND user_id = $2';
      await client.query(deleteRegistrationQuery, [eventId, userId]);
      
      // Update event participant count
      const updateEventQuery = 'UPDATE events SET participants = participants - 1 WHERE id = $1';
      await client.query(updateEventQuery, [eventId]);
      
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
        WHERE er.event_id = $1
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
        return res.status(400).json({ error: 'User already registered for this event' });
      }
      
      // Check if event is full
      if (event.participants >= event.maxparticipants) {
        return res.status(400).json({ error: 'Event is full' });
      }
      
      // Register user for the event
      const insertRegistrationQuery = `
        INSERT INTO event_registrations (event_id, user_id, registration_date)
        VALUES ($1, $2, $3)
        RETURNING *
      `;
      
      const registrationValues = [
        eventId,
        userId,
        new Date().toISOString()
      ];
      
      await client.query(insertRegistrationQuery, registrationValues);
      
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
      const checkRegistrationQuery = 'SELECT * FROM event_registrations WHERE event_id = $1 AND user_id = $2';
      const registrationResult = await client.query(checkRegistrationQuery, [eventId, userId]);
      
      if (registrationResult.rows.length === 0) {
        return res.status(400).json({ error: 'User is not registered for this event' });
      }
      
      // Unregister user from the event
      const deleteRegistrationQuery = 'DELETE FROM event_registrations WHERE event_id = $1 AND user_id = $2';
      await client.query(deleteRegistrationQuery, [eventId, userId]);
      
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
        WHERE er.user_id = $1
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