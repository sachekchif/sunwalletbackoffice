import { Typography, Divider } from "antd";
import { CloudServerOutlined } from "@ant-design/icons";

const { Text, Title } = Typography;

const ApiStatusCard = () => {
  const apiStatus = {
    uptime: "99.99%",
    latency: "128ms",
    lastUpdated: "2 minutes ago"
  };

  return (
    <div className="absolute top-28 right-22 z-50 p-4 rounded-xl bg-white w-[256px] shadow-md border border-gray-100">
      <div className="flex items-center gap-2 mb-2">
        <div className="rounded-full p-2 bg-blue-50">
          <CloudServerOutlined className="!text-blue-500 text-lg" />
        </div>
        <Title level={5} className="mb-0">
          API Status
        </Title>
      </div>
      <Divider className="!m-0"></Divider>

      <div className="space-y-3 mt-2">
        <div className="flex justify-between items-center">
          <Text strong>Uptime</Text>
          <Text className="text-green-500">{apiStatus.uptime}</Text>
        </div>
        <div className="flex justify-between items-center">
          <Text strong>Avg. Latency</Text>
          <Text>{apiStatus.latency}</Text>
        </div>
        <div className="flex justify-between items-center">
          <Text strong>Last Updated</Text>
          <Text type="secondary">{apiStatus.lastUpdated}</Text>
        </div>
      </div>
    </div>
  );
};
export default ApiStatusCard;