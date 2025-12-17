<<<<<<< HEAD

import { Space, Typography } from 'antd';
=======
import { useState } from 'react';
import { Card, Space, Typography } from 'antd';
>>>>>>> bf9f82481911fc5d32118175ea3d2ff4606e27e8
import { AppLayout } from '../../components/AppLayout';
import { useSupport } from '../../components/Support/useSupport';
import { SystemAlerts } from '../../components/Support/SystemAlerts';
import { MaintenanceNotice } from '../../components/Support/MaintenanceNotice';
import { SupportForm } from '../../components/Support/SupportForm';

const { Title } = Typography;

export const SupportPage = () => {
  const {
    alerts,
    maintenanceNotices,
    loading,
    refreshAlerts,
    dismissAlert,
    submitSupportRequest,
  } = useSupport();

  return (
    <AppLayout>
      <div className="p-6">
        <Title level={2}>Support & Notices</Title>
        
        <Space direction="vertical" size={16} className="w-full">
          <SystemAlerts
            alerts={alerts}
            loading={loading}
            onRefresh={refreshAlerts}
            onDismiss={dismissAlert}
          />

          <MaintenanceNotice notices={maintenanceNotices} />

          <SupportForm
            onSubmit={submitSupportRequest}
            loading={loading}
          />
        </Space>
      </div>
    </AppLayout>
  );
};

export default SupportPage;