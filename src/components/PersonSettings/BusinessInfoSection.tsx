import { Button, Card, Form, Input, Typography, message } from "antd";
import {
  BankOutlined,
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
} from "@ant-design/icons";

const { Title } = Typography;

interface BusinessInfo {
  businessName: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  taxId?: string;
}

interface BusinessInfoSectionProps {
  initialValues: BusinessInfo;
  onSave: (values: BusinessInfo) => Promise<void>;
  loading: boolean;
}

export const BusinessInfoSection = ({
  initialValues,
  onSave,
  loading,
}: BusinessInfoSectionProps) => {
  const [form] = Form.useForm();

  const handleSubmit = async (values: BusinessInfo) => {
    try {
      await onSave(values);
      message.success("Business information updated successfully");
    } catch {
      message.error("Failed to update business information");
    }
  };

  return (
    <Card>
      <Title level={4} className="mb-6">
        Business Information
      </Title>

      <Form
        form={form}
        layout="vertical"
        initialValues={initialValues}
        onFinish={handleSubmit}
      >
        <Form.Item
          name="businessName"
          label="Business Name"
          rules={[
            { required: true, message: "Please enter your business name" },
          ]}
        >
          <Input prefix={<BankOutlined />} placeholder="Your Company Inc." />
        </Form.Item>

        <Form.Item
          name="contactName"
          label="Contact Person"
          rules={[{ required: true, message: "Please enter a contact name" }]}
        >
          <Input prefix={<UserOutlined />} placeholder="John Doe" />
        </Form.Item>

        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: "Please enter your email" },
            { type: "email", message: "Please enter a valid email" },
          ]}
        >
          <Input
            prefix={<MailOutlined />}
            placeholder="contact@yourcompany.com"
          />
        </Form.Item>

        <Form.Item
          name="phone"
          label="Phone"
          rules={[
            { required: true, message: "Please enter your phone number" },
          ]}
        >
          <Input prefix={<PhoneOutlined />} placeholder="+1 (555) 123-4567" />
        </Form.Item>

        <Form.Item
          name="address"
          label="Business Address"
          rules={[
            { required: true, message: "Please enter your business address" },
          ]}
        >
          <Input.TextArea
            rows={3}
            placeholder="123 Business St, City, Country"
          />
        </Form.Item>

        <Form.Item name="taxId" label="Tax ID (Optional)">
          <Input placeholder="Tax Identification Number" />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            Save Changes
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};
