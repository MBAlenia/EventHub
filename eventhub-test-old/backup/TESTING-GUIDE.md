# EventHub Testing Guide

## Accessing the Application

The EventHub application is now running at:
- Local: http://localhost:56598
- Network: http://192.168.31.236:56598

## Testing Steps

### 1. Basic Navigation
1. Open your browser and go to http://localhost:56598
2. Explore the main dashboard with statistics
3. Navigate through different tabs:
   - 📅 Événements confirmés (Confirmed Events)
   - 💡 Propositions (Event Proposals)
   - ⭐ Mes événements (My Events)
   - ⚙️ Gestion (Management - only visible for organizers/admins)
   - 📆 Calendrier (Calendar)
   - 📊 Analytics

### 2. User Authentication
1. Click the "Connexion" button in the top right
2. Enter any email and password (mock authentication)
3. After logging in, you can change your role using the dropdown:
   - 👤 Membre (Member)
   - 🎯 Organisateur (Organizer)
   - ⚡ Administrateur (Admin)
   - 👑 Super Admin

### 3. Event Interaction
1. Browse events in the "Événements confirmés" tab
2. Click on "Détails" for any event to see detailed information
3. Try the "Voter" (Vote) button on events
4. Test the "S'inscrire maintenant" (Register Now) button

### 4. Proposal System
1. Click "Proposer un événement" (Propose Event) button
2. Fill out the proposal form
3. Submit the proposal
4. Go to the "Propositions" tab to see your submitted proposal

### 5. Profile Management
1. Click on your profile avatar in the top right
2. Select "Mon profil" to view your profile details
3. Test the "Modifier" (Edit) button

### 6. Admin Features (Test with Organizer/Admin/Super Admin roles)
1. Switch to "Organisateur" or higher role
2. Access the "Gestion" tab
3. Test the management features:
   - View pending proposals
   - Check budget information
   - View participation statistics
   - Test quick actions

### 7. Calendar View
1. Navigate to the "Calendrier" tab
2. Switch between Month/Week/Day views
3. Observe the event markers on the calendar

### 8. Analytics
1. Go to the "Analytics" tab
2. View participation by category charts
3. Check event satisfaction ratings
4. Review budget and expenses information

## Key Features to Test

### User Roles
- Member: Basic access
- Organizer: Event management capabilities
- Admin: Platform management
- Super Admin: Full system access

### Event States
- draft, proposed, voting, approved, open, full, confirmed, ongoing, completed, cancelled, postponed

### Event Management
- Event creation
- Proposal submission
- Voting system
- Registration process
- Checklist management
- Budget tracking

### Communication
- Notifications
- Event sharing
- Favorite events

## Troubleshooting

If you encounter any issues:
1. Make sure all files are in the correct directory
2. Check that index.html references the correct JSX file
3. Ensure your browser supports modern JavaScript features
4. Clear your browser cache if changes aren't appearing

## Stopping the Server

To stop the server, press Ctrl+C in the terminal where the server is running.