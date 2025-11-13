import React, { useState, useEffect } from 'react';
const { useState, useEffect } = React;


// Simple SVG icon components
const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
  </svg>
);

const UsersIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
    <circle cx="9" cy="7" r="4"></circle>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
  </svg>
);

const TrendingUpIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
    <polyline points="17 6 23 6 23 12"></polyline>
  </svg>
);

const BellIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
  </svg>
);

const SettingsIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
  </svg>
);

const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);

const HeartIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
  </svg>
);

const ShareIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="5" r="3"></circle>
    <circle cx="6" cy="12" r="3"></circle>
    <circle cx="18" cy="19" r="3"></circle>
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
  </svg>
);

const DollarSignIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="1" x2="12" y2="23"></line>
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
  </svg>
);

const CheckCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
    <polyline points="22 4 12 14.01 9 11.01"></polyline>
  </svg>
);

const ClockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="12 6 12 12 16 14"></polyline>
  </svg>
);

const MapPinIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
);

const FilterIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
  </svg>
);

const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

const StarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
  </svg>
);

const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>
);

const LogInIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
    <polyline points="10 17 15 12 10 7"></polyline>
    <line x1="15" y1="12" x2="3" y2="12"></line>
  </svg>
);

const LogOutIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
    <polyline points="16 17 21 12 16 7"></polyline>
    <line x1="21" y1="12" x2="9" y2="12"></line>
  </svg>
);

const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
);

const EyeOffIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
    <line x1="1" y1="1" x2="23" y2="23"></line>
  </svg>
);

const KeyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path>
  </svg>
);

const MailIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
    <polyline points="22,6 12,13 2,6"></polyline>
  </svg>
);

const PhoneIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
  </svg>
);

const BriefcaseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
  </svg>
);

const CarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V17h2"></path>
    <circle cx="6.5" cy="17.5" r="2.5"></circle>
    <circle cx="16.5" cy="17.5" r="2.5"></circle>
  </svg>
);

const UtensilsIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"></path>
    <path d="M7 2v20"></path>
    <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3z"></path>
  </svg>
);

const AwardIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="7"></circle>
    <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>
  </svg>
);

const XIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

const UserPlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
    <circle cx="8.5" cy="7" r="4"></circle>
    <line x1="20" y1="8" x2="20" y2="14"></line>
    <line x1="23" y1="11" x2="17" y2="11"></line>
  </svg>
);

const ShieldIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
  </svg>
);

const EditIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
  </svg>
);

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
  </svg>
);

const DownloadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
    <polyline points="7 10 12 15 17 10"></polyline>
    <line x1="12" y1="15" x2="12" y2="3"></line>
  </svg>
);

const UploadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
    <polyline points="17 8 12 3 7 8"></polyline>
    <line x1="12" y1="3" x2="12" y2="15"></line>
  </svg>
);

const CameraIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
    <circle cx="12" cy="13" r="4"></circle>
  </svg>
);

const VideoIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="23 7 16 12 23 17 23 7"></polygon>
    <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
  </svg>
);

const FileIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path>
    <polyline points="13 2 13 9 20 9"></polyline>
  </svg>
);

const LockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
  </svg>
);

const UnlockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
    <path d="M7 11V7a5 5 0 0 1 9.9-1"></path>
  </svg>
);

const ThumbsUpIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>
  </svg>
);

const ThumbsDownIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"></path>
  </svg>
);

const MessageSquareIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
  </svg>
);

const BarChartIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="20" x2="12" y2="10"></line>
    <line x1="18" y1="20" x2="18" y2="4"></line>
    <line x1="6" y1="20" x2="6" y2="16"></line>
  </svg>
);

const PieChartIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path>
    <path d="M22 12A10 10 0 0 0 12 2v10z"></path>
  </svg>
);

const ListIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6"></line>
    <line x1="8" y1="12" x2="21" y2="12"></line>
    <line x1="8" y1="18" x2="21" y2="18"></line>
    <line x1="3" y1="6" x2="3.01" y2="6"></line>
    <line x1="3" y1="12" x2="3.01" y2="12"></line>
    <line x1="3" y1="18" x2="3.01" y2="18"></line>
  </svg>
);

const GridIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"></rect>
    <rect x="14" y="3" width="7" height="7"></rect>
    <rect x="14" y="14" width="7" height="7"></rect>
    <rect x="3" y="14" width="7" height="7"></rect>
  </svg>
);

const MenuIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="12" x2="21" y2="12"></line>
    <line x1="3" y1="6" x2="21" y2="6"></line>
    <line x1="3" y1="18" x2="21" y2="18"></line>
  </svg>
);

const ChevronDownIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"></polyline>
  </svg>
);

const ChevronUpIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="18 15 12 9 6 15"></polyline>
  </svg>
);

const ChevronLeftIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6"></polyline>
  </svg>
);

const ChevronRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"></polyline>
  </svg>
);

const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

const AlertCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="12" y1="8" x2="12" y2="12"></line>
    <line x1="12" y1="16" x2="12.01" y2="16"></line>
  </svg>
);

const InfoIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="12" y1="16" x2="12" y2="12"></line>
    <line x1="12" y1="8" x2="12.01" y2="8"></line>
  </svg>
);

const HelpCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
    <line x1="12" y1="17" x2="12.01" y2="17"></line>
  </svg>
);

