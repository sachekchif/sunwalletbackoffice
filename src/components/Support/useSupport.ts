import { useState } from 'react';
import { message } from 'antd';

interface SystemAlert {
  id: string;
  type: 'error' | 'warning' | 'info' | 'maintenance';
  title: string;
  message: string;
  timestamp: string;
  resolved: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface MaintenanceNotice {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  status: 'upcoming' | 'in-progress' | 'completed';
}

interface SupportFormValues {
  subject: string;
  category: string;
  message: string;
  contactEmail: string;
}

export const useSupport = () => {
  const [alerts, setAlerts] = useState<SystemAlert[]>([
    {
      id: '1',
      type: 'error',
      title: 'Webhook Delivery Issues',
      message: 'Your webhook URL returned 500 errors 5 times today',
      timestamp: 'Today at 14:30',
      resolved: false,
      action: {
        label: 'View logs',
        onClick: () => message.info('Would navigate to API logs filtered for these errors'),
      },
    },
    {
      id: '2',
      type: 'info',
      title: 'SDK Update Available',
      message: 'New version (v2.5.0) of Node.js SDK is available',
      timestamp: 'Yesterday at 09:15',
      resolved: false,
      action: {
        label: 'View changelog',
        onClick: () => message.info('Would show SDK changelog'),
      },
    },
  ]);

  const [maintenanceNotices] = useState<MaintenanceNotice[]>([
    {
      id: '1',
      title: 'Scheduled API Maintenance',
      description: 'We will be performing routine maintenance on our API infrastructure',
      startTime: 'April 20, 2023 01:00 UTC',
      endTime: 'April 20, 2023 03:00 UTC',
      status: 'upcoming',
    },
  ]);

  const [loading, setLoading] = useState(false);

  const refreshAlerts = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      message.success('Alerts refreshed');
    } catch (error) {
      message.error('Failed to refresh alerts');
    } finally {
      setLoading(false);
    }
  };

  const dismissAlert = (id: string) => {
    setAlerts(alerts.map(alert => 
      alert.id === id ? { ...alert, resolved: true } : alert
    ));
    message.success('Alert dismissed');
  };

  const submitSupportRequest = async (values: SupportFormValues) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      console.log('Support request submitted:', values);
    } finally {
      setLoading(false);
    }
  };

  return {
    alerts,
    maintenanceNotices,
    loading,
    refreshAlerts,
    dismissAlert,
    submitSupportRequest,
  };
};