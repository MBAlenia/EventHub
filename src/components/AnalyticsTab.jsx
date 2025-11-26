import React, { useState, useEffect } from 'react';
import { 
  CalendarIcon, UsersIcon, TrendingUpIcon, BarChartIcon, 
  PieChartIcon, LineChartIcon, DownloadIcon, SearchIcon, FileTextIcon
} from './Icons';
import { useTranslation } from '../translations/TranslationContext';
import { analyticsAPI } from '../api';
import { Pie, Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const AnalyticsTab = ({ analytics, userRole, showError }) => {
  const { t } = useTranslation();
  const [detailedAnalytics, setDetailedAnalytics] = useState({
    events: [],
    userParticipation: [],
    categoryDistribution: [],
    statusDistribution: [],
    participationTrends: []
  });
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState('event_summary');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [generatedReport, setGeneratedReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);

  // Fetch detailed analytics data for visualization
  useEffect(() => {
    const fetchDetailedAnalytics = async () => {
      try {
        if (userRole === 'organizer' || userRole === 'admin') {
          const data = await analyticsAPI.getDetailedAnalytics();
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
          label: t('analytics.eventCount'),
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
      return date.toLocaleDateString(t('analytics.locale'), { month: 'short', year: 'numeric' });
    });
    
    const eventsData = detailedAnalytics.participationTrends.map(item => item.event_count);
    const participantsData = detailedAnalytics.participationTrends.map(item => parseInt(item.total_participants) || 0);
    
    return {
      labels,
      datasets: [
        {
          label: t('analytics.eventCount'),
          data: eventsData,
          borderColor: 'rgb(54, 162, 235)',
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          tension: 0.1,
        },
        {
          label: t('analytics.participantCount'),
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
          label: t('analytics.eventCount'),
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

  // Generate custom report
  const handleGenerateReport = async () => {
    if (!startDate || !endDate) {
      if (typeof showError === 'function') {
        showError(t('analytics.error'), t('analytics.selectDateRange'));
      } else {
        console.error(t('analytics.selectDateRange'));
      }
      return;
    }

    setReportLoading(true);
    try {
      const reportData = {
        reportType,
        startDate,
        endDate
      };
      
      const report = await analyticsAPI.generateReport(reportData);
      setGeneratedReport(report);
      if (typeof showError === 'function') {
        showError(t('analytics.success'), t('analytics.reportGenerated'));
      } else {
        console.log(t('analytics.reportGenerated'));
      }
    } catch (error) {
      console.error('Error generating report:', error);
      if (typeof showError === 'function') {
        showError(t('analytics.error'), t('analytics.errorGeneratingReport') + error.message);
      } else {
        console.error(t('analytics.errorGeneratingReport') + error.message);
      }
    } finally {
      setReportLoading(false);
    }
  };

  // Export data as CSV
  const handleExportCSV = async (dataType) => {
    try {
      // In a real implementation, this would download the file
      // For now, we'll just show an alert
      if (typeof showError === 'function') {
        showError(t('analytics.info'), t('analytics.exportingInProgress', { dataType }));
      } else {
        console.log(t('analytics.exportingInProgress', { dataType }));
      }
      
      // Call the API to export data
      await analyticsAPI.exportCSV({ dataType, startDate, endDate });
    } catch (error) {
      console.error('Error exporting data:', error);
      if (typeof showError === 'function') {
        showError(t('analytics.error'), t('analytics.errorExporting') + error.message);
      } else {
        console.error(t('analytics.errorExporting') + error.message);
      }
    }
  };

  // Get satisfaction rate from analytics
  const getSatisfactionRate = () => {
    const satisfactionData = analytics.find(a => a.metricname === 'satisfactionRate');
    return satisfactionData ? satisfactionData.value : 0;
  };

  // Get events count from analytics
  const getEventsCount = () => {
    const eventsData = analytics.find(a => a.metricname === 'eventsCount');
    return eventsData ? eventsData.value : 0;
  };

  // Get participants count from analytics
  const getParticipantsCount = () => {
    const participantsData = analytics.find(a => a.metricname === 'participantsCount');
    return participantsData ? participantsData.value : 0;
  };

  // Chart options
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: '',
      },
    },
  };

  const categoryDistributionData = getCategoryDistributionData();
  const participationTrendsData = getParticipationTrendsData();
  const eventStatusData = getEventStatusData();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('analytics.title')}</h2>
          <p className="text-gray-600">{t('analytics.description')}</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <CalendarIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-500">{t('analytics.eventsThisYear')}</p>
              <p className="text-2xl font-bold text-gray-900">{getEventsCount()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <UsersIcon className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-500">{t('analytics.participantsThisYear')}</p>
              <p className="text-2xl font-bold text-gray-900">{getParticipantsCount()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <TrendingUpIcon className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-500">{t('analytics.satisfactionRate')}</p>
              <p className="text-2xl font-bold text-gray-900">{getSatisfactionRate()}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      {userRole === 'organizer' || userRole === 'admin' ? (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <h3 className="text-lg font-bold text-gray-900 mb-6">{t('analytics.detailedAnalytics')}</h3>
          
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="text-gray-500">{t('common.loading')}</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Category Distribution Chart */}
              {categoryDistributionData && (
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-4">{t('analytics.categoryDistribution')}</h4>
                  <Pie data={categoryDistributionData} options={chartOptions} />
                </div>
              )}

              {/* Participation Trends Chart */}
              {participationTrendsData && (
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-4">{t('analytics.participationTrends')}</h4>
                  <Line data={participationTrendsData} options={chartOptions} />
                </div>
              )}

              {/* Event Status Distribution Chart */}
              {eventStatusData && (
                <div className="lg:col-span-2">
                  <h4 className="text-md font-semibold text-gray-900 mb-4">{t('analytics.statusDistribution')}</h4>
                  <Bar data={eventStatusData} options={chartOptions} />
                </div>
              )}
            </div>
          )}
        </div>
      ) : null}

      {/* Reports Section */}
      {(userRole === 'organizer' || userRole === 'admin') && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-6">{t('analytics.reports')}</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Generate Custom Report */}
            <div className="border border-gray-200 rounded-lg p-6">
              <h4 className="text-md font-semibold text-gray-900 mb-4">{t('analytics.generateReport')}</h4>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('analytics.reportType')}</label>
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="event_summary">{t('analytics.eventSummary')}</option>
                    <option value="participation_report">{t('analytics.participationReport')}</option>
                    <option value="financial_summary">{t('analytics.financialSummary')}</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('analytics.startDate')}</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('analytics.endDate')}</label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                
                <button
                  onClick={handleGenerateReport}
                  disabled={reportLoading}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {reportLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      {t('analytics.generating')}
                    </>
                  ) : (
                    <>
                      <FileTextIcon className="w-4 h-4" />
                      {t('analytics.generate')}
                    </>
                  )}
                </button>
              </div>
              
              {generatedReport && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-md">
                  <p className="text-green-800">{t('analytics.reportReady')}</p>
                  <button 
                    onClick={() => {
                      if (typeof showError === 'function') {
                        showError(t('analytics.info'), t('analytics.downloading'));
                      } else {
                        console.log(t('analytics.downloading'));
                      }
                    }}
                    className="mt-2 text-sm text-green-600 hover:text-green-800"
                  >
                    {t('analytics.downloadReport')}
                  </button>
                </div>
              )}
            </div>
            
            {/* Export Data */}
            <div className="border border-gray-200 rounded-lg p-6">
              <h4 className="text-md font-semibold text-gray-900 mb-4">{t('analytics.exportData')}</h4>
              
              <div className="space-y-3">
                <button
                  onClick={() => handleExportCSV('events')}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                >
                  <DownloadIcon className="w-4 h-4" />
                  {t('analytics.exportEvents')}
                </button>
                
                <button
                  onClick={() => handleExportCSV('participants')}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                >
                  <DownloadIcon className="w-4 h-4" />
                  {t('analytics.exportParticipants')}
                </button>
                
                <button
                  onClick={() => handleExportCSV('feedback')}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                >
                  <DownloadIcon className="w-4 h-4" />
                  {t('analytics.exportFeedback')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsTab;