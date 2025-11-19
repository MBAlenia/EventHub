#!/bin/bash
cd "$(dirname "$0")"
node backend/populate-analytics-data.js
read -p "Press any key to continue..."