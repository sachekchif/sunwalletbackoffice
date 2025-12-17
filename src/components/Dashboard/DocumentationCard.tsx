import { Card, List } from "antd";
import { BookOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";

interface DocItem {
  key: string;
  title: string;
  description: string;
  link: string;
}

interface DocumentationCardProps {
  data: DocItem[];
}

export const DocumentationCard = ({ data }: DocumentationCardProps) => {
  return (
    <Card
      title={
        <div className="flex items-center">
          <BookOutlined className="text-blue-500 mr-2" />
          <span className="font-medium">API Documentation</span>
        </div>
      }
      className="shadow-sm"
    >
      <List
        itemLayout="horizontal"
        dataSource={data}
        renderItem={(item) => (
          <List.Item>
            <List.Item.Meta
              title={<Link to={item.link}>{item.title}</Link>}
              description={item.description}
            />
          </List.Item>
        )}
      />
    </Card>
  );
};