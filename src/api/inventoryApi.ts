import axiosClient, { fetchList, USE_DEMO_DATA } from './axiosClient';
import { demoStore } from '../services/demoStore';
import {
  toInventoryItems,
  toProduct,
  toRawMaterial,
  toTransactions,
  toWarehouse,
  type ApiInventory,
  type ApiProduct,
  type ApiRawMaterial,
  type ApiTransaction,
  type ApiWarehouse,
} from './backendMappers';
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
    const [rows, products, materials, warehouses] = await Promise.all([
      fetchList<ApiInventory>('inventory', 'oldest'),
      inventoryApi.getProducts(),
      inventoryApi.getRawMaterials(),
      inventoryApi.getWarehouses(),
    ]);
    return toInventoryItems(rows, products, materials, warehouses);
  },

  async getTransactions(): Promise<InventoryTransaction[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().inventoryTransactions];
    const [{ data }, inventory] = await Promise.all([
      axiosClient.get<ApiTransaction[]>('/api/v1/inventory/transactions', {
        params: { limit: 1000 },
      }),
      inventoryApi.getInventory(),
    ]);
    return toTransactions(data, inventory);
  },

  async getProducts(): Promise<Product[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().products];
    return (await fetchList<ApiProduct>('products', 'oldest')).map(toProduct);
  },

  async getRawMaterials(): Promise<RawMaterial[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().rawMaterials];
    return (await fetchList<ApiRawMaterial>('raw-materials', 'oldest')).map(toRawMaterial);
  },

  async getWarehouses(): Promise<Warehouse[]> {
    if (USE_DEMO_DATA) return [...demoStore.getState().warehouses];
    // The first warehouse is the default receiving location
    return (await fetchList<ApiWarehouse>('warehouses', 'oldest')).map(toWarehouse);
  },

  async adjustStock(
    inventoryId: number,
    delta: number,
    reason: string,
    actor: User
  ): Promise<InventoryItem> {
    if (USE_DEMO_DATA) return demoStore.adjustInventory(inventoryId, delta, reason, actor);
    await axiosClient.post('/api/v1/inventory/adjust', {
      inventory_id: inventoryId,
      adjustment_type: delta >= 0 ? 'IN' : 'OUT',
      quantity: Math.abs(delta),
      reference_type: 'manual_adjustment',
      notes: reason,
    });
    const item = (await inventoryApi.getInventory()).find((i) => i.id === inventoryId);
    if (!item) throw new Error('Inventory record not found.');
    return item;
  },
};
