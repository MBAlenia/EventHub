import React, { useState, useEffect } from 'react';
import { AwardIcon as TrophyIcon, TargetIcon, AwardIcon as GiftIcon, UsersIcon as UserGroupIcon, BarChartIcon as ChartBarIcon } from './Icons';
import { useTranslation } from '../translations/TranslationContext';
import { gamificationAPI, usersAPI } from '../api';

const GamificationTab = ({ currentUser, members, onPointsUpdate, onPointsError }) => {
  const { t } = useTranslation();
  const [userGamificationData, setUserGamificationData] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch user gamification data and leaderboard
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch current user's gamification data
        const userData = await gamificationAPI.getUserData(currentUser.id);
        setUserGamificationData(userData);
        
        // Fetch leaderboard
        const leaderboardData = await gamificationAPI.getLeaderboard();
        setLeaderboard(leaderboardData);
      } catch (err) {
        console.error('Error fetching gamification data:', err);
        setError(t('gamification.errorLoading'));
      } finally {
        setLoading(false);
      }
    };

    if (currentUser) {
      fetchData();
    }
  }, [currentUser, t]);

  // Function to add points to a user (admin only)
  const addPointsToUser = async (userId, points, reason) => {
    try {
      const result = await gamificationAPI.addPoints(userId, points, reason);
      if (typeof onPointsUpdate === 'function') {
        onPointsUpdate(t('common.success'), t(points > 0 ? 'gamification.pointsAdded' : 'gamification.pointsRemoved'));
      }
      
      // Refresh data
      const userData = await gamificationAPI.getUserData(currentUser.id);
      setUserGamificationData(userData);
      
      const leaderboardData = await gamificationAPI.getLeaderboard();
      setLeaderboard(leaderboardData);
    } catch (err) {
      console.error('Error adding points:', err);
      if (typeof onPointsError === 'function') {
        onPointsError(t('common.error'), t('gamification.errorAddingPoints') + err.message);
      } else {
        console.error(t('gamification.errorAddingPoints') + err.message);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-800">{error}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('gamification.title')}</h2>
        <p className="text-gray-600">{t('gamification.description')}</p>
      </div>

      {/* User Stats */}
      {userGamificationData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <GiftIcon className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{t('gamification.yourPoints')}</p>
                <p className="text-2xl font-bold text-gray-900">{userGamificationData.points}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <TrophyIcon className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{t('gamification.yourLevel')}</p>
                <p className="text-2xl font-bold text-gray-900">{userGamificationData.level}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <ChartBarIcon className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{t('gamification.ranking')}</p>
                <p className="text-2xl font-bold text-gray-900">
                  {leaderboard.findIndex(user => user.id === currentUser.id) + 1 || '-'}
                  <span className="text-sm font-normal text-gray-500">/{leaderboard.length}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Leaderboard */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <ChartBarIcon className="w-5 h-5 mr-2 text-purple-600" />
            {t('gamification.leaderboard')}
          </h3>
          
          {leaderboard.length === 0 ? (
            <div className="text-center py-8">
              <UserGroupIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">{t('gamification.noParticipants')}</h3>
              <p className="mt-1 text-sm text-gray-500">{t('gamification.noPointsYet')}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {leaderboard.map((user, index) => (
                <div 
                  key={user.id} 
                  className={`flex items-center justify-between p-4 rounded-lg ${
                    user.id === currentUser.id ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50'
                  }`}
                >
                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                      index === 0 ? 'bg-yellow-100 text-yellow-800' :
                      index === 1 ? 'bg-gray-200 text-gray-800' :
                      index === 2 ? 'bg-amber-100 text-amber-800' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{user.name}</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">{user.points} {t('gamification.points')}</p>
                    <p className="text-sm text-gray-500">{t('gamification.level')} {user.level}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Gamification Info */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('gamification.howToEarnPoints')}</h3>
          
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="flex-shrink-0 mt-1">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-600 text-xs font-bold">1</span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{t('gamification.participateEvent')}</p>
                <p className="text-sm text-gray-500">{t('gamification.participateEventPoints')}</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="flex-shrink-0 mt-1">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-600 text-xs font-bold">2</span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{t('gamification.proposeEvent')}</p>
                <p className="text-sm text-gray-500">{t('gamification.proposeEventPoints')}</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="flex-shrink-0 mt-1">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-600 text-xs font-bold">3</span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{t('gamification.voteProposal')}</p>
                <p className="text-sm text-gray-500">{t('gamification.voteProposalPoints')}</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="flex-shrink-0 mt-1">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-600 text-xs font-bold">4</span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{t('gamification.inviteColleague')}</p>
                <p className="text-sm text-gray-500">{t('gamification.inviteColleaguePoints')}</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="flex-shrink-0 mt-1">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-600 text-xs font-bold">5</span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">{t('gamification.reachLevel')}</p>
                <p className="text-sm text-gray-500">{t('gamification.reachLevelPoints')}</p>
              </div>
            </div>
          </div>
          
          {/* Admin Controls */}
          {currentUser.role === 'admin' && (
            <div className="mt-8 pt-6 border-t border-gray-200">
              <h4 className="text-md font-semibold text-gray-900 mb-3">{t('gamification.adminPoints')}</h4>
              <div className="space-y-3">
                <select className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                  <option value="">{t('gamification.selectUser')}</option>
                  {members.map(member => (
                    <option key={member.id} value={member.id}>
                      {member.name} ({member.email})
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    placeholder={t('gamification.points')} 
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                  <input 
                    type="text" 
                    placeholder={t('gamification.reason')} 
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="flex gap-2">
                  <button 
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                    onClick={() => addPointsToUser(1, 10, 'Test')}
                  >
                    {t('gamification.add')}
                  </button>
                  <button 
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    onClick={() => addPointsToUser(1, -10, 'Test')}
                  >
                    {t('gamification.remove')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GamificationTab;