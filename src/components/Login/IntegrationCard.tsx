import { Typography, Divider } from "antd";
import { CodeOutlined } from "@ant-design/icons";

const { Text, Title } = Typography;

const IntegrationCard = () => {
  const integrations = [
    { name: "Node.js", docs: "view docs" },
    { name: "Python", docs: "view docs" },
    { name: "PHP", docs: "view docs" },
  ];

  return (
    <div className="absolute bottom-22 right-40 z-50 p-4 rounded-xl bg-white w-[256px] shadow-md border border-gray-100">
      <div className="flex items-center gap-2 mb-2">
        <div className="rounded-full p-2 bg-purple-50">
          <CodeOutlined className="!text-purple-500 text-lg" />
        </div>
        <Title level={5} className="mb-0">
          Quick Integrations
        </Title>
      </div>
      <Divider className="!m-0"></Divider>

      <div className="space-y-3 mt-2">
        {integrations.map((integration, index) => (
          <div key={index} className="flex justify-between items-center">
            <Text strong>{integration.name}</Text>
            <a href="#" className="!text-green-700 text-sm">{integration.docs}</a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IntegrationCard