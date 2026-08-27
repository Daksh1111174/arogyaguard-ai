import axios from 'axios';
import {
  DashboardOverview,
  Claim,
  Patient,
  Policy,
  Provider,
  FinancialAnalytics,
  ModelPerformance,
  AuditLog,
  Alert,
  FraudRule
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const claimsApi = {
  getOverview: async (): Promise<DashboardOverview> => {
    const res = await api.get<DashboardOverview>('/dashboard/overview');
    return res.data;
  },

  getClaims: async (params?: {
    skip?: number;
    limit?: number;
    status?: string;
    risk_level?: string;
    search?: string;
  }): Promise<{ total: number; claims: Claim[] }> => {
    const res = await api.get('/claims', { params });
    return res.data;
  },

  getClaimDetail: async (claimId: string): Promise<Claim> => {
    const res = await api.get<Claim>(`/claims/${claimId}`);
    return res.data;
  },

  submitClaim: async (claimData: Partial<Claim>): Promise<Claim> => {
    const res = await api.post<Claim>('/claims', claimData);
    return res.data;
  },

  reanalyzeClaim: async (claimId: string): Promise<Claim> => {
    const res = await api.post<Claim>(`/claims/${claimId}/analyze`);
    return res.data;
  },

  validateClaim: async (claimId: string): Promise<any> => {
    const res = await api.post(`/claims/${claimId}/validate`);
    return res.data;
  },

  exportClaimsCSV: (params?: { status?: string; risk_level?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.risk_level) query.append('risk_level', params.risk_level);
    if (params?.search) query.append('search', params.search);
    window.open(`${API_BASE_URL}/claims/export?${query.toString()}`, '_blank');
  },

  updateClaimStatus: async (
    claimId: string,
    status: string,
    reason?: string,
    approvedAmount?: number
  ): Promise<Claim> => {
    const res = await api.post<Claim>(`/claims/${claimId}/status`, {
      status,
      reason,
      approved_amount: approvedAmount,
      user_id: 'CLAIMS_OFFICER_01'
    });
    return res.data;
  },

  batchUpdateStatus: async (
    claimIds: string[],
    status: string,
    reason?: string
  ): Promise<Claim[]> => {
    const res = await api.post<Claim[]>('/claims/batch-status', {
      claim_ids: claimIds,
      status,
      reason: reason || `Batch ${status} decision by Admin Officer.`,
      user_id: 'ADMIN_OFFICER_01'
    });
    return res.data;
  },

  getPatients: async (params?: { skip?: number; limit?: number; search?: string }): Promise<{ total: number; patients: Patient[] }> => {
    const res = await api.get('/patients', { params });
    return res.data;
  },

  getPolicies: async (params?: { skip?: number; limit?: number; policy_type?: string }): Promise<{ total: number; policies: Policy[] }> => {
    const res = await api.get('/policies', { params });
    return res.data;
  },

  getProviders: async (params?: { skip?: number; limit?: number; search?: string }): Promise<{ total: number; providers: Provider[] }> => {
    const res = await api.get('/providers', { params });
    return res.data;
  },

  getFinancialAnalytics: async (): Promise<FinancialAnalytics> => {
    const res = await api.get<FinancialAnalytics>('/analytics/financial');
    return res.data;
  },

  getGlobalSHAPSummary: async (): Promise<Array<{ feature: string; mean_shap_value: number }>> => {
    const res = await api.get('/analytics/shap-global');
    return res.data;
  },

  getModelPerformance: async (): Promise<ModelPerformance> => {
    const res = await api.get<ModelPerformance>('/models/performance');
    return res.data;
  },

  retrainModels: async (): Promise<any> => {
    const res = await api.post('/models/retrain');
    return res.data;
  },

  getAlerts: async (resolved = false): Promise<Alert[]> => {
    const res = await api.get<Alert[]>('/alerts', { params: { resolved } });
    return res.data;
  },

  resolveAlert: async (id: number): Promise<Alert> => {
    const res = await api.post<Alert>(`/alerts/${id}/resolve`);
    return res.data;
  },

  getAuditLogs: async (params?: { skip?: number; limit?: number; claim_id?: string }): Promise<{ total: number; logs: AuditLog[] }> => {
    const res = await api.get('/audit-logs', { params });
    return res.data;
  },

  getRules: async (): Promise<FraudRule[]> => {
    const res = await api.get<FraudRule[]>('/rules');
    return res.data;
  },

  updateRule: async (ruleId: string, is_active?: boolean, severity?: string): Promise<FraudRule> => {
    const res = await api.put<FraudRule>(`/rules/${ruleId}`, { is_active, severity });
    return res.data;
  }
};

export default api;
