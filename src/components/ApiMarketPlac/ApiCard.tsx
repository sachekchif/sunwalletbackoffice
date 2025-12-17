import { Avatar, Button, Card, Tag } from "antd";
import { ApiOutlined, EyeOutlined, PlusOutlined } from "@ant-design/icons";
import { API } from "../../types/api.types";

interface ApiCardProps {
  api: API;
  onViewDetails: (api: API) => void;
  onSubscribe: (apiId: string) => void;
}

export const ApiCard = ({ api, onViewDetails, onSubscribe }: ApiCardProps) => (
  <Card 
    key={api.id} 
    className="hover:shadow-md transition-shadow"
    actions={[
      <Button 
        type="link" 
        onClick={() => onViewDetails(api)}
        icon={<EyeOutlined />}
      >
        Details
      </Button>,
      <Button 
        type="primary" 
        onClick={() => onSubscribe(api.id)}
        icon={<PlusOutlined />}
      >
        Subscribe
      </Button>
    ]}
  >
    <Card.Meta
      avatar={<Avatar icon={<ApiOutlined />} className="!bg-blue-100 !text-blue-600" />}
      title={api.name}
      description={
        <div>
          <div className="mb-2">{api.description}</div>
          <Tag color="geekblue">{api.category}</Tag>
          <Tag color={api.status === 'live' ? 'green' : 'orange'}>
            {api.status === 'live' ? 'Live' : 'Test'}
          </Tag>
        </div>
      }
    />
  </Card>
);