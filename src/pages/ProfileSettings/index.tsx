import {  Typography } from 'antd';
import { useAccountSettings } from '../../components/PersonSettings/useAccountSettings';
import { BusinessInfoSection } from '../../components/PersonSettings/BusinessInfoSection';
import { SecuritySection } from '../../components/PersonSettings/SecuritySection';
import { BillingSection } from '../../components/PersonSettings/BillingSection';
import { AppLayout } from '../../components/AppLayout';

const { Title } = Typography;

export const AccountSettingsPage = () => {
  const {
    businessInfo,
    securitySettings,
    billingInfo,
    loading,
    saveBusinessInfo,
    toggle2FA,
    regenerateBackupCodes,
    upgradePlan,
    updatePaymentMethod,
    viewInvoices,
  } = useAccountSettings();

  return (
    <AppLayout>
      <div className="p-6">
        <Title level={2}>Account Settings</Title>
        
        <BusinessInfoSection
          initialValues={businessInfo}
          onSave={saveBusinessInfo}
          loading={loading.business}
        />

        <SecuritySection
          twoFactorEnabled={securitySettings.twoFactorEnabled}
          onToggle2FA={toggle2FA}
          onRegenerateBackupCodes={regenerateBackupCodes}
        />

        <BillingSection
          billingInfo={billingInfo}
          onUpgrade={upgradePlan}
          onUpdatePayment={updatePaymentMethod}
          onViewInvoices={viewInvoices}
        />
      </div>
    </AppLayout>
  );
};

export default AccountSettingsPage;