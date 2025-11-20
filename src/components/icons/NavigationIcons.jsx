import React from 'react';
import BaseIcon from './BaseIcon';

export const CalendarIcon = (props) => (
  <BaseIcon {...props}>
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
  </BaseIcon>
);

export const ChevronLeftIcon = (props) => (
  <BaseIcon {...props}>
    <polyline points="15 18 9 12 15 6"></polyline>
  </BaseIcon>
);

export const ChevronRightIcon = (props) => (
  <BaseIcon {...props}>
    <polyline points="9 18 15 12 9 6"></polyline>
  </BaseIcon>
);

export const MenuIcon = (props) => (
  <BaseIcon {...props}>
    <line x1="3" y1="12" x2="21" y2="12"></line>
    <line x1="3" y1="6" x2="21" y2="6"></line>
    <line x1="3" y1="18" x2="21" y2="18"></line>
  </BaseIcon>
);

export const SearchIcon = (props) => (
  <BaseIcon {...props}>
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </BaseIcon>
);