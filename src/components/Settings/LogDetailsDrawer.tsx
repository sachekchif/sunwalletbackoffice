// @ts-nocheck
import { Drawer, Descriptions, Tag, Typography, Space, Button, Tabs } from 'antd';
import { CopyOutlined } from '@ant-design/icons';
import { format } from 'date-fns';
import { ApiLog } from '../../types/api.types';

const { Text, Title } = Typography;
const { TabPane } = Tabs;

interface LogDetailsDrawerProps {
  log: ApiLog | null;
  visible: boolean;
  onClose: () => void;
}

export const LogDetailsDrawer = ({ log, visible, onClose }: LogDetailsDrawerProps) => {
  if (!log) return null;

  return (
    <Drawer
      title={`Request Details: ${log.requestId}`}
      width={700}
      onClose={onClose}
      open={visible}
      bodyStyle={{ paddingBottom: 80 }}
      extra={
        <Space>
          <Button icon={<CopyOutlined />} onClick={() => navigator.clipboard.writeText(log.requestId)}>
            Copy ID
          </Button>
          <Button onClick={onClose}>Close</Button>
        </Space>
      }
    >
      <Descriptions column={1} bordered size="small">
        <Descriptions.Item label="Endpoint">
          <Tag color="blue">{log.method}</Tag>
          <Text code>{log.endpoint}</Text>
        </Descriptions.Item>
        <Descriptions.Item label="Status">
          <Tag color={log.statusCode >= 200 && log.statusCode < 300 ? 'green' : 'red'}>
            {log.statusCode}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Timestamp">
          {format(new Date(log.timestamp), 'PPpp')}
        </Descriptions.Item>
        <Descriptions.Item label="Duration">
          {log.duration}ms
        </Descriptions.Item>
        <Descriptions.Item label="IP Address">
          {log.ipAddress}
        </Descriptions.Item>
      </Descriptions>

      <Tabs defaultActiveKey="request" className="mt-6">
        <TabPane tab="Request" key="request">
          <Title level={5} className="mt-4">Headers</Title>
          <pre className="bg-gray-50 p-3 rounded overflow-auto">
            <code>{JSON.stringify(log.requestHeaders, null, 2)}</code>
          </pre>

          <Title level={5} className="mt-4">Body</Title>
          <pre className="bg-gray-50 p-3 rounded overflow-auto">
            <code>{log.requestBody ? JSON.stringify(log.requestBody, null, 2) : 'Empty'}</code>
          </pre>
        </TabPane>

        <TabPane tab="Response" key="response">
          <Title level={5} className="mt-4">Headers</Title>
          <pre className="bg-gray-50 p-3 rounded overflow-auto">
            <code>{JSON.stringify(log.responseHeaders, null, 2)}</code>
          </pre>

          <Title level={5} className="mt-4">Body</Title>
          <pre className="bg-gray-50 p-3 rounded overflow-auto">
            <code>{JSON.stringify(log.responseBody, null, 2)}</code>
          </pre>
        </TabPane>
      </Tabs>
    </Drawer>
  );
};