const { sendEventReminder, sendEventCreationNotification, sendRegistrationConfirmation, sendEventCancellationNotification } = require('./emailService');

// Function to send event reminders periodically
const sendEventReminders = async (client) => {
  try {
    console.log('Checking for events needing reminders...');
    
    // Get events that are happening in 1-2 days and haven't had reminders sent yet
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowString = tomorrow.toISOString().split('T')[0];
    
    const getEventsQuery = `
      SELECT e.id, e.title, e.date, e.time, e.location, e.site, e.siteColor, e.siteFlag,
             er.user_id, u.email, u.name
      FROM events e
      JOIN event_registrations er ON e.id = er.event_id
      JOIN users u ON er.user_id = u.id
      WHERE e.date = $1 
      AND er.reminder_sent = false
      AND er.registration_date IS NOT NULL
    `;
    
    const eventsResult = await client.query(getEventsQuery, [tomorrowString]);
    
    console.log(`Found ${eventsResult.rows.length} event registrations needing reminders`);
    
    // Send reminders and update the database
    for (const row of eventsResult.rows) {
      try {
        // Send email reminder
        await sendEventReminder(
          row.email,
          row.title,
          `${row.date} at ${row.time}`,
          row.location
        );
        
        // Update the registration to mark reminder as sent
        const updateRegistrationQuery = `
          UPDATE event_registrations 
          SET reminder_sent = true 
          WHERE event_id = $1 AND user_id = $2
        `;
        await client.query(updateRegistrationQuery, [row.id, row.user_id]);
        
        console.log(`Sent reminder to ${row.name} (${row.email}) for event "${row.title}"`);
      } catch (error) {
        console.error(`Error sending reminder to ${row.email}:`, error.message);
        // Continue with other reminders even if one fails
      }
    }
  } catch (error) {
    console.error('Error in sendEventReminders:', error.message);
    // Don't throw error to prevent app crash, just log it
  }
};

// Function to send event creation notifications
const sendEventCreationNotifications = async (client, eventId) => {
  try {
    // Get the newly created event
    const getEventQuery = 'SELECT * FROM events WHERE id = $1';
    const eventResult = await client.query(getEventQuery, [eventId]);
    
    if (eventResult.rows.length === 0) {
      console.error('Event not found for notification');
      return;
    }
    
    const event = eventResult.rows[0];
    
    // Get all users (or filter by site for admins)
    let getUsersQuery = 'SELECT id, email, name FROM users';
    let usersResult;
    
    if (event.site) {
      // For site-specific events, only notify users from the same site
      getUsersQuery += ' WHERE u.site = $1 OR u.role = $2';
      usersResult = await client.query(getUsersQuery, [event.site, 'admin']);
    } else {
      // For general events, notify all users
      usersResult = await client.query(getUsersQuery);
    }
    
    console.log(`Sending creation notifications for event "${event.title}" to ${usersResult.rows.length} users`);
    
    // Send notifications to all users
    for (const user of usersResult.rows) {
      try {
        await sendEventCreationNotification(
          user.email,
          event.title,
          `${event.date} at ${event.time}`,
          event.location
        );
        console.log(`Sent creation notification to ${user.name} (${user.email}) for event "${event.title}"`);
      } catch (error) {
        console.error(`Error sending creation notification to ${user.email}:`, error.message);
        // Continue with other users even if one fails
      }
    }
  } catch (error) {
    console.error('Error in sendEventCreationNotifications:', error.message);
    // Don't throw error to prevent app crash, just log it
  }
};

// Function to send registration confirmation
const sendRegistrationConfirmationEmail = async (client, eventId, userId) => {
  try {
    // Get event details
    const getEventQuery = 'SELECT * FROM events WHERE id = $1';
    const eventResult = await client.query(getEventQuery, [eventId]);
    
    if (eventResult.rows.length === 0) {
      console.error('Event not found for registration confirmation');
      return;
    }
    
    const event = eventResult.rows[0];
    
    // Get user details
    const getUserQuery = 'SELECT * FROM users WHERE id = $1';
    const userResult = await client.query(getUserQuery, [userId]);
    
    if (userResult.rows.length === 0) {
      console.error('User not found for registration confirmation');
      return;
    }
    
    const user = userResult.rows[0];
    
    // Send registration confirmation email
    await sendRegistrationConfirmation(
      user.email,
      event.title,
      `${event.date} at ${event.time}`,
      event.location
    );
    
    console.log(`Sent registration confirmation to ${user.name} (${user.email}) for event "${event.title}"`);
  } catch (error) {
    console.error('Error in sendRegistrationConfirmationEmail:', error.message);
    // Don't throw error to prevent app crash, just log it
  }
};

// Function to send event cancellation notifications
const sendEventCancellationNotifications = async (client, eventId, cancellationReason) => {
  try {
    // Get the cancelled event
    const getEventQuery = 'SELECT * FROM events WHERE id = $1';
    const eventResult = await client.query(getEventQuery, [eventId]);
    
    if (eventResult.rows.length === 0) {
      console.error('Event not found for cancellation notification');
      return;
    }
    
    const event = eventResult.rows[0];
    
    // Get all registered users for this event
    const getRegisteredUsersQuery = `
      SELECT u.id, u.email, u.name 
      FROM users u
      JOIN event_registrations er ON u.id = er.user_id
      WHERE er.event_id = $1 AND er.registration_date IS NOT NULL
    `;
    const usersResult = await client.query(getRegisteredUsersQuery, [eventId]);
    
    console.log(`Sending cancellation notifications for event "${event.title}" to ${usersResult.rows.length} users`);
    
    // Send notifications to all registered users
    for (const user of usersResult.rows) {
      try {
        await sendEventCancellationNotification(
          user.email,
          event.title,
          cancellationReason
        );
        console.log(`Sent cancellation notification to ${user.name} (${user.email}) for event "${event.title}"`);
      } catch (error) {
        console.error(`Error sending cancellation notification to ${user.email}:`, error.message);
        // Continue with other users even if one fails
      }
    }
  } catch (error) {
    console.error('Error in sendEventCancellationNotifications:', error.message);
    // Don't throw error to prevent app crash, just log it
  }
};

// Add reminder_sent column to event_registrations table if it doesn't exist
const addReminderSentColumn = async (client) => {
  try {
    // Check if the column exists
    const columnCheckQuery = `
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'event_registrations' AND column_name = 'reminder_sent'
    `;
    
    const columnCheckResult = await client.query(columnCheckQuery);
    
    if (columnCheckResult.rows.length === 0) {
      // Column doesn't exist, add it
      console.log('Adding reminder_sent column to event_registrations table...');
      const addColumnQuery = `
        ALTER TABLE event_registrations 
        ADD COLUMN reminder_sent BOOLEAN DEFAULT false
      `;
      await client.query(addColumnQuery);
      console.log('reminder_sent column added to event_registrations table.');
    } else {
      console.log('reminder_sent column already exists in event_registrations table.');
    }
  } catch (error) {
    console.error('Error adding reminder_sent column:', error.message);
    // Don't throw error to prevent app crash, just log it
  }
};

module.exports = {
  sendEventReminders,
  sendEventCreationNotifications,
  sendRegistrationConfirmationEmail,
  sendEventCancellationNotifications,
  addReminderSentColumn
};