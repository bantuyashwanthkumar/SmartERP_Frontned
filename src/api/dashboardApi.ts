import axiosClient, { USE_DEMO_DATA } from './axiosClient';
import { demoStore } from '../services/demoStore';
import { toKpis, type ApiKpis } from './backendMappers';
import { inventoryApi } from './inventoryApi';
import { procurementApi } from './procurementApi';
import { productionApi } from './productionApi';
import { salesApi } from './salesApi';
import type {
  DashboardKPIs,
  MaterialShortageSummary,
  RevenueProductionPoint,
  StockHealthPoint,
} from '../types';

export const dashboardApi = {
  async getKpis(): Promise<DashboardKPIs> {
    if (USE_DEMO_DATA) return demoStore.getDashboardKPIs();
    const { data } = await axiosClient.get<ApiKpis>('/api/v1/dashboard/kpis');
    return toKpis(data);
  },

  async getRevenueSeries(): Promise<RevenueProductionPoint[]> {
    if (USE_DEMO_DATA) return demoStore.getRevenueProductionSeries();
    const [sales, production, materials] = await Promise.all([
      salesApi.getSalesOrders(),
      productionApi.getProductionOrders(),
      inventoryApi.getRawMaterials(),
    ]);
    const unitCost = new Map(materials.map((m) => [m.id, m.unit_cost]));
    const now = new Date();
    return Array.from({ length: 6 }, (_, index) => {
      const month = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
      const inMonth = (iso: string) => {
        const date = new Date(iso);
        return date.getFullYear() === month.getFullYear() && date.getMonth() === month.getMonth();
      };
      const completed = production.filter(
        (p) => p.status === 'COMPLETED' && inMonth(p.scheduled_end)
      );
      return {
        month: month.toLocaleDateString('en-IN', { month: 'short' }),
        sales_revenue: sales
          .filter((s) => inMonth(s.order_date))
          .reduce((sum, s) => sum + s.total_amount, 0),
        production_cost: completed
          .flatMap((p) => p.materials)
          .reduce((sum, m) => sum + m.issued_quantity * (unitCost.get(m.material_id) ?? 0), 0),
        units_produced: completed.reduce((sum, p) => sum + p.quantity, 0),
      };
    });
  },

  async getStockHealthSeries(): Promise<StockHealthPoint[]> {
    if (USE_DEMO_DATA) return demoStore.getStockHealthSeries();
    return (await inventoryApi.getInventory()).map((item) => ({
      name: item.item_name,
      available: item.available_quantity,
      safety_stock: item.safety_stock,
      reorder_point: item.reorder_point,
    }));
  },

  async getShortages(): Promise<MaterialShortageSummary[]> {
    if (USE_DEMO_DATA) return demoStore.getMaterialShortageSummary();
    const [orders, suppliers] = await Promise.all([
      productionApi.getProductionOrders(),
      procurementApi.getSuppliers(),
    ]);
    // Suppliers are not linked to materials in the backend, so suggest the fastest one
    const fastest = [...suppliers].sort((a, b) => a.lead_time_days - b.lead_time_days)[0];
    return orders.flatMap((order) =>
      order.materials
        .filter((m) => m.shortage_quantity > 0)
        .map((m) => ({
          material_id: m.material_id,
          material_name: m.material_name,
          production_order_number: order.order_number,
          required: m.required_quantity,
          available: m.available_quantity,
          shortage: m.shortage_quantity,
          uom: m.uom,
          recommended_supplier: fastest?.name ?? '—',
          lead_time_days: fastest?.lead_time_days ?? 0,
        }))
    );
  },
};
