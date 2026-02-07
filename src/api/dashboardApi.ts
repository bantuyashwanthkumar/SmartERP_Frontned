import axiosClient, { USE_DEMO_DATA } from './axiosClient';
import { demoStore } from '../services/demoStore';
import type {
  DashboardKPIs,
  MaterialShortageSummary,
  RevenueProductionPoint,
  StockHealthPoint,
} from '../types';

export const dashboardApi = {
  async getKpis(): Promise<DashboardKPIs> {
    if (USE_DEMO_DATA) return demoStore.getDashboardKPIs();
    const { data } = await axiosClient.get<DashboardKPIs>('/api/v1/dashboard/kpis');
    return data;
  },

  async getRevenueSeries(): Promise<RevenueProductionPoint[]> {
    return demoStore.getRevenueProductionSeries();
  },

  async getStockHealthSeries(): Promise<StockHealthPoint[]> {
    return demoStore.getStockHealthSeries();
  },

  async getShortages(): Promise<MaterialShortageSummary[]> {
    return demoStore.getMaterialShortageSummary();
  },
};