// User types and interfaces
const User = {
  id: '',
  name: '',
  email: '',
  role: 'member',
  avatar: '',
  department: '',
  position: '',
  phone: '',
  joinDate: '',
  location: '',
  interests: [],
  budgetPreference: 0,
  availability: [],
  dietaryRestrictions: [],
  mobility: [],
  privacySettings: {
    profileVisibility: 'public',
    contactSharing: false,
    participationHistory: false,
  },
  twoFactorEnabled: false,
  socialLogins: [],
};

// Event types and interfaces
const Event = {
  id: 0,
  title: '',
  description: '',
  date: '',
  time: '',
  endDate: '',
  endTime: '',
  location: '',
  organizer: '',
  participants: 0,
  maxParticipants: 0,
  minParticipants: 0,
  budget: 0,
  status: 'draft',
  votes: 0,
  category: '',
  image: '',
  registrationDeadline: '',
  waitlistEnabled: false,
  allowPlusOnes: false,
  departmentRestriction: [],
  prerequisites: [],
  difficulty: 0,
  dressCode: '',
  transportProvided: false,
  accommodationProvided: false,
  mealsIncluded: [],
  insuranceProvided: false,
  contactEmergency: '',
  pricePerParticipant: 0,
  depositRequired: 0,
  paymentMethods: [],
  cancellationPolicy: '',
  additionalFees: [],
  eventType: '',
  recurrencePattern: '',
  externalPartners: [],
  createdAt: '',
  updatedAt: '',
  createdBy: '',
  approvedBy: '',
  approvedAt: '',
  checklist: [],
  notes: '',
  gallery: [],
  feedbackEnabled: false,
};

// Proposal types
const Proposal = {
  id: 0,
  title: '',
  description: '',
  justification: '',
  estimatedBudget: 0,
  proposedDates: [],
  targetParticipants: 0,
  suggestedVendors: [],
  attachments: [],
  submittedBy: '',
  submittedAt: '',
  anonymous: false,
  coProposers: [],
  private: false,
  votes: {
    count: 0,
    details: [],
  },
  status: 'submitted',
};

