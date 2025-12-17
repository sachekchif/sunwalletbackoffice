<<<<<<< HEAD
// @ts-nocheck

=======
>>>>>>> bf9f82481911fc5d32118175ea3d2ff4606e27e8
import { AppLayout } from "../../components/AppLayout";
import {
  Button,
  Card,
  Drawer,
  Dropdown,
  Input,
  MenuProps,
  Space,
  Table,
  Tag,
  Modal,
  Form,
  Select,
  DatePicker,
} from "antd";
import {
  SearchOutlined,
  PlusOutlined,
  FilterOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { useState } from "react";

const { Option } = Select;

interface Merchant {
  key: string;
  name: string;
  dateAdded: string;
  plan: string;
  status: "Active" | "Pending" | "Blocked";
  email: string;
  phone: string;
  transactions: number;
}

export const ActiveMerchantsPage = () => {
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("Active");
  const [selectedMerchant, setSelectedMerchant] = useState<Merchant | null>(
    null
  );
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        console.log("Received values:", values);
        // Here you would typically call your API to create the merchant
        setIsModalVisible(false);
        form.resetFields();
      })
      .catch((info) => {
        console.log("Validate Failed:", info);
      });
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  // Mock data
  const merchantsData: Merchant[] = [
    {
      key: "1",
      name: "Acme Inc",
      dateAdded: "2023-10-15",
      plan: "Enterprise",
      status: "Active",
      email: "contact@acme.com",
      phone: "+1 555-1234",
      transactions: 1243,
    },
    {
      key: "2",
      name: "Beta Corp",
      dateAdded: "2023-11-02",
      plan: "Pro",
      status: "Active",
      email: "info@beta.com",
      phone: "+1 555-5678",
      transactions: 843,
    },
    {
      key: "3",
      name: "Gamma LLC",
      dateAdded: "2023-11-10",
      plan: "Starter",
      status: "Active",
      email: "support@gamma.com",
      phone: "+1 555-9012",
      transactions: 621,
    },
  ];

  const filteredData = merchantsData.filter(
    (merchant) =>
      merchant.name.toLowerCase().includes(searchText.toLowerCase()) &&
      (statusFilter === "All" || merchant.status === statusFilter)
  );

  const statusFilterItems: MenuProps["items"] = [
    {
      key: "All",
      label: "All Statuses",
    },
    {
      key: "Active",
      label: "Active",
    },
    {
      key: "Pending",
      label: "Pending",
    },
    {
      key: "Blocked",
      label: "Blocked",
    },
  ];

  const columns = [
    {
      title: "Merchant Name",
      dataIndex: "name",
      key: "name",
      render: (text: string) => (
        <span className="font-medium text-base">{text}</span>
      ),
    },
    {
      title: "Date Added",
      dataIndex: "dateAdded",
      key: "dateAdded",
    },
    {
      title: "Plan",
      dataIndex: "plan",
      key: "plan",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <Tag
          color={
            status === "Active"
              ? "green"
              : status === "Pending"
              ? "orange"
              : "red"
          }
        >
          {status}
        </Tag>
      ),
    },
    {
      title: "Transactions",
      dataIndex: "transactions",
      key: "transactions",
      render: (count: number) => count.toLocaleString(),
    },
    {
      title: "Action",
      key: "action",
      render: (_: any, record: Merchant) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => {
            setSelectedMerchant(record);
            setDrawerVisible(true);
          }}
        >
          View Details
        </Button>
      ),
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">MERCHANTS</h1>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={showModal}
            style={{
              backgroundColor: "#012b11",
              borderColor: "#012b11",
            }}
            className="hover:bg-green-800 hover:border-green-800"
          >
            Create Merchant
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <Input
            placeholder="Search merchants..."
            prefix={<SearchOutlined className="text-gray-500" />}
            value={searchText}
            size="large"
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full md:w-80 h-12 bg-gray-100 border-gray-300 hover:border-gray-400 focus:border-gray-400"
          />

          <Dropdown
            menu={{
              items: statusFilterItems,
              selectable: true,
              defaultSelectedKeys: ["Active"],
              onSelect: ({ key }) => setStatusFilter(key),
            }}
          >
            <Button size="large" className="h-12">
              <Space>
                <FilterOutlined className="text-gray-500" />
                {statusFilter === "All"
                  ? "Status: All"
                  : `Status: ${statusFilter}`}
              </Space>
            </Button>
          </Dropdown>
        </div>

        {/* Merchants Table */}
        <Card
          className="shadow-sm rounded-lg border border-gray-200"
          bodyStyle={{ padding: 0 }}
        >
          <Table
            columns={columns}
            dataSource={filteredData}
            rowKey="key"
            pagination={{
              pageSize: 10,
              className: "bg-transparent px-4 py-2", // Add this
            }}
            className="custom-merchant-table"
          />
        </Card>
      </div>

      {/* Merchant Details Drawer */}
      <Drawer
        title="Merchant Details"
        width={600}
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        extra={
          <Space>
            <Button
              type={
                selectedMerchant?.status === "Active" ? "default" : "primary"
              }
              danger={selectedMerchant?.status === "Active"}
            >
              {selectedMerchant?.status === "Active"
                ? "Block Merchant"
                : "Unblock Merchant"}
            </Button>
          </Space>
        }
      >
        {selectedMerchant && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Merchant Name
                </h3>
                <p className="mt-1">{selectedMerchant.name}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Status</h3>
                <p className="mt-1">
                  <Tag
                    color={
                      selectedMerchant.status === "Active"
                        ? "green"
                        : selectedMerchant.status === "Pending"
                        ? "orange"
                        : "red"
                    }
                  >
                    {selectedMerchant.status}
                  </Tag>
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Date Added
                </h3>
                <p className="mt-1">{selectedMerchant.dateAdded}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Plan</h3>
                <p className="mt-1">{selectedMerchant.plan}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Email</h3>
                <p className="mt-1">{selectedMerchant.email}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Phone</h3>
                <p className="mt-1">{selectedMerchant.phone}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">
                  Total Transactions
                </h3>
                <p className="mt-1">
                  {selectedMerchant.transactions.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-medium mb-4">Recent Activity</h3>
              {/* Activity timeline would go here */}
              <p className="text-gray-500">
                Recent transactions and activities would be displayed here
              </p>
            </div>
          </div>
        )}
      </Drawer>
      <Modal
        title={<span className="text-lg font-bold">Create New Merchant</span>}
        visible={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        width={700}
        footer={[
          <Button key="back" onClick={handleCancel}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            onClick={handleOk}
            style={{ backgroundColor: "#012b11", borderColor: "#012b11" }}
            className="hover:bg-green-800 hover:border-green-800"
          >
            Create Merchant
          </Button>,
        ]}
      >
        <Form form={form} layout="vertical" className="mt-6">
          <div className="grid grid-cols-2 gap-6">
            <Form.Item
              label="Merchant Name"
              name="name"
              rules={[
                { required: true, message: "Please input merchant name!" },
              ]}
            >
              <Input size="large" placeholder="Enter merchant name" />
            </Form.Item>

            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: "Please input email!" },
                { type: "email", message: "Please enter a valid email!" },
              ]}
            >
              <Input size="large" placeholder="Enter email address" />
            </Form.Item>

            <Form.Item
              label="Phone Number"
              name="phone"
              rules={[
                { required: true, message: "Please input phone number!" },
              ]}
            >
              <Input size="large" placeholder="Enter phone number" />
            </Form.Item>

            <Form.Item
              label="Plan"
              name="plan"
              rules={[{ required: true, message: "Please select a plan!" }]}
            >
              <Select size="large" placeholder="Select plan">
                <Option value="Starter">Starter</Option>
                <Option value="Pro">Pro</Option>
                <Option value="Enterprise">Enterprise</Option>
              </Select>
            </Form.Item>

            <Form.Item
              label="Registration Date"
              name="dateAdded"
              rules={[{ required: true, message: "Please select date!" }]}
            >
              <DatePicker size="large" style={{ width: "100%" }} />
            </Form.Item>

            <Form.Item
              label="Initial Status"
              name="status"
              initialValue="Active"
            >
              <Select size="large">
                <Option value="Active">Active</Option>
                <Option value="Pending">Pending</Option>
              </Select>
            </Form.Item>
          </div>

          <Form.Item label="Address" name="address" className="mt-2">
            <Input.TextArea rows={3} placeholder="Enter full address" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Custom Table Styles */}
      <style jsx global>{`
        .custom-merchant-table .ant-table {
          border-radius: 8px 8px 0 0;
          overflow: hidden;
        }

        .custom-merchant-table .ant-table-container {
          border: 1px solid #e5e7eb !important;
          border-bottom: none !important;
        }

        .custom-merchant-table .ant-table-thead > tr > th {
          background-color: white !important;
          color: #6b7280 !important;
          font-weight: 600 !important;
          border-bottom: 1px solid #e5e7eb !important;
        }

        .custom-merchant-table .ant-table-tbody > tr > td {
          background-color: white !important;
          border-bottom: 1px solid #e5e7eb !important;
        }

        /* Pagination section styling */
        .custom-merchant-table .ant-pagination {
          background-color: transparent !important;
          padding: 16px;
          border: 1px solid #e5e7eb;
          border-top: none !important;
          border-radius: 0 0 8px 8px;
          margin: 0 !important;
        }

        /* Table body wrapper */
        .custom-merchant-table .ant-table-body {
          background-color: white;
        }
      `}</style>
    </AppLayout>
  );
};

export default ActiveMerchantsPage;
