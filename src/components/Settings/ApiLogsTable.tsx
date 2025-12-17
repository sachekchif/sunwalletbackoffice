// @ts-nocheck

import { Table, Tag, Tooltip, Typography } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { format } from 'date-fns';
import { ApiLog } from '../../types/api.types';

const { Text } = Typography;

interface ApiLogsTableProps {
  data: ApiLog[];
  loading: boolean;
  onRowClick: (log: ApiLog) => void;
}

export const ApiLogsTable = ({ data, loading, onRowClick }: ApiLogsTableProps) => {
  const columns = [
    {
      title: 'Endpoint',
      dataIndex: 'endpoint',
      key: 'endpoint',
      render: (text: string) => (
        <Text strong style={{ fontFamily: 'monospace' }}>{text}</Text>
      ),
      sorter: (a: ApiLog, b: ApiLog) => a.endpoint.localeCompare(b.endpoint),
    },
    {
      title: 'Status',
      dataIndex: 'statusCode',
      key: 'status',
      render: (status: number) => {
        let icon, color;
        if (status >= 200 && status < 300) {
          icon = <CheckCircleOutlined />;
          color = 'green';
        } else if (status >= 400 && status < 500) {
          icon = <CloseCircleOutlined />;
          color = 'orange';
        } else {
          icon = <ClockCircleOutlined />;
          color = 'red';
        }
        return (
          <Tag icon={icon} color={color}>
            {status}
          </Tag>
        );
      },
      sorter: (a: ApiLog, b: ApiLog) => a.statusCode - b.statusCode,
    },
    {
      title: 'Timestamp',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (date: string) => format(new Date(date), 'PPpp'),
      sorter: (a: ApiLog, b: ApiLog) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
    },
    {
      title: 'Request ID',
      dataIndex: 'requestId',
      key: 'requestId',
      render: (id: string) => (
        <Tooltip title="Click to copy">
          <Text copyable code>{id.slice(0, 8)}...</Text>
        </Tooltip>
      ),
    },
    {
      title: 'Duration',
      dataIndex: 'duration',
      key: 'duration',
      render: (ms: number) => `${ms}ms`,
      sorter: (a: ApiLog, b: ApiLog) => a.duration - b.duration,
    },
    {
      title: 'Method',
      dataIndex: 'method',
      key: 'method',
      render: (method: string) => (
        <Tag color={
          method === 'GET' ? 'blue' : 
          method === 'POST' ? 'green' :
          method === 'PUT' ? 'orange' :
          method === 'DELETE' ? 'red' : 'default'
        }>
          {method}
        </Tag>
      ),
      filters: [
        { text: 'GET', value: 'GET' },
        { text: 'POST', value: 'POST' },
        { text: 'PUT', value: 'PUT' },
        { text: 'DELETE', value: 'DELETE' },
      ],
      onFilter: (value: string, record: ApiLog) => record.method === value,
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={data}
      rowKey="requestId"
      loading={loading}
      onRow={(record) => ({
        onClick: () => onRowClick(record),
      })}
      rowClassName="cursor-pointer hover:bg-gray-50"
      pagination={{
        pageSize: 20,
        showSizeChanger: true,
        pageSizeOptions: ['10', '20', '50', '100'],
      }}
      scroll={{ x: true }}
    />
  );
};