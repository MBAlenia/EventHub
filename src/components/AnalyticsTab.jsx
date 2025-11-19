import React, { useEffect, useState } from 'react';
import { CalendarIcon, UsersIcon, TrendingUpIcon } from './Icons';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';
import api from '../api';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const AnalyticsTab = ({ analytics, userRole }) => {
  const [detailedAnalytics, setDetailedAnalytics] = useState({
    events: [],
    userParticipation: [],
    categoryDistribution: [],
    statusDistribution: [],
    participationTrends: []
  });
  const [loading, setLoading] = useState(true);

  // Fetch detailed analytics data for visualization
  useEffect(() => {
    const fetchDetailedAnalytics = async () => {
      try {
        if (userRole === 'organizer' || userRole === 'admin') {
          const data = await api.analyticsAPI.getDetailedAnalytics();
          setDetailedAnalytics(data);
        }
      } catch (error) {
        console.error('Error fetching detailed analytics data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDetailedAnalytics();
  }, [userRole]);

  // Prepare data for category distribution chart
  const getCategoryDistributionData = () => {
    if (!detailedAnalytics.categoryDistribution.length) return null;
    
    const labels = detailedAnalytics.categoryDistribution.map(item => item.category);
    const data = detailedAnalytics.categoryDistribution.map(item => item.event_count);
    
    return {
      labels,
      datasets: [
        {
          label: 'Nombre d\'événements',
          data,
          backgroundColor: [
            'rgba(54, 162, 235, 0.6)',
            'rgba(255, 99, 132, 0.6)',
            'rgba(255, 206, 86, 0.6)',
            'rgba(75, 192, 192, 0.6)',
            'rgba(153, 102, 255, 0.6)',
            'rgba(255, 159, 64, 0.6)',
          ],
          borderColor: [
            'rgba(54, 162, 235, 1)',
            'rgba(255, 99, 132, 1)',
            'rgba(255, 206, 86, 1)',
            'rgba(75, 192, 192, 1)',
            'rgba(153, 102, 255, 1)',
            'rgba(255, 159, 64, 1)',
          ],
          borderWidth: 1,
        },
      ],
    };
  };

  // Prepare data for participation trends
  const getParticipationTrendsData = () => {
    if (!detailedAnalytics.participationTrends.length) return null;
    
    const labels = detailedAnalytics.participationTrends.map(item => {
      const date = new Date(item.month);
      return date.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
    });
    
    const eventsData = detailedAnalytics.participationTrends.map(item => item.event_count);
    const participantsData = detailedAnalytics.participationTrends.map(item => parseInt(item.total_participants) || 0);
    
    return {
      labels,
      datasets: [
        {
          label: 'Nombre d\'événements',
          data: eventsData,
          borderColor: 'rgb(54, 162, 235)',
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          tension: 0.1,
        },
        {
          label: 'Nombre de participants',
          data: participantsData,
          borderColor: 'rgb(255, 99, 132)',
          backgroundColor: 'rgba(255, 99, 132, 0.2)',
          tension: 0.1,
        },
      ],
    };
  };

  // Prepare data for event status breakdown
  const getEventStatusData = () => {
    if (!detailedAnalytics.statusDistribution.length) return null;
    
    const labels = detailedAnalytics.statusDistribution.map(item => item.status);
    const data = detailedAnalytics.statusDistribution.map(item => item.event_count);
    
    return {
      labels,
      datasets: [
        {
          label: 'Nombre d\'événements',
          data,
          backgroundColor: [
            'rgba(75, 192, 192, 0.6)',
            'rgba(255, 99, 132, 0.6)',
            'rgba(255, 206, 86, 0.6)',
            'rgba(54, 162, 235, 0.6)',
            'rgba(153, 102, 255, 0.6)',
            'rgba(255, 159, 64, 0.6)',
          ],
          borderColor: [
            'rgba(75, 192, 192, 1)',
            'rgba(255, 99, 132, 1)',
            'rgba(255, 206, 86, 1)',
            'rgba(54, 162, 235, 1)',
            'rgba(153, 102, 255, 1)',
            'rgba(255, 159, 64, 1)',
          ],
          borderWidth: 1,
        },
      ],
    };
  };

  // Chart options
  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Distribution des événements par catégorie',
      },
    },
  };

  const lineChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Tendances de participation',
      },
    },
  };

  const pieChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Répartition des statuts d\'événements',
      },
    },
  };

  const categoryDistributionData = getCategoryDistributionData();
  const participationTrendsData = getParticipationTrendsData();
  const eventStatusData = getEventStatusData();

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Statistiques des événements</h2>
        <p className="text-gray-600">Analysez les données et les tendances des événements</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <CalendarIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Événements cette année</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics.find(a => a.metricname === 'eventsThisYear')?.value || 0}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <UsersIcon className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Participants cette année</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics.find(a => a.metricname === 'participantsThisYear')?.value || 0}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <TrendingUpIcon className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Taux de satisfaction moyen</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics.find(a => a.metricname === 'satisfactionRate')?.value || 0}%
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Advanced Data Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Category Distribution Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Distribution par catégorie</h3>
          {loading ? (
            <p className="text-gray-600">Chargement des données...</p>
          ) : categoryDistributionData ? (
            <Pie data={categoryDistributionData} options={pieChartOptions} />
          ) : (
            <p className="text-gray-600">Aucune donnée disponible</p>
          )}
        </div>
        
        {/* Event Status Breakdown */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Statuts des événements</h3>
          {loading ? (
            <p className="text-gray-600">Chargement des données...</p>
          ) : eventStatusData ? (
            <Bar data={eventStatusData} options={barChartOptions} />
          ) : (
            <p className="text-gray-600">Aucune donnée disponible</p>
          )}
        </div>
      </div>
      
      {/* Participation Trends Chart */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Tendances de participation</h3>
        {loading ? (
          <p className="text-gray-600">Chargement des données...</p>
        ) : participationTrendsData ? (
          <Line data={participationTrendsData} options={lineChartOptions} />
        ) : (
          <p className="text-gray-600">Aucune donnée disponible</p>
        )}
      </div>
      
      {/* Additional analytics content */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Rapports détaillés</h3>
        <p className="text-gray-600">Les rapports d'analyse détaillés seront disponibles ici.</p>
      </div>
    </div>
  );
};

export default AnalyticsTab;