const EventManagementPlatform = () => {
  const [activeTab, setActiveTab] = useState('events');
  const [userRole, setUserRole] = useState('member');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNewProposalModal, setShowNewProposalModal] = useState(false);
  const [showEventDetails, setShowEventDetails] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ email: '', password: '', rememberMe: false });
  const [showPassword, setShowPassword] = useState(false);
  const [eventsView, setEventsView] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showCreateEventModal, setShowCreateEventModal] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  // Mock data for demonstration
  const events = [
    {
      id: 1,
      title: "Team Building Accrobranche",
      date: "15 Nov 2025",
      time: "14:00",
      location: "Fontainebleau",
      organizer: "Sarah Martin",
      participants: 24,
      maxParticipants: 30,
      budget: 1500,
      status: "confirmed",
      votes: 89,
      category: "Sport",
      image: "🌲",
      description: "Journée d'accrobranche en forêt avec différents parcours adaptés à tous les niveaux.",
      difficulty: 3,
      dressCode: "Sportswear",
      transportProvided: true,
      insuranceProvided: true,
      contactEmergency: "06 12 34 56 78",
      createdAt: "01 Nov 2025",
      updatedAt: "10 Nov 2025",
      createdBy: "Sarah Martin",
      checklist: [
        { item: "Réserver le site d'accrobranche", completed: true, completedBy: "Sarah Martin", completedAt: "05 Nov 2025" },
        { item: "Envoyer les invitations", completed: true, completedBy: "Sarah Martin", completedAt: "07 Nov 2025" },
        { item: "Préparer le matériel de sécurité", completed: false },
        { item: "Organiser le transport", completed: true, completedBy: "Thomas Dubois", completedAt: "08 Nov 2025" }
      ]
    },
    {
      id: 2,
      title: "Soirée Karaoké",
      date: "22 Nov 2025",
      time: "19:00",
      location: "Paris 11e",
      organizer: "Thomas Dubois",
      participants: 18,
      maxParticipants: 25,
      budget: 800,
      status: "ongoing",
      votes: 67,
      category: "Social",
      image: "🎤",
      description: "Soirée karaoké dans un bar privatisé avec buffet inclus.",
      mealsIncluded: ["dinner"],
      pricePerParticipant: 35,
      paymentMethods: ["internal", "card"],
      createdAt: "05 Nov 2025",
      updatedAt: "20 Nov 2025",
      createdBy: "Thomas Dubois"
    },
    {
      id: 3,
      title: "Escape Game",
      date: "30 Nov 2025",
      time: "18:30",
      location: "La Défense",
      organizer: "Julie Chen",
      participants: 12,
      maxParticipants: 20,
      budget: 600,
      status: "voting",
      votes: 45,
      category: "Loisir",
      image: "🔐",
      description: "Escape game par équipes pour renforcer la cohésion.",
      minParticipants: 8,
      registrationDeadline: "25 Nov 2025",
      createdAt: "03 Nov 2025",
      updatedAt: "12 Nov 2025",
      createdBy: "Julie Chen"
    },
    {
      id: 4,
      title: "Formation Leadership",
      date: "05 Dec 2025",
      time: "09:00",
      endDate: "05 Dec 2025",
      endTime: "17:00",
      location: "Salle de formation A",
      organizer: "Direction RH",
      participants: 0,
      maxParticipants: 15,
      budget: 2000,
      status: "open",
      votes: 32,
      category: "Formation",
      image: "📚",
      description: "Formation intensive sur le développement des compétences de leadership.",
      minParticipants: 8,
      registrationDeadline: "01 Dec 2025",
      pricePerParticipant: 150,
      paymentMethods: ["internal"],
      prerequisites: ["Niveau management intermédiaire"],
      dressCode: "Business casual",
      mealsIncluded: ["lunch", "coffee breaks"],
      createdAt: "10 Nov 2025",
      updatedAt: "15 Nov 2025",
      createdBy: "Direction RH"
    },
    {
      id: 5,
      title: "Tournoi de Football",
      date: "10 Dec 2025",
      time: "10:00",
      location: "Stade Municipal",
      organizer: "Club Sportif",
      participants: 20,
      maxParticipants: 20,
      budget: 500,
      status: "full",
      votes: 75,
      category: "Sport",
      image: "⚽",
      description: "Tournoi de football entre collègues pour favoriser l'esprit d'équipe.",
      difficulty: 2,
      transportProvided: true,
      insuranceProvided: true,
      contactEmergency: "06 98 76 54 32",
      allowPlusOnes: false,
      createdAt: "01 Nov 2025",
      updatedAt: "08 Nov 2025",
      createdBy: "Club Sportif"
    }
  ];

  const proposals = [
    {
      id: 4,
      title: "Weekend Ski Alpes",
      description: "Weekend de ski dans les Alpes avec hébergement en station",
      justification: "Activité de cohésion d'équipe en hiver, accessible à tous les niveaux",
      estimatedBudget: 8500,
      proposedDates: ["20-22 Dec 2025", "10-12 Jan 2026"],
      targetParticipants: 25,
      suggestedVendors: [{ name: "Alpes Sports", quote: 7200 }],
      submittedBy: "Marc Lefebvre",
      submittedAt: "05 Nov 2025",
      anonymous: false,
      private: false,
      votes: {
        count: 123,
        details: []
      },
      status: "voting"
    },
    {
      id: 5,
      title: "Atelier Cuisine Japonaise",
      description: "Atelier pratique de cuisine japonaise avec chef professionnel",
      justification: "Découverte culturelle et convivialité autour de la gastronomie",
      estimatedBudget: 1200,
      proposedDates: ["10 Dec 2025", "15 Jan 2026"],
      targetParticipants: 15,
      suggestedVendors: [{ name: "Cuisine d'Asie", quote: 1100 }],
      submittedBy: "Emma Laurent",
      submittedAt: "03 Nov 2025",
      anonymous: false,
      private: false,
      votes: {
        count: 78,
        details: []
      },
      status: "voting"
    }
  ];

  // Initialize with some mock notifications
  useEffect(() => {
    const mockNotifications = [
      {
        id: "1",
        userId: "user123",
        title: "Nouvel événement proposé",
        message: "Un nouvel événement a été proposé : Weekend Ski Alpes",
        type: "info",
        read: false,
        timestamp: "2025-11-05T10:30:00Z"
      },
      {
        id: "2",
        userId: "user123",
        title: "Inscription confirmée",
        message: "Votre inscription à l'événement 'Team Building Accrobranche' a été confirmée",
        type: "success",
        read: true,
        timestamp: "2025-11-07T14:15:00Z"
      },
      {
        id: "3",
        userId: "user123",
        title: "Rappel d'événement",
        message: "Votre événement 'Soirée Karaoké' aura lieu demain à 19h",
        type: "warning",
        read: false,
        timestamp: "2025-11-21T09:00:00Z"
      }
    ];
    
    setNotifications(mockNotifications);
    setUnreadNotifications(mockNotifications.filter(n => !n.read).length);
  }, []);

  // User authentication functions
  const handleLogin = () => {
    // Mock login - in a real app, this would call an API
    const mockUser = {
      id: 'user123',
      name: 'Jean Dupont',
      email: loginForm.email,
      role: userRole,
      department: 'Marketing',
      position: 'Manager',
      phone: '06 12 34 56 78',
      joinDate: '15 Jan 2020',
      location: 'Paris',
      interests: ['sport', 'culture', 'cuisine'],
      budgetPreference: 50,
      availability: ['weekend', 'evening'],
      dietaryRestrictions: ['vegetarian'],
      mobility: ['driving-license'],
      privacySettings: {
        profileVisibility: 'members',
        contactSharing: true,
        participationHistory: true
      },
      twoFactorEnabled: true,
      socialLogins: ['google']
    };
    
    setCurrentUser(mockUser);
    setShowLoginModal(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUserRole('member');
  };

  // Notification functions
  const markNotificationAsRead = (id) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
    setUnreadNotifications(unreadNotifications - 1);
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
    setUnreadNotifications(0);
  };

  // Event status badge component
  const EventStatusBadge = ({ status }) => {
    const statusConfig = {
      draft: { text: 'Brouillon', color: 'bg-gray-100 text-gray-800' },
      proposed: { text: 'Proposition', color: 'bg-purple-100 text-purple-800' },
      voting: { text: 'En vote', color: 'bg-blue-100 text-blue-800' },
      approved: { text: 'Approuvé', color: 'bg-indigo-100 text-indigo-800' },
      open: { text: 'Inscriptions ouvertes', color: 'bg-yellow-100 text-yellow-800' },
      full: { text: 'Complet', color: 'bg-orange-100 text-orange-800' },
      confirmed: { text: 'Confirmé', color: 'bg-green-100 text-green-800' },
      ongoing: { text: 'En cours', color: 'bg-teal-100 text-teal-800' },
      completed: { text: 'Terminé', color: 'bg-gray-100 text-gray-800' },
      cancelled: { text: 'Annulé', color: 'bg-red-100 text-red-800' },
      postponed: { text: 'Reporté', color: 'bg-pink-100 text-pink-800' }
    };
    
    const config = statusConfig[status] || statusConfig.draft;
    
    return (
      <span className={`text-xs px-2 py-1 rounded-full font-medium ${config.color}`}>
        {config.text}
      </span>
    );
  };

  // Event components
  const EventCard = ({ event, isProposal = false }) => (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-4">
            <div className="text-5xl">
              {'image' in event ? event.image : '💡'}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-xl font-bold text-gray-900">{event.title}</h3>
                {isProposal ? (
                  <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full font-medium">
                    Proposition
                  </span>
                ) : (
                  <EventStatusBadge status={event.status} />
                )}
              </div>
              <p className="text-sm text-gray-600">
                {isProposal 
                  ? `Proposé par ${'submittedBy' in event ? event.submittedBy : ''}` 
                  : `Organisé par ${'organizer' in event ? event.organizer : ''}`}
              </p>
            </div>
          </div>
          <button className="text-gray-400 hover:text-red-500 transition-colors">
            <HeartIcon />
          </button>
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex items-center gap-2 text-gray-700">
            <CalendarIcon className="w-4 h-4 text-blue-500" />
            <span className="text-sm">
              {isProposal 
                ? 'proposedDates' in event 
                  ? event.proposedDates[0] 
                  : '' 
                : 'date' in event 
                  ? `${event.date}${event.time ? ` à ${event.time}` : ''}` 
                  : ''}
            </span>
          </div>
          <div className="flex items-center gap-2 text-gray-700">
            <MapPinIcon className="w-4 h-4 text-red-500" />
            <span className="text-sm">{'location' in event ? event.location : ''}</span>
          </div>
          {!isProposal && 'participants' in event && 'maxParticipants' in event && (
            <div className="flex items-center gap-2 text-gray-700">
              <UsersIcon className="w-4 h-4 text-green-500" />
              <span className="text-sm">
                {event.participants}/{event.maxParticipants} participants
              </span>
              <div className="flex-1 bg-gray-200 rounded-full h-2 ml-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all"
                  style={{ width: `${(event.participants / event.maxParticipants) * 100}%` }}
                />
              </div>
            </div>
          )}
          <div className="flex items-center gap-2 text-gray-700">
            <DollarSignIcon className="w-4 h-4 text-yellow-500" />
            <span className="text-sm">
              {isProposal 
                ? 'estimatedBudget' in event 
                  ? `Budget estimé: ${event.estimatedBudget}€` 
                  : ''
                : 'budget' in event 
                  ? `Budget: ${event.budget}€` 
                  : ''}
            </span>
          </div>
          <div className="flex items-center gap-2 text-gray-700">
            <BriefcaseIcon className="w-4 h-4 text-purple-500" />
            <span className="text-sm">{'category' in event ? event.category : ''}</span>
          </div>
        </div>

        {('description' in event || ('description' in event && isProposal)) && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {event.description}
          </p>
        )}

        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center gap-2">
            <TrendingUpIcon className="w-4 h-4 text-purple-500" />
            <span className="text-sm font-medium text-gray-700">
              {isProposal 
                ? 'votes' in event && typeof event.votes === 'object' && 'count' in event.votes
                  ? `${event.votes.count} votes` 
                  : '0 votes'
                : 'votes' in event && typeof event.votes === 'number'
                  ? `${event.votes} votes` 
                  : '0 votes'}
            </span>
            <button className="ml-2 px-3 py-1 bg-purple-50 text-purple-600 rounded-lg text-sm font-medium hover:bg-purple-100 transition-colors">
              👍 Voter
            </button>
          </div>
          
          {!isProposal && 'status' in event && (
            <button 
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                event.status === 'confirmed' || event.status === 'open' 
                  ? 'bg-blue-600 text-white hover:bg-blue-700' 
                  : event.status === 'full' 
                    ? 'bg-gray-300 text-gray-700 cursor-not-allowed' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              onClick={() => {
                setSelectedEvent(event);
                setShowEventDetails(true);
              }}
              disabled={event.status === 'full'}
            >
              {event.status === 'confirmed' || event.status === 'open' ? 'Détails' : 
               event.status === 'full' ? 'Complet' : 'Voir'}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  // Dashboard statistics
  const DashboardStats = () => (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between mb-2">
          <CalendarIcon className="w-8 h-8 opacity-80" />
          <span className="text-2xl font-bold">12</span>
        </div>
        <p className="text-blue-100 text-sm">Événements à venir</p>
      </div>
      
      <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between mb-2">
          <UsersIcon className="w-8 h-8 opacity-80" />
          <span className="text-2xl font-bold">156</span>
        </div>
        <p className="text-green-100 text-sm">Membres actifs</p>
      </div>
      
      <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between mb-2">
          <TrendingUpIcon className="w-8 h-8 opacity-80" />
          <span className="text-2xl font-bold">5</span>
        </div>
        <p className="text-purple-100 text-sm">Propositions en vote</p>
      </div>
      
      <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between mb-2">
          <StarIcon className="w-8 h-8 opacity-80" />
          <span className="text-2xl font-bold">4.8</span>
        </div>
        <p className="text-orange-100 text-sm">Satisfaction moyenne</p>
      </div>
    </div>
  );

  // Login modal component
  const LoginModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Connexion</h2>
          <button 
            onClick={() => setShowLoginModal(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            <XIcon className="w-6 h-6" />
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <div className="relative">
              <MailIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={loginForm.email}
                onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="votre.email@entreprise.com"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
            <div className="relative">
              <KeyIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                value={loginForm.password}
                onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                className="w-full pl-10 pr-12 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="••••••••"
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
              </button>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={loginForm.rememberMe}
                onChange={(e) => setLoginForm({...loginForm, rememberMe: e.target.checked})}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-600">Se souvenir de moi</span>
            </label>
            
            <button className="text-sm text-blue-600 hover:text-blue-800">
              Mot de passe oublié ?
            </button>
          </div>
          
          <button
            onClick={handleLogin}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Se connecter
          </button>
          
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Ou continuer avec</span>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-3">
            <button className="flex items-center justify-center py-2 px-4 border border-gray-200 rounded-lg hover:bg-gray-50">
              <div className="w-5 h-5 bg-red-500 rounded-full"></div>
            </button>
            <button className="flex items-center justify-center py-2 px-4 border border-gray-200 rounded-lg hover:bg-gray-50">
              <div className="w-5 h-5 bg-blue-500 rounded-full"></div>
            </button>
            <button className="flex items-center justify-center py-2 px-4 border border-gray-200 rounded-lg hover:bg-gray-50">
              <div className="w-5 h-5 bg-blue-700 rounded-full"></div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Profile modal component
  const ProfileModal = () => {
    if (!currentUser) return null;
    
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Mon Profil</h2>
            <button 
              onClick={() => setShowProfileModal(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <XIcon className="w-6 h-6" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <div className="bg-gray-100 rounded-xl p-6 text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4">
                  {currentUser.name.split(' ').map(n => n[0]).join('')}
                </div>
                <h3 className="text-xl font-bold text-gray-900">{currentUser.name}</h3>
                <p className="text-gray-600">{currentUser.position}</p>
                <p className="text-sm text-gray-500">{currentUser.department}</p>
                
                <div className="mt-4 flex flex-wrap gap-2 justify-center">
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                    {currentUser.role === 'member' && 'Membre'}
                    {currentUser.role === 'organizer' && 'Organisateur'}
                    {currentUser.role === 'admin' && 'Administrateur'}
                    {currentUser.role === 'super-admin' && 'Super Admin'}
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
                      <span>{currentUser.email}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <PhoneIcon className="w-5 h-5 text-gray-400" />
                      <span>{currentUser.phone || 'Non renseigné'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <CalendarIcon className="w-5 h-5 text-gray-400" />
                      <span>Date d'arrivée: {currentUser.joinDate || 'Non renseigné'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPinIcon className="w-5 h-5 text-gray-400" />
                      <span>{currentUser.location || 'Non renseigné'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <BriefcaseIcon className="w-5 h-5 text-gray-400" />
                      <span>{currentUser.position} - {currentUser.department}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-3">Préférences</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="font-medium">Centres d'intérêt</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {currentUser.interests?.map((interest, index) => (
                          <span key={index} className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs">
                            {interest}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <DollarSignIcon className="w-5 h-5 text-gray-400" />
                      <span>Budget préféré: {currentUser.budgetPreference ? `${currentUser.budgetPreference}€/mois` : 'Non renseigné'}</span>
                    </div>
                    
                    <div>
                      <p className="font-medium">Disponibilités</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {currentUser.availability?.map((avail, index) => (
                          <span key={index} className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                            {avail}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <p className="font-medium">Restrictions alimentaires</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {currentUser.dietaryRestrictions?.map((restriction, index) => (
                          <span key={index} className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs">
                            {restriction}
                          </span>
                        ))}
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
                        {currentUser.privacySettings?.profileVisibility === 'public' && 'Public'}
                        {currentUser.privacySettings?.profileVisibility === 'members' && 'Membres uniquement'}
                        {currentUser.privacySettings?.profileVisibility === 'private' && 'Privé'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Partage des coordonnées</span>
                      <span className="font-medium">
                        {currentUser.privacySettings?.contactSharing ? 'Activé' : 'Désactivé'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Historique de participation</span>
                      <span className="font-medium">
                        {currentUser.privacySettings?.participationHistory ? 'Visible' : 'Caché'}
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
              onClick={() => setShowProfileModal(false)}
            >
              Fermer
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Modifier
            </button>
          </div>
        </div>
      </div>
    );
  };

  // New proposal modal
  const NewProposalModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-3xl w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Nouvelle proposition d'événement</h2>
          <button 
            onClick={() => setShowNewProposalModal(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            <XIcon className="w-6 h-6" />
          </button>
        </div>
        
        <form className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Titre de l'événement *</label>
            <input
              type="text"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ex: Workshop de photographie"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description détaillée *</label>
            <textarea
              rows={4}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Décrivez en détail votre proposition d'événement..."
            ></textarea>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Justification et bénéfices *</label>
            <textarea
              rows={3}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Expliquez pourquoi cet événement serait bénéfique..."
            ></textarea>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Budget estimé (€) *</label>
              <input
                type="number"
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de participants visé *</label>
              <input
                type="number"
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dates proposées *</label>
            <input
              type="text"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ex: 15-16 Nov 2025 ou Dates alternatives possibles"
            />
          </div>
          
          <div className="flex items-center">
            <input
              type="checkbox"
              id="anonymous"
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="anonymous" className="ml-2 text-sm text-gray-700">
              Soumettre de manière anonyme
            </label>
          </div>
          
          <div className="flex items-center">
            <input
              type="checkbox"
              id="private"
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="private" className="ml-2 text-sm text-gray-700">
              Proposition privée (visible uniquement par les administrateurs)
            </label>
          </div>
          
          <div className="flex justify-end gap-3 pt-4">
            <button 
              type="button"
              className="px-4 py-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50"
              onClick={() => setShowNewProposalModal(false)}
            >
              Annuler
            </button>
            <button 
              type="button"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Soumettre la proposition
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // Event details modal
  const EventDetailsModal = () => {
    if (!selectedEvent) return null;
    
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-4xl w-full p-6 max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-2xl font-bold text-gray-900">{selectedEvent.title}</h2>
                <EventStatusBadge status={selectedEvent.status} />
              </div>
              <p className="text-gray-600">Organisé par {selectedEvent.organizer}</p>
            </div>
            <button 
              onClick={() => setShowEventDetails(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <XIcon className="w-6 h-6" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="bg-gray-100 rounded-xl h-64 flex items-center justify-center text-6xl mb-6">
                {selectedEvent.image}
              </div>
              
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">Description</h3>
                <p className="text-gray-700">{selectedEvent.description}</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3">Détails de l'événement</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <CalendarIcon className="w-5 h-5 text-blue-500" />
                      <div>
                        <p className="font-medium">{selectedEvent.date}</p>
                        <p className="text-sm text-gray-600">{selectedEvent.time}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPinIcon className="w-5 h-5 text-red-500" />
                      <div>
                        <p className="font-medium">{selectedEvent.location}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <UsersIcon className="w-5 h-5 text-green-500" />
                      <div>
                        <p className="font-medium">{selectedEvent.participants}/{selectedEvent.maxParticipants} participants</p>
                        <div className="flex-1 bg-gray-200 rounded-full h-2 mt-1">
                          <div 
                            className="bg-green-500 h-2 rounded-full transition-all"
                            style={{ width: `${(selectedEvent.participants / selectedEvent.maxParticipants) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <DollarSignIcon className="w-5 h-5 text-yellow-500" />
                      <div>
                        <p className="font-medium">{selectedEvent.budget}€ budget total</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-3">Informations pratiques</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <BriefcaseIcon className="w-5 h-5 text-purple-500" />
                      <div>
                        <p className="font-medium">{selectedEvent.category}</p>
                      </div>
                    </div>
                    {selectedEvent.difficulty && (
                      <div className="flex items-center gap-3">
                        <AwardIcon className="w-5 h-5 text-orange-500" />
                        <div>
                          <p className="font-medium">Difficulté: {selectedEvent.difficulty}/5</p>
                        </div>
                      </div>
                    )}
                    {selectedEvent.dressCode && (
                      <div className="flex items-center gap-3">
                        <UserIcon className="w-5 h-5 text-blue-500" />
                        <div>
                          <p className="font-medium">Tenue recommandée: {selectedEvent.dressCode}</p>
                        </div>
                      </div>
                    )}
                    {selectedEvent.transportProvided && (
                      <div className="flex items-center gap-3">
                        <CarIcon className="w-5 h-5 text-green-500" />
                        <div>
                          <p className="font-medium">Transport organisé</p>
                        </div>
                      </div>
                    )}
                    {selectedEvent.mealsIncluded && selectedEvent.mealsIncluded.length > 0 && (
                      <div className="flex items-center gap-3">
                        <UtensilsIcon className="w-5 h-5 text-yellow-500" />
                        <div>
                          <p className="font-medium">Repas inclus: {selectedEvent.mealsIncluded.join(', ')}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Checklist section for organizers */}
              {(userRole === 'organizer' || userRole === 'admin' || userRole === 'super-admin') && selectedEvent.checklist && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3">Checklist d'organisation</h3>
                  <div className="space-y-2">
                    {selectedEvent.checklist.map((item, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                        <input 
                          type="checkbox" 
                          checked={item.completed}
                          onChange={() => {}}
                          className="rounded text-blue-600"
                        />
                        <span className={`${item.completed ? 'line-through text-gray-500' : ''}`}>
                          {item.item}
                        </span>
                        {item.completed && item.completedBy && (
                          <span className="text-xs text-gray-500 ml-auto">
                            Complété par {item.completedBy} le {item.completedAt}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <div>
              <div className="bg-gray-50 rounded-xl p-6 sticky top-6">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3">Participation</h3>
                  {selectedEvent.status === 'open' && (
                    <button className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
                      S'inscrire maintenant
                    </button>
                  )}
                  {selectedEvent.status === 'confirmed' && (
                    <button className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
                      S'inscrire à l'événement
                    </button>
                  )}
                  {selectedEvent.status === 'full' && (
                    <button className="w-full py-3 bg-gray-300 text-gray-700 rounded-lg font-medium cursor-not-allowed">
                      Événement complet
                    </button>
                  )}
                  <button className="w-full mt-3 py-3 border border-gray-200 rounded-lg font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
                    <CalendarIcon className="w-5 h-5" />
                    Ajouter à mon calendrier
                  </button>
                </div>
                
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3">Partager</h3>
                  <div className="flex gap-3">
                    <button className="flex-1 py-2 border border-gray-200 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-50">
                      <ShareIcon className="w-4 h-4" />
                      <span className="text-sm">Partager</span>
                    </button>
                    <button className="flex-1 py-2 border border-gray-200 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-50">
                      <HeartIcon className="w-4 h-4" />
                      <span className="text-sm">Favori</span>
                    </button>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-3">Statistiques</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm text-gray-600">Intérêt</span>
                        <span className="text-sm font-medium">{selectedEvent.votes} votes</span>
                      </div>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <StarIcon key={star} className="w-4 h-4 text-yellow-400 fill-current" />
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm text-gray-600">Participation</span>
                        <span className="text-sm font-medium">{Math.round((selectedEvent.participants / selectedEvent.maxParticipants) * 100)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full"
                          style={{ width: `${(selectedEvent.participants / selectedEvent.maxParticipants) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Admin actions */}
                {(userRole === 'organizer' || userRole === 'admin' || userRole === 'super-admin') && (
                  <div className="mt-6 pt-6 border-t">
                    <h3 className="text-lg font-semibold mb-3">Actions administrateur</h3>
                    <div className="space-y-2">
                      <button className="w-full py-2 text-left text-sm hover:bg-gray-100 rounded px-3">
                        Modifier l'événement
                      </button>
                      <button className="w-full py-2 text-left text-sm hover:bg-gray-100 rounded px-3">
                        Gérer les inscriptions
                      </button>
                      <button className="w-full py-2 text-left text-sm hover:bg-gray-100 rounded px-3">
                        Envoyer une notification
                      </button>
                      <button className="w-full py-2 text-left text-sm hover:bg-gray-100 rounded px-3 text-red-600">
                        Annuler l'événement
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Login Modal */}
      {showLoginModal && <LoginModal />}
      
      {/* Profile Modal */}
      {showProfileModal && <ProfileModal />}
      
      {/* New Proposal Modal */}
      {showNewProposalModal && <NewProposalModal />}
      
      {/* Event Details Modal */}
      {showEventDetails && <EventDetailsModal />}
      
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
                E
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">EventHub</h1>
                <p className="text-xs text-gray-500">Plateforme d'événements</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {!currentUser ? (
                <button 
                  onClick={() => setShowLoginModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <LogInIcon className="w-4 h-4" />
                  <span>Connexion</span>
                </button>
              ) : (
                <>
                  <div className="relative">
                    <select 
                      className="px-4 py-2 bg-gray-100 rounded-lg text-sm font-medium appearance-none pr-8 cursor-pointer"
                      value={userRole}
                      onChange={(e) => setUserRole(e.target.value)}
                    >
                      <option value="member">👤 Membre</option>
                      <option value="organizer">🎯 Organisateur</option>
                      <option value="admin">⚡ Administrateur</option>
                      <option value="super-admin">👑 Super Admin</option>
                    </select>
                  </div>
                  
                  <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <BellIcon className="w-5 h-5 text-gray-600" />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                  </button>
                  
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <SettingsIcon className="w-5 h-5 text-gray-600" />
                  </button>
                  
                  <div className="relative group">
                    <button 
                      onClick={() => setShowProfileModal(true)}
                      className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-semibold"
                    >
                      {currentUser && currentUser.name.split(' ').map(n => n[0]).join('')}
                    </button>
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 hidden group-hover:block z-50">
                      <div className="px-4 py-2 border-b">
                        <p className="font-medium">{currentUser?.name}</p>
                        <p className="text-sm text-gray-600">{currentUser?.email}</p>
                      </div>
                      <button 
                        onClick={() => setShowProfileModal(true)}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                      >
                        <UserIcon className="w-4 h-4" />
                        Mon profil
                      </button>
                      <button className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-2">
                        <SettingsIcon className="w-4 h-4" />
                        Paramètres
                      </button>
                      <button 
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600 flex items-center gap-2"
                      >
                        <LogOutIcon className="w-4 h-4" />
                        Déconnexion
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex gap-8 overflow-x-auto">
            <button
              onClick={() => setActiveTab('events')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                activeTab === 'events'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              📅 Événements confirmés
            </button>
            <button
              onClick={() => setActiveTab('proposals')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                activeTab === 'proposals'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              💡 Propositions
            </button>
            <button
              onClick={() => setActiveTab('my-events')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                activeTab === 'my-events'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              ⭐ Mes événements
            </button>
            {(userRole === 'organizer' || userRole === 'admin' || userRole === 'super-admin') && (
              <button
                onClick={() => setActiveTab('manage')}
                className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                  activeTab === 'manage'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                ⚙️ Gestion
              </button>
            )}
            <button
              onClick={() => setActiveTab('calendar')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                activeTab === 'calendar'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              📆 Calendrier
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                activeTab === 'analytics'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              📊 Analytics
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <DashboardStats />

        {/* Search and Filter Bar */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="flex-1 min-w-[200px] relative">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un événement..."
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <FilterIcon className="w-5 h-5" />
            <span className="font-medium">Filtres</span>
          </button>
          <button 
            onClick={() => setShowNewProposalModal(true)}
            className="flex items-center gap-2 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
          >
            <PlusIcon className="w-5 h-5" />
            <span>Proposer un événement</span>
          </button>
          {(userRole === 'organizer' || userRole === 'admin' || userRole === 'super-admin') && (
            <button className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
              <PlusIcon className="w-5 h-5" />
              Nouvel événement
            </button>
          )}
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {activeTab === 'events' && events.filter(e => e.status !== 'proposed').map(event => (
            <EventCard key={event.id} event={event} />
          ))}
          {activeTab === 'proposals' && proposals.map((proposal, index) => (
            <EventCard key={proposal.id || index} event={proposal} isProposal={true} />
          ))}
          {activeTab === 'my-events' && events.slice(0, 2).map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>

        {/* Management Panel for Organizers/Admin */}
        {activeTab === 'manage' && (userRole === 'organizer' || userRole === 'admin' || userRole === 'super-admin') && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-2xl font-bold mb-6">Panneau de gestion</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-2">⏳ Propositions en attente</h3>
                <p className="text-3xl font-bold text-orange-600">3</p>
                <button className="mt-3 text-sm text-blue-600 hover:underline">
                  Voir les détails →
                </button>
              </div>
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-2">💰 Budget disponible</h3>
                <p className="text-3xl font-bold text-green-600">12,500€</p>
                <button className="mt-3 text-sm text-blue-600 hover:underline">
                  Gérer le budget →
                </button>
              </div>
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold mb-2">📊 Taux de participation</h3>
                <p className="text-3xl font-bold text-purple-600">87%</p>
                <button className="mt-3 text-sm text-blue-600 hover:underline">
                  Voir les stats →
                </button>
              </div>
            </div>
            
            <div className="mt-8">
              <h3 className="text-lg font-semibold mb-4">Actions rapides</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <button className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-gray-50">
                  <UserPlusIcon className="w-6 h-6 text-blue-500 mb-2" />
                  <span className="text-sm">Ajouter un membre</span>
                </button>
                <button className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-gray-50">
                  <CalendarIcon className="w-6 h-6 text-green-500 mb-2" />
                  <span className="text-sm">Créer un événement</span>
                </button>
                <button className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-gray-50">
                  <DollarSignIcon className="w-6 h-6 text-yellow-500 mb-2" />
                  <span className="text-sm">Gérer le budget</span>
                </button>
                <button className="flex flex-col items-center justify-center p-4 border rounded-lg hover:bg-gray-50">
                  <ShieldIcon className="w-6 h-6 text-purple-500 mb-2" />
                  <span className="text-sm">Modérer le contenu</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Calendar View */}
        {activeTab === 'calendar' && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Calendrier des événements</h2>
              <div className="flex gap-2">
                <button className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50">
                  Mois
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg">
                  Semaine
                </button>
                <button className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50">
                  Jour
                </button>
              </div>
            </div>
            
            <div className="border rounded-lg overflow-hidden">
              <div className="grid grid-cols-7 bg-gray-50 border-b">
                {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((day) => (
                  <div key={day} className="py-3 text-center font-medium text-gray-700">
                    {day}
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-7">
                {Array.from({ length: 35 }).map((_, index) => {
                  const date = index - 3; // Adjust for starting on Monday
                  const hasEvent = date >= 10 && date <= 15;
                  
                  return (
                    <div 
                      key={index} 
                      className={`min-h-24 p-2 border-r border-b ${date === 7 ? 'bg-blue-50' : ''}`}
                    >
                      {date > 0 && date <= 30 && (
                        <>
                          <div className={`text-right p-1 ${date === 7 ? 'font-bold text-blue-600' : ''}`}>
                            {date} Nov
                          </div>
                          {hasEvent && (
                            <div className="mt-1 text-xs bg-blue-100 text-blue-800 rounded p-1 truncate">
                              Team Building
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Analytics View */}
        {activeTab === 'analytics' && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-2xl font-bold mb-6">Analytics et Reporting</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="border rounded-lg p-6">
                <h3 className="font-semibold mb-4">Participation par catégorie</h3>
                <div className="space-y-4">
                  {[
                    { category: 'Sport', percentage: 35, color: 'bg-blue-500' },
                    { category: 'Social', percentage: 25, color: 'bg-green-500' },
                    { category: 'Culturel', percentage: 20, color: 'bg-purple-500' },
                    { category: 'Formation', percentage: 15, color: 'bg-yellow-500' },
                    { category: 'Bien-être', percentage: 5, color: 'bg-pink-500' }
                  ].map((item, index) => (
                    <div key={index}>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">{item.category}</span>
                        <span className="text-sm font-medium">{item.percentage}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`${item.color} h-2 rounded-full`}
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="border rounded-lg p-6">
                <h3 className="font-semibold mb-4">Satisfaction des événements</h3>
                <div className="flex items-end justify-between h-40">
                  {[
                    { month: 'Juin', rating: 4.2 },
                    { month: 'Juil', rating: 4.5 },
                    { month: 'Août', rating: 4.0 },
                    { month: 'Sep', rating: 4.7 },
                    { month: 'Oct', rating: 4.8 },
                    { month: 'Nov', rating: 4.6 }
                  ].map((data, index) => (
                    <div key={index} className="flex flex-col items-center">
                      <div className="text-xs mb-1">{data.rating}</div>
                      <div 
                        className="w-8 bg-blue-500 rounded-t"
                        style={{ height: `${data.rating * 15}px` }}
                      />
                      <div className="text-xs mt-1">{data.month}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="border rounded-lg p-6">
              <h3 className="font-semibold mb-4">Budget et dépenses</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">12,500€</div>
                  <div className="text-sm text-gray-600">Budget alloué</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">8,750€</div>
                  <div className="text-sm text-gray-600">Dépensé</div>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">3,750€</div>
                  <div className="text-sm text-gray-600">Restant</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">70%</div>
                  <div className="text-sm text-gray-600">Taux d'utilisation</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default EventManagementPlatform;