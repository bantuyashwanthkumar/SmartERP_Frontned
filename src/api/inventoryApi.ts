import axiosClient, { USE_DEMO_DATA } from './axiosClient';
import { demoStore } from '../services/demoStore';
import type {
  InventoryItem,
  InventoryTransaction,
  Product,
  RawMaterial,
  User,
  Warehouse,
} from '../types';

export const inventoryApi = {
  async getInventory(): Promise<InventoryItem[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().inventory];
    const { data } = await axiosClient.get<InventoryItem[]>('/api/v1/inventory');
    return data;
  },

  async getTransactions(): Promise<InventoryTransaction[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().inventoryTransactions];
    const { data } = await axiosClient.get<InventoryTransaction[]>('/api/v1/inventory/transactions');
    return data;
  },

  async getProducts(): Promise<Product[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().products];
    const { data } = await axiosClient.get<Product[]>('/api/v1/products');
    return data;
  },

  async getRawMaterials(): Promise<RawMaterial[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().rawMaterials];
    const { data } = await axiosClient.get<RawMaterial[]>('/api/v1/raw-materials');
    return data;
  },

  async getWarehouses(): Promise<Warehouse[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().warehouses];
    const { data } = await axiosClient.get<Warehouse[]>('/api/v1/warehouses');
    return data;
  },

  async adjustStock(
    inventoryId: number,
    delta: number,
    reason: string,
    actor: User
  ): Promise<InventoryItem> {
    if (USE_DEMO_DATA) return demoStore.adjustInventory(inventoryId, delta, reason, actor);
    const { data } = await axiosClient.post<InventoryItem>('/api/v1/inventory/adjust', {
      inventory_id: inventoryId,
      delta,
      reason,
    });
    return data;
  },
};
