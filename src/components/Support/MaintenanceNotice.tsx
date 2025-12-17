import { Alert, Card, Space, Typography } from 'antd';
import { CalendarOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

interface MaintenanceNotice {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  status: 'upcoming' | 'in-progress' | 'completed';
}

interface MaintenanceNoticeProps {
  notices: MaintenanceNotice[];
}

export const MaintenanceNotice = ({ notices }: MaintenanceNoticeProps) => {
  if (notices.length === 0) return null;

  return (
    <Card className="mb-6">
      <Title level={4} className="mb-4">
        <CalendarOutlined className="mr-2" />
        Scheduled Maintenance
      </Title>
      
      {notices.map(notice => (
        <Alert
          key={notice.id}
          message={
            <Space direction="vertical" size={2}>
              <Text strong>{notice.title}</Text>
              <Text>{notice.description}</Text>
              <Text type="secondary">
                <CalendarOutlined className="mr-1" />
                {notice.startTime} - {notice.endTime}
              </Text>
            </Space>
          }
          type={notice.status === 'completed' ? 'success' : 'warning'}
          showIcon
          className="mb-3"
        />
      ))}
    </Card>
  );
};