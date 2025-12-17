import { Alert, Card, List, Tag, Typography, Button, Space } from 'antd';
import { WarningOutlined, NotificationOutlined, SyncOutlined } from '@ant-design/icons';

<<<<<<< HEAD
const { Text } = Typography;
=======
const { Title, Text } = Typography;
>>>>>>> bf9f82481911fc5d32118175ea3d2ff4606e27e8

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

interface SystemAlertsProps {
  alerts: SystemAlert[];
  loading: boolean;
  onRefresh: () => void;
  onDismiss: (id: string) => void;
}

export const SystemAlerts = ({ alerts, loading, onRefresh, onDismiss }: SystemAlertsProps) => {
  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'error': return <WarningOutlined />;
      case 'warning': return <WarningOutlined />;
      case 'maintenance': return <NotificationOutlined />;
      default: return <NotificationOutlined />;
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'error': return 'red';
      case 'warning': return 'orange';
      case 'maintenance': return 'blue';
      default: return 'green';
    }
  };

  return (
    <Card
      title={
        <Space>
          <NotificationOutlined />
          <span>System Alerts</span>
          <Button
            icon={<SyncOutlined />}
            onClick={onRefresh}
            loading={loading}
            size="small"
          />
        </Space>
      }
      className="mb-6"
    >
      {alerts.length === 0 ? (
        <Alert
          message="No active alerts"
          description="All systems operational"
          type="success"
          showIcon
        />
      ) : (
        <List
          itemLayout="horizontal"
          dataSource={alerts}
          renderItem={(alert) => (
            <List.Item
              actions={[
                alert.action && (
                  <Button
                    key="action"
                    type="link"
                    size="small"
                    onClick={alert.action.onClick}
                  >
                    {alert.action.label}
                  </Button>
                ),
                !alert.resolved && (
                  <Button
                    key="dismiss"
                    type="text"
                    size="small"
                    onClick={() => onDismiss(alert.id)}
                  >
                    Dismiss
                  </Button>
                ),
              ]}
            >
              <List.Item.Meta
                avatar={
                  <Tag color={getAlertColor(alert.type)}>
                    {getAlertIcon(alert.type)}
                  </Tag>
                }
                title={
                  <Space>
                    <Text strong>{alert.title}</Text>
                    {alert.resolved && <Tag color="green">Resolved</Tag>}
                  </Space>
                }
                description={
                  <>
                    <Text>{alert.message}</Text>
                    <div>
                      <Text type="secondary">{alert.timestamp}</Text>
                    </div>
                  </>
                }
              />
            </List.Item>
          )}
        />
      )}
    </Card>
  );
};