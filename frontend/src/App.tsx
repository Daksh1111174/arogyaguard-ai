import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ClaimDetailModal } from './components/ClaimDetailModal';
import { DashboardOverview, Claim } from './types';
import { claimsApi } from './services/api';

import { DashboardPage } from './pages/DashboardPage';
import { ClaimsPage } from './pages/ClaimsPage';
import { PatientsPage } from './pages/PatientsPage';
import { PoliciesPage } from './pages/PoliciesPage';
import { ProvidersPage } from './pages/ProvidersPage';
import { FraudAnalyticsPage } from './pages/FraudAnalyticsPage';
import { FinancialAnalyticsPage } from './pages/FinancialAnalyticsPage';
import { ModelLabPage } from './pages/ModelLabPage';
import { InvestigationQueuePage } from './pages/InvestigationQueuePage';
import { RulesControlPage } from './pages/RulesControlPage';
import { AlertsPage } from './pages/AlertsPage';
import { AuditLogsPage } from './pages/AuditLogsPage';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [activeAlertsCount, setActiveAlertsCount] = useState(0);

  const refreshData = async () => {
    try {
      const data = await claimsApi.getOverview();
      setOverview(data);
      const alerts = await claimsApi.getAlerts(false);
      setActiveAlertsCount(alerts.length);
    } catch (err) {
      console.error('Failed to load ArogyaGuard AI backend data:', err);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleSelectClaim = async (claim: Claim) => {
    try {
      const fullClaim = await claimsApi.getClaimDetail(claim.claim_id);
      setSelectedClaim(fullClaim);
    } catch (e) {
      setSelectedClaim(claim);
    }
  };

  const handleStatusUpdate = async (claimId: string, status: string, reason: string, approvedAmount?: number) => {
    try {
      const updated = await claimsApi.updateClaimStatus(claimId, status, reason, approvedAmount);
      setSelectedClaim(updated);
      refreshData();
    } catch (err) {
      alert('Error updating claim status: ' + err);
    }
  };

  const handleReanalyze = async (claimId: string) => {
    try {
      const reanalyzed = await claimsApi.reanalyzeClaim(claimId);
      setSelectedClaim(reanalyzed);
      refreshData();
    } catch (err) {
      alert('Error re-analyzing claim: ' + err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <Navbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        activeAlertsCount={activeAlertsCount}
      />

      <div className="flex flex-1">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        <main className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full">
          {activeTab === 'dashboard' && (
            <DashboardPage
              data={overview}
              onSelectClaim={handleSelectClaim}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'claims' && (
            <ClaimsPage
              onSelectClaim={handleSelectClaim}
              searchTerm={searchTerm}
            />
          )}

          {activeTab === 'investigation' && (
            <InvestigationQueuePage onSelectClaim={handleSelectClaim} />
          )}

          {activeTab === 'rules' && <RulesControlPage />}
          {activeTab === 'patients' && <PatientsPage />}
          {activeTab === 'policies' && <PoliciesPage />}
          {activeTab === 'providers' && <ProvidersPage />}
          {activeTab === 'fraud-analytics' && <FraudAnalyticsPage />}
          {activeTab === 'financial-analytics' && <FinancialAnalyticsPage />}
          {activeTab === 'model-lab' && <ModelLabPage />}
          {activeTab === 'alerts' && <AlertsPage />}
          {activeTab === 'audit-logs' && <AuditLogsPage />}
        </main>
      </div>

      {/* Claim Inspection Modal Drawer */}
      <ClaimDetailModal
        claim={selectedClaim}
        onClose={() => setSelectedClaim(null)}
        onStatusUpdate={handleStatusUpdate}
        onReanalyze={handleReanalyze}
      />
    </div>
  );
};

export default App;
