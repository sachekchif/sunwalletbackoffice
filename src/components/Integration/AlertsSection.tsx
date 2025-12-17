import { Alert, Card, List, Tag, Typography } from "antd";
import { WarningOutlined, NotificationOutlined } from "@ant-design/icons";

const { Text } = Typography;

interface AlertItem {
  id: string;
  type: 'error' | 'warning' | 'info';
  message: string;
  timestamp: string;
  resolved: boolean;
}

interface SystemUpdate {
  version: string;
  date: string;
  changes: string[];
}

interface AlertsSectionProps {
  alerts: AlertItem[];
  updates: SystemUpdate[];
}

export const AlertsSection = ({ alerts, updates }: AlertsSectionProps) => {
  return (
    <div className="space-y-6">
      {alerts.length > 0 && (
        <Card title="Active Alerts">
          <List
            itemLayout="horizontal"
            dataSource={alerts}
            renderItem={(item) => (
              <List.Item>
                <List.Item.Meta
                  avatar={
                    <Tag color={
                      item.type === 'error' ? 'red' : 
                      item.type === 'warning' ? 'orange' : 'blue'
                    }>
                      {item.type.toUpperCase()}
                    </Tag>
                  }
                  title={item.message}
                  description={
                    <Text type="secondary">
                      Detected on {item.timestamp} •{' '}
                      {item.resolved ? (
                        <Tag color="green">Resolved</Tag>
                      ) : (
                        <Tag color="red">Active</Tag>
                      )}
                    </Text>
                  }
                />
              </List.Item>
            )}
          />
        </Card>
      )}

      <Card title="System Updates">
        <List
          itemLayout="horizontal"
          dataSource={updates}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta
                avatar={<Tag color="blue">v{item.version}</Tag>}
                title={`Released on ${item.date}`}
                description={
                  <ul className="pl-5">
                    {item.changes.map((change, i) => (
                      <li key={i}>{change}</li>
                    ))}
                  </ul>
                }
              />
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};