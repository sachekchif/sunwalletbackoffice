import { Button, Card, Col, Row, Space, Tag, Typography } from "antd";
import { DownloadOutlined, FileTextOutlined } from "@ant-design/icons";

const { Text, Title } = Typography;

interface Sdk {
  language: string;
  url: string;
  version: string;
}

interface Collection {
  name: string;
  url: string;
}

interface SdksSectionProps {
  sdks: Sdk[];
  postmanCollections: Collection[];
  apiReferenceUrl: string;
}

export const SdksSection = ({ 
  sdks, 
  postmanCollections, 
  apiReferenceUrl 
}: SdksSectionProps) => {
  return (
    <div className="space-y-6">
      <Card title="SDK Downloads">
        <Row gutter={[16, 16]}>
          {sdks.map((sdk) => (
            <Col xs={24} sm={12} md={8} key={sdk.language}>
              <Card hoverable>
                <Space direction="vertical">
                  <Title level={5} className="mb-0">
                    {sdk.language} SDK
                  </Title>
                  <Text type="secondary">v{sdk.version}</Text>
                  <Button
                    type="primary"
                    icon={<DownloadOutlined />}
                    href={sdk.url}
                    target="_blank"
                    block
                  >
                    Download
                  </Button>
                </Space>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>

      <Card title="Postman Collections">
        <Row gutter={[16, 16]}>
          {postmanCollections.map((collection) => (
            <Col xs={24} sm={12} key={collection.name}>
              <Card hoverable>
                <Space direction="vertical">
                  <Title level={5} className="mb-0">
                    {collection.name}
                  </Title>
                  <Button
                    icon={<DownloadOutlined />}
                    href={collection.url}
                    target="_blank"
                    block
                  >
                    Import to Postman
                  </Button>
                </Space>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>

      <Card title="API Reference">
        <Button
          icon={<FileTextOutlined />}
          href={apiReferenceUrl}
          target="_blank"
          type="primary"
          block
          size="large"
        >
          View Full API Documentation
        </Button>
      </Card>
    </div>
  );
};