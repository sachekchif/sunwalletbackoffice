import {
  Button,
  Card,
  Descriptions,
  Divider,
  Space,
  Tag,
  Typography,
} from "antd";
import { CreditCardOutlined, DollarOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

interface BillingInfo {
  plan: "free" | "pro";
  status: "active" | "past_due" | "canceled";
  nextBillingDate?: string;
  paymentMethod: string;
}

interface BillingSectionProps {
  billingInfo: BillingInfo;
  onUpgrade: () => void;
  onUpdatePayment: () => void;
  onViewInvoices: () => void;
}

export const BillingSection = ({
  billingInfo,
  onUpgrade,
  onUpdatePayment,
  onViewInvoices,
}: BillingSectionProps) => {
  const getPlanTag = () => {
    switch (billingInfo.plan) {
      case "free":
        return <Tag color="blue">Free</Tag>;
      case "pro":
        return <Tag color="green">Pro</Tag>;
      default:
        return <Tag>Unknown</Tag>;
    }
  };

  const getStatusTag = () => {
    switch (billingInfo.status) {
      case "active":
        return <Tag color="green">Active</Tag>;
      case "past_due":
        return <Tag color="orange">Past Due</Tag>;
      case "canceled":
        return <Tag color="red">Canceled</Tag>;
      default:
        return <Tag>Unknown</Tag>;
    }
  };

  return (
    <Card className="mt-6">
      <Title level={4} className="mb-6">
        Billing & Subscription
      </Title>

      <Descriptions column={1}>
        <Descriptions.Item label="Current Plan">
          <Space>
            {getPlanTag()}
            {billingInfo.plan === "free" && (
              <Button type="primary" size="small" onClick={onUpgrade}>
                Upgrade to Pro
              </Button>
            )}
          </Space>
        </Descriptions.Item>
        <Descriptions.Item label="Subscription Status">
          {getStatusTag()}
        </Descriptions.Item>
        {billingInfo.nextBillingDate && (
          <Descriptions.Item label="Next Billing Date">
            {billingInfo.nextBillingDate}
          </Descriptions.Item>
        )}
        <Descriptions.Item label="Payment Method">
          <Space>
            <CreditCardOutlined />
            <Text>{billingInfo.paymentMethod}</Text>
            <Button type="link" size="small" onClick={onUpdatePayment}>
              Update
            </Button>
          </Space>
        </Descriptions.Item>
      </Descriptions>

      <Divider />

      <Space>
        <Button icon={<DollarOutlined />} onClick={onViewInvoices}>
          View Invoices
        </Button>
        {billingInfo.plan === "pro" && (
          <Button danger>Cancel Subscription</Button>
        )}
      </Space>
    </Card>
  );
};
