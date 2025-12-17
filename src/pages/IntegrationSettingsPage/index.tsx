<<<<<<< HEAD
// @ts-nocheck
=======
>>>>>>> bf9f82481911fc5d32118175ea3d2ff4606e27e8
import { useState } from 'react';
import { Tabs, Typography, message } from 'antd';
import { AppLayout } from '../../components/AppLayout';
import { EnvironmentToggle } from '../../components/Integration/EnvironmentToggle';
import { ApiKeysSection } from '../../components/Integration/ApiKeysSection';
import { WebhooksSection } from '../../components/Integration/WebhooksSection';
import { SdksSection } from '../../components/Integration/SdksSection';
import { AlertsSection } from '../../components/Integration/AlertsSection';

const { Title } = Typography;
const { TabPane } = Tabs;

const IntegrationSettingsPage = () => {
  const [mode, setMode] = useState<'sandbox' | 'live'>('sandbox');
  const [testWebhookUrl, setTestWebhookUrl] = useState('');
  const [liveWebhookUrl, setLiveWebhookUrl] = useState('');
  const [loading, setLoading] = useState(false);

  // Mock data
  const apiKeys = [
    {
      key: 'sk_test_51K...W2H',
      type: 'test' as const,
      created: '2023-05-15',
      lastUsed: '2023-06-20',
    },
    {
      key: 'sk_live_51K...X5Y',
      type: 'live' as const,
      created: '2023-06-01',
    },
  ];

  const webhookLogs = [
    {
      id: '1',
      timestamp: '2023-06-20 14:30:22',
      url: 'https://yourdomain.com/webhook',
      status: 200,
      response: 'OK',
      payload: '{}',
    },
    {
      id: '2',
      timestamp: '2023-06-20 14:28:10',
      url: 'https://yourdomain.com/webhook',
      status: 500,
      response: 'Internal Server Error',
      payload: '{}',
    },
  ];

  const sdks = [
    { language: 'Node.js', url: '#', version: '2.4.1' },
    { language: 'Python', url: '#', version: '1.8.3' },
    { language: 'PHP', url: '#', version: '3.1.0' },
    { language: 'Ruby', url: '#', version: '2.0.4' },
    { language: 'Java', url: '#', version: '4.2.0' },
    { language: 'Go', url: '#', version: '1.5.2' },
  ];

  const postmanCollections = [
    { name: 'Core API Collection', url: '#' },
    { name: 'Webhooks Collection', url: '#' },
  ];

  const alerts = [
    {
      id: '1',
      type: 'error' as const,
      message: '500 error detected in your webhook responses',
      timestamp: '2023-06-20 14:28:10',
      resolved: false,
    },
  ];

  const updates = [
    {
      version: '2.4.0',
      date: '2023-06-15',
      changes: [
        'Added support for recurring payments',
        'Improved webhook delivery system',
        'Fixed authentication issues',
      ],
    },
  ];

  const handleToggleMode = async (newMode: 'sandbox' | 'live') => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      setMode(newMode);
      message.success(`Switched to ${newMode} mode`);
    } catch (error) {
      message.error('Failed to switch mode');
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerateKey = async (type: 'test' | 'live') => {
    // In a real app, this would call your API
    message.info(`Regenerating ${type} key...`);
    await new Promise(resolve => setTimeout(resolve, 1000));
  };

  const handleSaveWebhook = async (url: string) => {
    if (mode === 'sandbox') {
      setTestWebhookUrl(url);
    } else {
      setLiveWebhookUrl(url);
    }
    await new Promise(resolve => setTimeout(resolve, 500));
  };

  const handleTestWebhook = async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
  };

  return (
    <AppLayout>
      <div className="p-6">
        <Title level={2} className="mb-6">Integration Settings</Title>
        
        <EnvironmentToggle 
          currentMode={mode} 
          onToggle={handleToggleMode} 
        />

        <Tabs defaultActiveKey="api-keys">
          <TabPane tab="API Keys" key="api-keys">
            <ApiKeysSection 
              keys={apiKeys} 
              onRegenerate={handleRegenerateKey} 
            />
          </TabPane>

          <TabPane tab="Webhooks" key="webhooks">
            <WebhooksSection
              mode={mode}
              webhookUrl={mode === 'sandbox' ? testWebhookUrl : liveWebhookUrl}
              logs={webhookLogs}
              onSave={handleSaveWebhook}
              onTest={handleTestWebhook}
            />
          </TabPane>

          <TabPane tab="SDKs & Docs" key="sdks">
            <SdksSection
              sdks={sdks}
              postmanCollections={postmanCollections}
              apiReferenceUrl="#"
            />
          </TabPane>

          <TabPane tab="Alerts & Notices" key="alerts">
            <AlertsSection 
              alerts={alerts} 
              updates={updates} 
            />
          </TabPane>
        </Tabs>
      </div>
    </AppLayout>
  );
};

export default IntegrationSettingsPage;