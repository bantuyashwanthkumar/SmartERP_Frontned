import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import AdminPage from '../features/admin/pages/AdminPage';
import AiAssistantPage from '../features/ai-assistant/pages/AiAssistantPage';
import LoginPage from '../features/auth/pages/LoginPage';
import DashboardPage from '../features/dashboard/pages/DashboardPage';
import FinancePage from '../features/finance/pages/FinancePage';
import InventoryPage from '../features/inventory/pages/InventoryPage';
import ProcurementPage from '../features/procurement/pages/ProcurementPage';
import ProductionPage from '../features/production/pages/ProductionPage';
import SalesOrdersPage from '../features/sales/pages/SalesOrdersPage';
import WarehousePage from '../features/warehouse/pages/WarehousePage';
import { ProtectedRoute } from './ProtectedRoute';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/sales" element={<SalesOrdersPage />} />
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/production" element={<ProductionPage />} />
        <Route path="/procurement" element={<ProcurementPage />} />
        <Route path="/warehouse" element={<WarehousePage />} />
        <Route path="/finance" element={<FinancePage />} />
        <Route path="/ai-assistant" element={<AiAssistantPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
