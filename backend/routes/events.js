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
  router.get('/', authenticateToken, async (req, res) => {
    try {
      const { search, category, startDate, endDate, status, minParticipants, maxParticipants, organizer, location, site } = req.query;
      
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
      
      // Add status filter
      if (status && status !== 'all') {
        const statusIndex = values.length + 1;
        conditions.push(`status = $${statusIndex}`);
        values.push(status);
      }
      
      // Add organizer filter
      if (organizer) {
        const organizerIndex = values.length + 1;
        conditions.push(`organizer ILIKE $${organizerIndex}`);
        values.push(`%${organizer}%`);
      }
      
      // Add location filter
      if (location) {
        const locationIndex = values.length + 1;
        conditions.push(`location ILIKE $${locationIndex}`);
        values.push(`%${location}%`);
      }
      
      // Add site filter with proper access control
      if (req.user) {
        // For authenticated users, filter by site unless they are super-admin
        if (req.user.role !== 'super-admin') {
          // If no specific site filter was provided, filter by user's sites or accessibleToAllSites
          if (!site || site === 'all') {
            // Get user's sites
            const userSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1';
            const userSitesResult = await client.query(userSitesQuery, [req.user.userId]);
            const userSites = userSitesResult.rows.map(row => row.site);
            
            if (userSites.length > 0) {
              const placeholders = userSites.map((_, i) => `$${values.length + i + 1}`).join(', ');
              const siteCondition = `site IN (${placeholders})`;
              const accessibleCondition = 'accessibleToAllSites = true';
              conditions.push(`(${siteCondition} OR ${accessibleCondition})`);
              values.push(...userSites);
            } else {
              // If user has no sites, only show accessibleToAllSites events
              conditions.push('accessibleToAllSites = true');
            }
          } else {
            // If a specific site filter was provided, check if user belongs to that site
            const userSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1 AND site = $2';
            const userSitesResult = await client.query(userSitesQuery, [req.user.userId, site]);
            
            // For all users (including admins), if they specify a site filter, 
            // they should only see events from that site if they belong to it
            // OR if the event is accessible to all sites
            if (userSitesResult.rows.length === 0 && site !== 'all') {
              // User doesn't belong to the specified site and it's not 'all'
              // Only show events that are accessible to all sites and match the specified site
              conditions.push('accessibleToAllSites = true');
              // And also filter by the specified site
              const siteIndex = values.length + 1;
              conditions.push(`site = $${siteIndex}`);
              values.push(site);
            } else {
              // User belongs to the specified site or site is 'all'
              // No additional conditions needed, the site filter is already applied
            }
          }
        }
      } else {
        // For unauthenticated users, if a site filter is provided, use it
        // Otherwise, they can see all events (in a real app, you might want to restrict this)
        if (site && site !== 'all') {
          const siteIndex = values.length + 1;
          conditions.push(`site = $${siteIndex}`);
          values.push(site);
        }
      }
      
      // Add participant count filters
      if (minParticipants) {
        const minParticipantsIndex = values.length + 1;
        conditions.push(`participants >= $${minParticipantsIndex}`);
        values.push(minParticipants);
      }
      
      if (maxParticipants) {
        const maxParticipantsIndex = values.length + 1;
        conditions.push(`participants <= $${maxParticipantsIndex}`);
        values.push(maxParticipants);
      }
      
      // Add WHERE clause if there are conditions
      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }
      
      // Add ORDER BY clause
      query += ' ORDER BY date ASC';
      
      const result = await client.query(query, values);
      
      // If user is authenticated, add registration status to each event
      if (req.user) {
        const eventsWithRegistrationStatus = await Promise.all(result.rows.map(async (event) => {
          try {
            // Check if user is registered for this event
            const registrationCheckQuery = 'SELECT * FROM event_registrations WHERE event_id = $1 AND user_id = $2';
            const registrationResult = await client.query(registrationCheckQuery, [event.id, req.user.userId]);
            return {
              ...event,
              isRegistered: registrationResult.rows.length > 0
            };
          } catch (err) {
            console.error('Error checking registration status:', err);
            return {
              ...event,
              isRegistered: false
            };
          }
        }));
        
        res.json(eventsWithRegistrationStatus);
      } else {
        // For unauthenticated users, just return events without registration status
        res.json(result.rows.map(event => ({
          ...event,
          isRegistered: false
        })));
      }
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
      
      const event = result.rows[0];
      
      // If user is authenticated, add registration status to the event
      if (req.user) {
        try {
          // Check if user is registered for this event
          const registrationCheckQuery = 'SELECT * FROM event_registrations WHERE event_id = $1 AND user_id = $2';
          const registrationResult = await client.query(registrationCheckQuery, [event.id, req.user.userId]);
          event.isRegistered = registrationResult.rows.length > 0;
        } catch (err) {
          console.error('Error checking registration status:', err);
          event.isRegistered = false;
        }
      } else {
        // For unauthenticated users, set registration status to false
        event.isRegistered = false;
      }
      
      // For authenticated users, check if they can view this event based on their sites
      if (req.user && req.user.role !== 'super-admin') {
        // Get user's sites
        const userSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1';
        const userSitesResult = await client.query(userSitesQuery, [req.user.userId]);
        const userSites = userSitesResult.rows.map(row => row.site);
        
        // Check if user can access this event
        const canAccessEvent = userSites.includes(event.site) || event.accessibleToAllSites;
        if (!canAccessEvent) {
          return res.status(403).json({ error: 'Access denied. You do not have permission to view this event.' });
        }
      }
      
      res.json(event);
    } catch (err) {
      console.error('Get event error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Create a new event
  router.post('/', authenticateToken, async (req, res) => {
    try {
      // Check if user is admin, organizer, or super-admin
      if (req.user.role !== 'admin' && req.user.role !== 'organizer' && req.user.role !== 'super-admin') {
        return res.status(403).json({ error: 'Access denied. Only admins, organizers, and super-admins can create events.' });
      }
      
      const {
        title, description, date, time, endDate, endTime, location, createdBy,
        maxParticipants, minParticipants, budget, status, category, image,
        registrationDeadline, waitlistEnabled, allowPlusOnes, departmentRestriction,
        prerequisites, difficulty, dressCode, transportProvided, accommodationProvided,
        mealsIncluded, insuranceProvided, contactEmergency, pricePerParticipant,
        depositRequired, paymentMethods, cancellationPolicy, additionalFees,
        eventType, recurrencePattern, externalPartners, approvedBy, approvedAt,
        site, siteColor, siteFlag, withdrawalPeriod, penaltyPoints, accessibleToAllSites
      } = req.body;
      
      // For super-admins, they can create events for any site
      // For admins, check if they can create events for the specified site
      if (req.user.role === 'admin') {
        // If no site is specified, use the admin's primary site
        const eventSite = site || (req.user.sites && req.user.sites.length > 0 ? req.user.sites[0] : 'France');
        
        // Check if admin can manage events for this site
        const userSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1 AND site = $2';
        const userSitesResult = await client.query(userSitesQuery, [req.user.userId, eventSite]);
        
        if (userSitesResult.rows.length === 0) {
          return res.status(403).json({ error: 'Access denied. Admins can only create events for their own sites.' });
        }
      } else if (req.user.role === 'organizer') {
        // Organizers can only create events for their own sites
        const eventSite = site || (req.user.sites && req.user.sites.length > 0 ? req.user.sites[0] : 'France');
        
        const userSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1 AND site = $2';
        const userSitesResult = await client.query(userSitesQuery, [req.user.userId, eventSite]);
        
        if (userSitesResult.rows.length === 0) {
          return res.status(403).json({ error: 'Access denied. Organizers can only create events for their own sites.' });
        }
      }
      // Super-admins can create events for any site, no additional checks needed
      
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
      
      // Site validation
      const validSites = ['France', 'Portugal', 'Spain', 'United Kingdom'];
      const eventSite = site || (req.user.sites && req.user.sites.length > 0 ? req.user.sites[0] : 'France');
      if (!eventSite || !validSites.includes(eventSite)) {
        errors.push('Un site valide est requis');
      }
      
      // Site color and flag validation
      let eventSiteColor = siteColor;
      let eventSiteFlag = siteFlag;
      
      // Set default color and flag based on site if not provided
      if (!eventSiteColor || !eventSiteFlag) {
        switch (eventSite) {
          case 'France':
            eventSiteColor = eventSiteColor || '#0055A4';
            eventSiteFlag = eventSiteFlag || '🇫🇷';
            break;
          case 'Spain':
            eventSiteColor = eventSiteColor || '#AA151B';
            eventSiteFlag = eventSiteFlag || '🇪🇸';
            break;
          case 'Portugal':
            eventSiteColor = eventSiteColor || '#FF0000';
            eventSiteFlag = eventSiteFlag || '🇵🇹';
            break;
          case 'United Kingdom':
            eventSiteColor = eventSiteColor || '#00247D';
            eventSiteFlag = eventSiteFlag || '🇬🇧';
            break;
          default:
            eventSiteColor = eventSiteColor || '#000000';
            eventSiteFlag = eventSiteFlag || '🏳️';
        }
      }
      
      if (errors.length > 0) {
        return res.status(400).json({ error: 'Validation failed', details: errors });
      }
      
      // Insert event
      const insertEventQuery = `
        INSERT INTO events (
          title, description, date, time, enddate, endtime, location, createdby,
          maxparticipants, minparticipants, budget, status, category, image,
          registrationdeadline, waitlistenabled, allowplusones, departmentrestriction,
          prerequisites, difficulty, dresscode, transportprovided, accommodationprovided,
          mealsincluded, insuranceprovided, contactemergency, priceperparticipant,
          depositrequired, paymentmethods, cancellationpolicy, additionalfees,
          eventtype, recurrencepattern, externalpartners, approvedby, approvedat,
          site, sitecolor, siteflag, withdrawalperiod, penaltypoints, accessibletoallsites
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
          $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38,
          $39, $40, $41, $42
        ) RETURNING *
      `;
      
      const eventValues = [
        title, description, date, time, endDate, endTime, location, createdBy,
        maxParticipants, minParticipants, budget, status, category, image,
        registrationDeadline, waitlistEnabled, allowPlusOnes, departmentRestriction,
        prerequisites, difficulty, dressCode, transportProvided, accommodationProvided,
        mealsIncluded, insuranceProvided, contactEmergency, pricePerParticipant,
        depositRequired, paymentMethods, cancellationPolicy, additionalFees,
        eventType, recurrencePattern, externalPartners, approvedBy, approvedAt,
        eventSite, eventSiteColor, eventSiteFlag, withdrawalPeriod, penaltyPoints, accessibleToAllSites
      ];
      
      const insertResult = await client.query(insertEventQuery, eventValues);
      const event = insertResult.rows[0];
      
      res.status(201).json(event);
    } catch (err) {
      console.error('Create event error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Update an event
  router.put('/:id', authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if user is admin, organizer, or super-admin
      if (req.user.role !== 'admin' && req.user.role !== 'organizer' && req.user.role !== 'super-admin') {
        return res.status(403).json({ error: 'Access denied. Only admins, organizers, and super-admins can update events.' });
      }
      
      // Get the existing event
      const getEventQuery = 'SELECT * FROM events WHERE id = $1';
      const eventResult = await client.query(getEventQuery, [id]);
      
      if (eventResult.rows.length === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }
      
      const existingEvent = eventResult.rows[0];
      
      // Check if user has permission to update this event
      if (req.user.role === 'admin') {
        // Admins can only update events from their own sites
        const userSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1 AND site = $2';
        const userSitesResult = await client.query(userSitesQuery, [req.user.userId, existingEvent.site]);
        
        if (userSitesResult.rows.length === 0) {
          return res.status(403).json({ error: 'Access denied. Admins can only update events from their own site.' });
        }
      } else if (req.user.role === 'organizer') {
        // Organizers can only update events from their own sites
        const userSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1 AND site = $2';
        const userSitesResult = await client.query(userSitesQuery, [req.user.userId, existingEvent.site]);
        
        if (userSitesResult.rows.length === 0) {
          return res.status(403).json({ error: 'Access denied. Organizers can only update events from their own site.' });
        }
      }
      // Super-admins can update events from any site
      
      // Handle partial updates - only update fields that are provided
      const {
        title, description, date, time, endDate, endTime, location, createdBy,
        maxParticipants, minParticipants, budget, status, category, image,
        registrationDeadline, waitlistEnabled, allowPlusOnes, departmentRestriction,
        prerequisites, difficulty, dressCode, transportProvided, accommodationProvided,
        mealsIncluded, insuranceProvided, contactEmergency, pricePerParticipant,
        depositRequired, paymentMethods, cancellationPolicy, additionalFees,
        eventType, recurrencePattern, externalPartners, approvedBy, approvedAt,
        site, siteColor, siteFlag, withdrawalPeriod, penaltyPoints, accessibleToAllSites
      } = req.body;
      
      // Build dynamic update query based on provided fields
      const updateFields = [];
      const updateValues = [];
      let valueIndex = 1;
      
      // Helper function to add field to update query
      const addField = (field, value) => {
        if (value !== undefined) {
          updateFields.push(`${field} = $${valueIndex}`);
          updateValues.push(value);
          valueIndex++;
        }
      };
      
      // Add fields to update query only if they are provided
      addField('title', title);
      addField('description', description);
      addField('date', date);
      addField('time', time);
      addField('enddate', endDate);
      addField('endtime', endTime);
      addField('location', location);
      addField('createdby', createdBy);
      addField('maxparticipants', maxParticipants);
      addField('minparticipants', minParticipants);
      addField('budget', budget);
      addField('status', status);
      addField('category', category);
      addField('image', image);
      addField('registrationdeadline', registrationDeadline);
      addField('waitlistenabled', waitlistEnabled);
      addField('allowplusones', allowPlusOnes);
      addField('departmentrestriction', departmentRestriction);
      addField('prerequisites', prerequisites);
      addField('difficulty', difficulty);
      addField('dresscode', dressCode);
      addField('transportprovided', transportProvided);
      addField('accommodationprovided', accommodationProvided);
      addField('mealsincluded', mealsIncluded);
      addField('insuranceprovided', insuranceProvided);
      addField('contactemergency', contactEmergency);
      addField('priceperparticipant', pricePerParticipant);
      addField('depositrequired', depositRequired);
      addField('paymentmethods', paymentMethods);
      addField('cancellationpolicy', cancellationPolicy);
      addField('additionalfees', additionalFees);
      addField('eventtype', eventType);
      addField('recurrencepattern', recurrencePattern);
      addField('externalpartners', externalPartners);
      addField('approvedby', approvedBy);
      addField('approvedat', approvedAt);
      
      // Site validation for updates
      const validSites = ['France', 'Portugal', 'Spain', 'United Kingdom'];
      const eventSite = site || existingEvent.site;
      if (site && !validSites.includes(eventSite)) {
        return res.status(400).json({ error: 'Invalid site' });
      }
      
      // Site color and flag validation
      let eventSiteColor = siteColor || existingEvent.sitecolor;
      let eventSiteFlag = siteFlag || existingEvent.siteflag;
      
      // Set default color and flag based on site if not provided
      if (site && (!siteColor || !siteFlag)) {
        switch (eventSite) {
          case 'France':
            eventSiteColor = siteColor || '#0055A4';
            eventSiteFlag = siteFlag || '🇫🇷';
            break;
          case 'Spain':
            eventSiteColor = siteColor || '#AA151B';
            eventSiteFlag = siteFlag || '🇪🇸';
            break;
          case 'Portugal':
            eventSiteColor = siteColor || '#FF0000';
            eventSiteFlag = siteFlag || '🇵🇹';
            break;
          case 'United Kingdom':
            eventSiteColor = siteColor || '#00247D';
            eventSiteFlag = siteFlag || '🇬🇧';
            break;
          default:
            eventSiteColor = siteColor || '#000000';
            eventSiteFlag = siteFlag || '🏳️';
        }
      }
      
      // Add site-related fields
      addField('site', eventSite);
      addField('sitecolor', eventSiteColor);
      addField('siteflag', eventSiteFlag);
      addField('withdrawalperiod', withdrawalPeriod);
      addField('penaltypoints', penaltyPoints);
      addField('accessibletoallsites', accessibleToAllSites);
      
      // Always update the updatedAt timestamp
      updateFields.push('updatedat = $' + valueIndex);
      updateValues.push(new Date());
      valueIndex++;
      
      // Add the event ID for the WHERE clause
      updateValues.push(id);
      
      // If no fields to update, return the existing event
      if (updateFields.length === 1) { // Only updatedat field
        return res.json(existingEvent);
      }
      
      // Build the update query
      const updateEventQuery = `
        UPDATE events SET
          ${updateFields.join(', ')}
        WHERE id = $${valueIndex}
        RETURNING *
      `;
      
      const updateResult = await client.query(updateEventQuery, updateValues);
      const updatedEvent = updateResult.rows[0];
      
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
      
      // Check if user is admin, organizer, or super-admin
      if (req.user.role !== 'admin' && req.user.role !== 'organizer' && req.user.role !== 'super-admin') {
        return res.status(403).json({ error: 'Access denied. Only admins, organizers, and super-admins can delete events.' });
      }
      
      // Get the existing event
      const getEventQuery = 'SELECT * FROM events WHERE id = $1';
      const eventResult = await client.query(getEventQuery, [id]);
      
      if (eventResult.rows.length === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }
      
      const existingEvent = eventResult.rows[0];
      
      // Check if user has permission to delete this event
      if (req.user.role === 'admin') {
        // Admins can only delete events from their own sites
        const userSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1 AND site = $2';
        const userSitesResult = await client.query(userSitesQuery, [req.user.userId, existingEvent.site]);
        
        if (userSitesResult.rows.length === 0) {
          return res.status(403).json({ error: 'Access denied. Admins can only delete events from their own site.' });
        }
      } else if (req.user.role === 'organizer') {
        // Organizers can only delete events from their own sites
        const userSitesQuery = 'SELECT site FROM user_sites WHERE user_id = $1 AND site = $2';
        const userSitesResult = await client.query(userSitesQuery, [req.user.userId, existingEvent.site]);
        
        if (userSitesResult.rows.length === 0) {
          return res.status(403).json({ error: 'Access denied. Organizers can only delete events from their own site.' });
        }
      }
      // Super-admins can delete events from any site
      
      // Delete event
      const deleteEventQuery = 'DELETE FROM events WHERE id = $1 RETURNING *';
      const deleteResult = await client.query(deleteEventQuery, [id]);
      const deletedEvent = deleteResult.rows[0];
      
      res.json({ message: 'Event deleted successfully', event: deletedEvent });
    } catch (err) {
      console.error('Delete event error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
};

module.exports = { router, setDependencies };