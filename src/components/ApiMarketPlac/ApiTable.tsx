import { Avatar, Button, Space, Table, Tag } from "antd";
import { ApiOutlined, CheckOutlined, EyeOutlined, PlusOutlined, ThunderboltOutlined } from "@ant-design/icons";
import { API } from "../../types/api.types";

interface ApiTableProps {
  data: API[];
  onViewDetails: (api: API) => void;
  onSubscribe: (apiId: string, subscribe: boolean) => void;
}

export const ApiTable = ({ data, onViewDetails, onSubscribe }: ApiTableProps) => {
  const columns = [
    {
      title: "API",
      dataIndex: "name",
      key: "name",
      render: (text: string, record: API) => (
        <div className="flex items-start">
          <Avatar 
            icon={<ApiOutlined />} 
            className="!bg-blue-100 !text-blue-600 mt-1 !mr-3"
          />
          <div>
            <div className="font-medium">{text}</div>
            <div className="text-gray-500 text-sm">{record.description}</div>
            <div className="mt-1">
              <Tag color="geekblue">{record.category}</Tag>
              {record.status === 'live' ? (
                <Tag icon={<ThunderboltOutlined />} color="green">Live</Tag>
              ) : (
                <Tag color="orange">Test</Tag>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Pricing",
      dataIndex: "pricing",
      key: "pricing",
      render: (text: string) => <div className="font-medium">{text}</div>,
    },
    {
      title: "Status",
      dataIndex: "subscribed",
      key: "status",
      render: (subscribed: boolean) => (
        subscribed ? (
          <Tag icon={<CheckOutlined />} color="green">Subscribed</Tag>
        ) : (
          <Tag color="default">Not Subscribed</Tag>
        )
      ),
    },
    {
      title: "Action",
      key: "action",
      render: (_: any, record: API) => (
        <Space size="middle">
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => onViewDetails(record)}
          >
            Details
          </Button>
          {record.subscribed ? (
            <Button
              type="primary"
              danger
              onClick={() => onSubscribe(record.id, false)}
            >
              Unsubscribe
            </Button>
          ) : (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => onSubscribe(record.id, true)}
            >
              Subscribe
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={data}
      rowKey="id"
      pagination={{
        pageSize: 10,
        className: "bg-transparent px-4 py-2",
      }}
      className="custom-table"
    />
  );
};