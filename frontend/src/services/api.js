/**
 * GoldVision API Client
 * Connects frontend smoothly to FastAPI backend.
 */

const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

async function fetchJson(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || `HTTP Error ${res.status}: ${res.statusText}`);
    }

    return await res.json();
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error);
    throw error;
  }
}

export const goldApi = {
  // Live Price
  getLivePrice: () => fetchJson('/gold/live'),

  // Historical price series
  getHistoricalData: (range = '1Y', limit = null) => {
    let query = `?range=${range}`;
    if (limit) query += `&limit=${limit}`;
    return fetchJson(`/gold/history${query}`);
  },

  // Market Summary Statistics
  getMarketSummary: () => fetchJson('/gold/summary'),

  // Seasonality & Trends
  getTrends: () => fetchJson('/gold/trends'),

  // Exploratory Data Analysis & Cleaning Audit
  getEDAAnalysis: () => fetchJson('/gold/analysis'),

  // Export CSV download link
  getExportCSVUrl: () => `${BASE_URL}/gold/export-csv`,

  // Prediction evaluations
  getModelResults: () => fetchJson('/prediction/results'),

  // Train ML Models
  trainModels: (modelName = 'RandomForest', trainRatio = 0.8) =>
    fetchJson('/prediction/train', {
      method: 'POST',
      body: JSON.stringify({ model_name: modelName, train_ratio: trainRatio }),
    }),

  // Forecast future prices (7 or 30 days)
  forecastPrice: (modelName = 'RandomForest', horizonDays = 30) =>
    fetchJson('/prediction/forecast', {
      method: 'POST',
      body: JSON.stringify({ model_name: modelName, horizon_days: horizonDays }),
    }),

  // Backend Health check
  checkHealth: () => fetchJson('/health'),
};
