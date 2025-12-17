// @ts-nocheck

import { Avatar, Button, Descriptions, Divider, Drawer, Popover, Progress, Space, Switch, Tabs, Tag, Typography } from "antd";
import { ApiOutlined, DownloadOutlined, PlusOutlined, ThunderboltOutlined } from "@ant-design/icons";
import { API } from "../../types/api.types";

const { Text, Title } = Typography;
const { TabPane } = Tabs;

interface ApiDetailsDrawerProps {
  api: API | null;
  visible: boolean;
  loading: boolean;
  onClose: () => void;
  onSubscribe: (apiId: string, subscribe: boolean) => void;
  onToggleStatus: (apiId: string, status: "live" | "test") => void;
}

export const ApiDetailsDrawer = ({
  api,
  visible,
  loading,
  onClose,
  onSubscribe,
  onToggleStatus
}: ApiDetailsDrawerProps) => {
  if (!api) return null;

  return (
    <Drawer
      title={
        <div className="flex items-center">
          <Avatar icon={<ApiOutlined />} className="!bg-blue-100 !text-blue-600 !mr-2" />
          <span>{api.name}</span>
        </div>
      }
      width={700}
      onClose={onClose}
      open={visible}
      bodyStyle={{ paddingBottom: 80 }}
      extra={
        <Space>
          {api.subscribed && (
            <Popover content="Toggle between Live and Test modes">
              <Switch
                checkedChildren="Live"
                unCheckedChildren="Test"
                checked={api.status === 'live'}
                onChange={(checked) => onToggleStatus(api.id, checked ? 'live' : 'test')}
                loading={loading}
              />
            </Popover>
          )}
          {api.subscribed ? (
            <Button
              danger
              onClick={() => onSubscribe(api.id, false)}
              loading={loading}
            >
              Unsubscribe
            </Button>
          ) : (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => onSubscribe(api.id, true)}
              loading={loading}
            >
              Subscribe
            </Button>
          )}
          <Button onClick={onClose}>Close</Button>
        </Space>
      }
    >
      <Tabs defaultActiveKey="overview">
        <TabPane tab="Overview" key="overview">
          <Descriptions column={1} className="mt-4">
            <Descriptions.Item label="Description">
              {api.description}
            </Descriptions.Item>
            <Descriptions.Item label="Category">
              <Tag color="geekblue">{api.category}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Pricing">
              {api.pricing}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              {api.status === 'live' ? (
                <Tag icon={<ThunderboltOutlined />} color="green">Live</Tag>
              ) : (
                <Tag color="orange">Test</Tag>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Rate Limit">
              {api.rateLimit}
            </Descriptions.Item>
            <Descriptions.Item label="Usage">
              {api.subscribed ? (
                <Progress 
                  percent={(api.usage / 1000) * 100} 
                  status={api.usage >= 1000 ? 'exception' : 'active'}
                  format={() => `${api.usage}/1000 calls`}
                />
              ) : (
                <Text type="secondary">Not subscribed</Text>
              )}
            </Descriptions.Item>
          </Descriptions>
        </TabPane>

        <TabPane tab="Documentation" key="documentation">
          <div className="mt-4">
            <Title level={4} className="mb-4">Getting Started</Title>
            <Text>
              This API allows you to {api.description.toLowerCase()}. Follow these steps to integrate:
            </Text>
            
            <Divider orientation="left">SDKs</Divider>
            <div className="flex flex-wrap gap-2 mb-4">
              {api.sdkLinks.map(sdk => (
                <Button 
                  key={sdk.language} 
                  icon={<DownloadOutlined />} 
                  href={sdk.url} 
                  target="_blank"
                >
                  {sdk.language} SDK
                </Button>
              ))}
            </div>

            <Divider orientation="left">API Reference</Divider>
            <Title level={5}>Authentication</Title>
            <pre className="bg-gray-50 p-3 rounded overflow-auto">
              <code>
                {`// All API requests require an API key
Authorization: Bearer YOUR_API_KEY
Content-Type: application/json`}
              </code>
            </pre>

            <Title level={5} className="mt-4">Endpoints</Title>
            <pre className="bg-gray-50 p-3 rounded overflow-auto">
              <code>{api.sampleRequest}</code>
            </pre>

            <Title level={5} className="mt-4">Response Format</Title>
            <pre className="bg-gray-50 p-3 rounded overflow-auto">
              <code>{api.sampleResponse}</code>
            </pre>
          </div>
        </TabPane>

        <TabPane tab="Examples" key="examples">
          <div className="mt-4">
            <Title level={4} className="mb-4">Code Examples</Title>
            
            {api.sdkLinks.map(sdk => (
              <div key={sdk.language} className="mb-6">
                <Title level={5}>{sdk.language} Example</Title>
                <pre className="bg-gray-50 p-3 rounded overflow-auto">
                  <code>
                    {generateExampleCode(sdk.language, api)}
                  </code>
                </pre>
              </div>
            ))}
          </div>
        </TabPane>
      </Tabs>
    </Drawer>
  );
};

// Helper function to generate example code
const generateExampleCode = (language: string, api: API) => {
  switch(language.toLowerCase()) {
    case 'javascript':
      return `// Using ${api.name} with JavaScript
const response = await fetch('${api.sampleRequest.split('\n')[0].trim()}', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    // Your request payload here
  })
});

const data = await response.json();
console.log(data);`;
    case 'python':
      return `# Using ${api.name} with Python
import requests

response = requests.post(
  '${api.sampleRequest.split('\n')[0].trim()}',
  headers={
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  json={
    # Your request payload here
  }
)

print(response.json())`;
    default:
      return `// Example for ${language}
// Implementation would be similar to other languages
// Refer to the SDK documentation for details`;
  }
};