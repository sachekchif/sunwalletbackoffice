// @ts-nocheck
import { Button, Card, Descriptions, Input, Space, Table, Tag, message } from "antd";
import { ThunderboltOutlined } from "@ant-design/icons";
import { Button, Card, Descriptions, Input, Space, Table, Tag, message } from "antd";
import { CopyOutlined, ThunderboltOutlined } from "@ant-design/icons";
import { useState } from "react";

interface WebhookLog {
  id: string;
  timestamp: string;
  url: string;
  status: number;
  response: string;
  payload: string;
}

interface WebhooksSectionProps {
  mode: 'sandbox' | 'live';
  webhookUrl: string;
  logs: WebhookLog[];
  onSave: (url: string) => Promise<void>;
  onTest: () => Promise<void>;
}

export const WebhooksSection = ({ 
  mode, 
  webhookUrl, 
  logs, 
  onSave, 
  onTest 
}: WebhooksSectionProps) => {
  const [url, setUrl] = useState(webhookUrl);
  const [loading, setLoading] = useState<'save' | 'test' | null>(null);

  const columns = [
    {
      title: 'Time',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 160,
    },
    {
      title: 'URL',
      dataIndex: 'url',
      key: 'url',
      ellipsis: true,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => (
        <Tag color={status >= 200 && status < 300 ? 'green' : 'red'}>
          {status}
        </Tag>
      ),
      width: 100,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: WebhookLog) => (
        <Button 
          type="link" 
          size="small"
          onClick={() => message.info(record.response)}
        >
          View Response
        </Button>
      ),
      width: 120,
    },
  ];

  const handleSave = async () => {
    setLoading('save');
    try {
      await onSave(url);
      message.success('Webhook URL saved successfully');
    } catch (error) {
      message.error('Failed to save webhook URL');
    } finally {
      setLoading('save');
    }
  };

  const handleTest = async () => {
    setLoading('test');
    try {
      await onTest();
      message.success('Webhook test triggered successfully');
    } catch (error) {
      message.error('Failed to test webhook');
    } finally {
      setLoading('test');
    }
  };

  return (
    <div className="space-y-6">
      <Card title={
        <Space>
          <ThunderboltOutlined />
          <span>{mode === 'sandbox' ? 'Sandbox' : 'Live'} Webhook Configuration</span>
        </Space>
      }>
        <Descriptions column={1}>
          <Descriptions.Item label="Webhook URL">
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://yourdomain.com/webhook"
              addonAfter={
                <Button 
                  type="primary" 
                  onClick={handleSave}
                  loading={loading === 'save'}
                >
                  Save
                </Button>
              }
            />
          </Descriptions.Item>
          <Descriptions.Item label="Current Status">
            {webhookUrl ? (
              <Tag color="green">Active</Tag>
            ) : (
              <Tag color="orange">Not configured</Tag>
            )}
          </Descriptions.Item>
        </Descriptions>

        <div className="mt-4">
          <Button
            icon={<ThunderboltOutlined />}
            onClick={handleTest}
            loading={loading === 'test'}
            disabled={!webhookUrl}
          >
            Test Webhook
          </Button>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded">
          <p className="font-medium mb-2">Webhook Requirements:</p>
          <ul className="list-disc pl-5 text-gray-600">
            <li>Must be HTTPS (SSL secured)</li>
            <li>Should respond within 5 seconds</li>
            <li>Must return 2xx status code for success</li>
          </ul>
        </div>
      </Card>

      <Card title="Recent Webhook Events">
        <Table
          columns={columns}
          dataSource={logs}
          rowKey="id"
          size="small"
          pagination={{ pageSize: 5 }}
        />
      </Card>
    </div>
  );
};