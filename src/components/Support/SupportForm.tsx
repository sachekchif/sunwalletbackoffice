import { Button, Card, Form, Input, Select, Typography, message } from 'antd';
import { MailOutlined, QuestionCircleOutlined } from '@ant-design/icons';

const { TextArea } = Input;
const { Option } = Select;
const { Title } = Typography;

interface SupportFormValues {
  subject: string;
  category: string;
  message: string;
  contactEmail: string;
}

interface SupportFormProps {
  onSubmit: (values: SupportFormValues) => Promise<void>;
  loading: boolean;
}

export const SupportForm = ({ onSubmit, loading }: SupportFormProps) => {
  const [form] = Form.useForm();

  const handleSubmit = async (values: SupportFormValues) => {
    try {
      await onSubmit(values);
      form.resetFields();
      message.success('Support request submitted successfully!');
    } catch (error) {
      message.error('Failed to submit support request');
    }
  };

  return (
    <Card>
      <Title level={4} className="mb-6">
        <QuestionCircleOutlined className="mr-2" />
        Contact Support
      </Title>
      
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
        <Form.Item
          name="category"
          label="Issue Type"
          rules={[{ required: true, message: 'Please select an issue type' }]}
        >
          <Select placeholder="Select an issue type">
            <Option value="integration">Integration Help</Option>
            <Option value="bug">Bug Report</Option>
            <Option value="billing">Billing Question</Option>
            <Option value="feature">Feature Request</Option>
            <Option value="other">Other</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="subject"
          label="Subject"
          rules={[{ required: true, message: 'Please enter a subject' }]}
        >
          <Input placeholder="Brief description of your issue" />
        </Form.Item>

        <Form.Item
          name="message"
          label="Details"
          rules={[{ required: true, message: 'Please enter details about your issue' }]}
        >
          <TextArea
            rows={6}
            placeholder="Please include as much detail as possible, including:
- Steps to reproduce the issue
- Error messages you're seeing
- Screenshots if applicable"
          />
        </Form.Item>

        <Form.Item
          name="contactEmail"
          label="Contact Email"
          rules={[
            { required: true, message: 'Please enter your email' },
            { type: 'email', message: 'Please enter a valid email' },
          ]}
        >
          <Input prefix={<MailOutlined />} placeholder="your@email.com" />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            Submit Request
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};