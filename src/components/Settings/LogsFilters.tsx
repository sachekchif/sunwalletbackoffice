import { Button, DatePicker, Form, Input, Select } from 'antd';
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { RangePickerProps } from 'antd/es/date-picker';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;
const { Option } = Select;

interface LogsFiltersProps {
  onFilter: (values: any) => void;
  onReset: () => void;
  loading: boolean;
}

export const LogsFilters = ({ onFilter, onReset, loading }: LogsFiltersProps) => {
  const [form] = Form.useForm();

  const disabledDate: RangePickerProps['disabledDate'] = (current) => {
    return current && current > dayjs().endOf('day');
  };

  const handleSubmit = (values: any) => {
    onFilter({
      ...values,
      dateRange: values.dateRange?.map((d: any) => d.toISOString()),
    });
  };

  return (
    <Form form={form} onFinish={handleSubmit} layout="vertical">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Form.Item name="dateRange" label="Date Range">
          <RangePicker 
            showTime 
            disabledDate={disabledDate}
            className="w-full"
          />
        </Form.Item>

        <Form.Item name="endpoint" label="Endpoint">
          <Input placeholder="e.g. /charge" />
        </Form.Item>

        <Form.Item name="statusCode" label="Status Code">
          <Select placeholder="Select status" allowClear>
            <Option value="200">200 (Success)</Option>
            <Option value="400">400 (Bad Request)</Option>
            <Option value="401">401 (Unauthorized)</Option>
            <Option value="403">403 (Forbidden)</Option>
            <Option value="404">404 (Not Found)</Option>
            <Option value="500">500 (Server Error)</Option>
          </Select>
        </Form.Item>

        <Form.Item name="requestId" label="Request ID">
          <Input placeholder="Partial ID match" />
        </Form.Item>
      </div>

      <div className="flex justify-end gap-3 mt-4">
        <Button
          icon={<ReloadOutlined />}
          onClick={() => {
            form.resetFields();
            onReset();
          }}
          disabled={loading}
        >
          Reset
        </Button>
        <Button
          type="primary"
          icon={<SearchOutlined />}
          htmlType="submit"
          loading={loading}
        >
          Search
        </Button>
      </div>
    </Form>
  );
};