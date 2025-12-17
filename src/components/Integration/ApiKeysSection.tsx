import { Button, Card, Descriptions, Space, Tag, Typography, message } from "antd";
import { CopyOutlined, RedoOutlined, SafetyOutlined } from "@ant-design/icons";
import { useState } from "react";

const { Text } = Typography;

interface ApiKey {
  key: string;
  type: 'test' | 'live';
  lastUsed?: string;
  created: string;
}

interface ApiKeysSectionProps {
  keys: ApiKey[];
  onRegenerate: (type: 'test' | 'live') => Promise<void>;
}

export const ApiKeysSection = ({ keys, onRegenerate }: ApiKeysSectionProps) => {
  const [loading, setLoading] = useState<'test' | 'live' | null>(null);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    message.success('Copied to clipboard!');
  };

  const handleRegenerate = async (type: 'test' | 'live') => {
    setLoading(type);
    try {
      await onRegenerate(type);
      message.success(`${type === 'test' ? 'Test' : 'Live'} key regenerated`);
    } catch (error) {
      message.error('Failed to regenerate key');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      {keys.map((apiKey) => (
        <Card key={apiKey.type} title={
          <Space>
            <SafetyOutlined />
            <span>{apiKey.type === 'test' ? 'Test' : 'Live'} API Key</span>
            <Tag color={apiKey.type === 'test' ? 'orange' : 'green'}>
              {apiKey.type === 'test' ? 'SANDBOX' : 'PRODUCTION'}
            </Tag>
          </Space>
        }>
          <Descriptions column={1}>
            <Descriptions.Item label="API Key">
              <Space>
                <Text code>{apiKey.key}</Text>
                <Button
                  icon={<CopyOutlined />}
                  onClick={() => copyToClipboard(apiKey.key)}
                  size="small"
                />
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="Created">
              {apiKey.created}
            </Descriptions.Item>
            {apiKey.lastUsed && (
              <Descriptions.Item label="Last Used">
                {apiKey.lastUsed}
              </Descriptions.Item>
            )}
          </Descriptions>

          <div className="mt-4">
            <Button
              icon={<RedoOutlined />}
              onClick={() => handleRegenerate(apiKey.type)}
              loading={loading === apiKey.type}
              danger
            >
              Regenerate {apiKey.type === 'test' ? 'Test' : 'Live'} Key
            </Button>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded">
            <Text type="secondary">
              <strong>Usage notes:</strong> {apiKey.type === 'test' ? (
                'Use this key for testing and development. No real transactions will be processed.'
              ) : (
                'Use this key in production only. Keep it secure and never expose it in client-side code.'
              )}
            </Text>
          </div>
        </Card>
      ))}
    </div>
  );
};