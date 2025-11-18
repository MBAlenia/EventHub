import React from 'react';
import { XIcon, MailIcon, PhoneIcon, CalendarIcon, MapPinIcon, BriefcaseIcon, DollarSignIcon } from './Icons';

const ProfileModal = ({ user, onClose, onEdit }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Profil</h2>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <XIcon />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <div className="bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl p-6 text-white">
                <div className="flex flex-col items-center">
                  <div className="w-24 h-24 rounded-full bg-white bg-opacity-20 flex items-center justify-center text-3xl font-bold mb-4">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <h3 className="text-xl font-bold">{user.name}</h3>
                  <p className="text-blue-100">{user.email}</p>
                  <span className={`mt-2 px-3 py-1 rounded-full text-sm font-medium ${
                    user.role === 'admin' ? 'bg-red-100 text-red-800' :
                    user.role === 'organizer' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {user.role === 'admin' ? 'Administrateur' : 
                     user.role === 'organizer' ? 'Organisateur' : 'Membre'}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="md:col-span-2">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3">Informations personnelles</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <MailIcon className="w-5 h-5 text-gray-400" />
                      <span>{user.email}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <PhoneIcon className="w-5 h-5 text-gray-400" />
                      <span>{user.phone || 'Non renseigné'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <CalendarIcon className="w-5 h-5 text-gray-400" />
                      <span>Date d'arrivée: {user.joinDate || 'Non renseigné'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPinIcon className="w-5 h-5 text-gray-400" />
                      <span>{user.location || 'Non renseigné'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <BriefcaseIcon className="w-5 h-5 text-gray-400" />
                      <span>{user.position || 'Non renseigné'} - {user.department || 'Non renseigné'}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-3">Préférences</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="font-medium">Centres d'intérêt</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {user.interests ? user.interests.map((interest, index) => (
                          <span key={index} className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs">
                            {interest}
                          </span>
                        )) : <span className="text-gray-500">Aucun centre d'intérêt renseigné</span>}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <DollarSignIcon className="w-5 h-5 text-gray-400" />
                      <span>Budget préféré: {user.budgetPreference ? `${user.budgetPreference}€/mois` : 'Non renseigné'}</span>
                    </div>
                    
                    <div>
                      <p className="font-medium">Disponibilités</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {user.availability ? user.availability.map((avail, index) => (
                          <span key={index} className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                            {avail}
                          </span>
                        )) : <span className="text-gray-500">Aucune disponibilité renseignée</span>}
                      </div>
                    </div>
                    
                    <div>
                      <p className="font-medium">Restrictions alimentaires</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {user.dietaryRestrictions ? user.dietaryRestrictions.map((restriction, index) => (
                          <span key={index} className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs">
                            {restriction}
                          </span>
                        )) : <span className="text-gray-500">Aucune restriction alimentaire</span>}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-3">Paramètres de confidentialité</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span>Visibilité du profil</span>
                      <span className="font-medium">
                        {user.profileVisibility === 'public' && 'Public'}
                        {user.profileVisibility === 'members' && 'Membres uniquement'}
                        {user.profileVisibility === 'private' && 'Privé'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Partage des coordonnées</span>
                      <span className="font-medium">
                        {user.contactSharing ? 'Activé' : 'Désactivé'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Historique de participation</span>
                      <span className="font-medium">
                        {user.participationHistory ? 'Visible' : 'Caché'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-6 flex justify-end gap-3">
            <button 
              className="px-4 py-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50"
              onClick={onClose}
            >
              Fermer
            </button>
            <button 
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              onClick={onEdit}
            >
              Modifier
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;