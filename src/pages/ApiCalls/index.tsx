// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import { AppLayout } from "../../components/AppLayout";
import {
  Button,
  Card,
  Input,
  Table,
  Tag,
  Drawer,
  Descriptions,
  Space,
  Modal,
  message,
  Badge,
  Divider,
  Tabs,
  Typography,
} from "antd";
import {
  SearchOutlined,
  EyeOutlined,
  StopOutlined,
  CheckOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import { useState } from "react";

const { TabPane } = Tabs;
const { Text } = Typography;

interface APICall {
  id: string;
  merchantId: string;
  merchantName: string;
  apiName: string;
  endpoint: string;
  method: string;
  timestamp: string;
  status: "success" | "failed" | "blocked";
  responseTime: number;
  ipAddress: string;
  requestBody?: string;
  responseBody?: string;
}

interface MerchantAPIAccess {
  merchantId: string;
  merchantName: string;
  apiName: string;
  endpoint: string;
  blocked: boolean;
  lastCalled: string;
  callCount: number;
  recentCalls: APICall[];
}

export const APICallsPage = () => {
  const [searchText, setSearchText] = useState("");
  const [activeTab, setActiveTab] = useState("recent");
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [isBlockModalVisible, setIsBlockModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] =
    useState<MerchantAPIAccess | null>(null);
  const [selectedCall, setSelectedCall] = useState<APICall | null>(null);
  const [loading, setLoading] = useState(false);

  // Enhanced mock data with recent calls included in merchant access
  const merchantAPIAccess: MerchantAPIAccess[] = [
    {
      merchantId: "M1001",
      merchantName: "Delta Corp",
      apiName: "Transaction List",
      endpoint: "/api/v1/transactions",
      blocked: false,
      lastCalled: "2023-06-15T14:32:45Z",
      callCount: 42,
      recentCalls: [
        {
          id: "1",
          merchantId: "M1001",
          merchantName: "Delta Corp",
          apiName: "Transaction List",
          endpoint: "/api/v1/transactions",
          method: "GET",
          timestamp: "2023-06-15T14:32:45Z",
          status: "success",
          responseTime: 120,
          ipAddress: "192.168.1.45",
          requestBody: "merchantId=M1001&startDate=2023-06-01",
          responseBody: JSON.stringify(
            {
              transactions: [
                {
                  id: "TXN001",
                  amount: 100.5,
                  currency: "USD",
                  status: "completed",
                },
                {
                  id: "TXN002",
                  amount: 75.25,
                  currency: "USD",
                  status: "completed",
                },
              ],
            },
            null,
            2,
          ),
        },
        {
          id: "2",
          merchantId: "M1001",
          merchantName: "Delta Corp",
          apiName: "Transaction List",
          endpoint: "/api/v1/transactions",
          method: "GET",
          timestamp: "2023-06-15T13:15:22Z",
          status: "success",
          responseTime: 95,
          ipAddress: "192.168.1.45",
          requestBody: "merchantId=M1001&endDate=2023-06-15",
        },
      ],
    },
    {
      merchantId: "M1001",
      merchantName: "Delta Corp",
      apiName: "Refund Payment",
      endpoint: "/api/v1/refunds",
      blocked: false,
      lastCalled: "2023-06-15T13:45:21Z",
      callCount: 15,
      recentCalls: [
        {
          id: "3",
          merchantId: "M1001",
          merchantName: "Delta Corp",
          apiName: "Refund Payment",
          endpoint: "/api/v1/refunds",
          method: "POST",
          timestamp: "2023-06-15T13:45:21Z",
          status: "success",
          responseTime: 210,
          ipAddress: "192.168.1.45",
          requestBody: JSON.stringify(
            {
              transactionId: "TXN001",
              amount: 50.25,
              reason: "Customer request",
            },
            null,
            2,
          ),
          responseBody: JSON.stringify(
            {
              refundId: "REF001",
              status: "pending",
              amount: 50.25,
            },
            null,
            2,
          ),
        },
      ],
    },
    {
      merchantId: "M1002",
      merchantName: "Epsilon LLC",
      apiName: "Transaction List",
      endpoint: "/api/v1/transactions",
      blocked: true,
      lastCalled: "2023-06-14T09:12:33Z",
      callCount: 8,
      recentCalls: [
        {
          id: "4",
          merchantId: "M1002",
          merchantName: "Epsilon LLC",
          apiName: "Transaction List",
          endpoint: "/api/v1/transactions",
          method: "GET",
          timestamp: "2023-06-14T09:12:33Z",
          status: "blocked",
          responseTime: 0,
          ipAddress: "203.0.113.78",
        },
      ],
    },
    {
      merchantId: "M1003",
      merchantName: "Gamma Inc",
      apiName: "Merchant Balance",
      endpoint: "/api/v1/merchants/balance",
      blocked: true,
      lastCalled: "2023-06-15T14:28:33Z",
      callCount: 0,
      recentCalls: [],
    },
  ];

  // Flattened recent calls for the Recent Calls tab
  const recentAPICalls = merchantAPIAccess
    .flatMap((access) => access.recentCalls)
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );

  const filteredAccessData = merchantAPIAccess.filter(
    (access) =>
      access.merchantName.toLowerCase().includes(searchText.toLowerCase()) ||
      access.apiName.toLowerCase().includes(searchText.toLowerCase()),
  );

  const filteredRecentCalls = recentAPICalls.filter(
    (call) =>
      call.merchantName.toLowerCase().includes(searchText.toLowerCase()) ||
      call.apiName.toLowerCase().includes(searchText.toLowerCase()),
  );

  const showDrawer = (record: MerchantAPIAccess) => {
    setSelectedRecord(record);
    setIsDrawerVisible(true);
  };

  const showCallDetails = (call: APICall) => {
    setSelectedCall(call);
  };

  const closeDrawer = () => {
    setIsDrawerVisible(false);
    setSelectedCall(null);
  };

  const showBlockModal = (record: MerchantAPIAccess) => {
    setSelectedRecord(record);
    setIsBlockModalVisible(true);
  };

  const handleBlock = async () => {
    if (!selectedRecord) return;

    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));

      // In a real app, you would update your state or refetch data here
      message.success(
        `${selectedRecord.merchantName} has been ${selectedRecord.blocked ? "unblocked" : "blocked"} from accessing ${selectedRecord.apiName}`,
      );

      // Update the blocked status in our mock data
      // const updatedRecord = {
      //   ...selectedRecord,
      //   blocked: !selectedRecord.blocked,
      //   // If blocking, add a blocked call record
      //   recentCalls: selectedRecord.blocked ? selectedRecord.recentCalls : [
      //     ...selectedRecord.recentCalls,
      //     {
      //       id: `block-${Date.now()}`,
      //       merchantId: selectedRecord.merchantId,
      //       merchantName: selectedRecord.merchantName,
      //       apiName: selectedRecord.apiName,
      //       endpoint: selectedRecord.endpoint,
      //       method: "ANY",
      //       timestamp: new Date().toISOString(),
      //       status: "blocked",
      //       responseTime: 0,
      //       ipAddress: "N/A"
      //     }
      //   ]
      // };

      setIsBlockModalVisible(false);
    } catch {
      message.error("Failed to update access status");
    } finally {
      setLoading(false);
    }
  };

  const getStatusTag = (status: string) => {
    switch (status) {
      case "success":
        return (
          <Tag icon={<CheckOutlined />} color="green">
            Success
          </Tag>
        );
      case "failed":
        return (
          <Tag icon={<WarningOutlined />} color="orange">
            Failed
          </Tag>
        );
      case "blocked":
        return (
          <Tag icon={<StopOutlined />} color="red">
            Blocked
          </Tag>
        );
      default:
        return <Tag color="gray">Unknown</Tag>;
    }
  };

  const getMethodTag = (method: string) => {
    const color =
      method === "GET"
        ? "blue"
        : method === "POST"
          ? "green"
          : method === "PUT"
            ? "orange"
            : method === "DELETE"
              ? "red"
              : "purple";
    return <Tag color={color}>{method}</Tag>;
  };

  const columns = [
    {
      title: "Merchant",
      dataIndex: "merchantName",
      key: "merchantName",
      render: (text: string, record: MerchantAPIAccess) => (
        <div className="font-medium">
          {text} <span className="text-gray-500">({record.merchantId})</span>
        </div>
      ),
    },
    {
      title: "API",
      dataIndex: "apiName",
      key: "apiName",
      render: (text: string, record: MerchantAPIAccess) => (
        <div>
          <div>{text}</div>
          <div className="text-gray-500 text-sm">{record.endpoint}</div>
        </div>
      ),
    },
    {
      title: "Status",
      dataIndex: "blocked",
      key: "status",
      render: (blocked: boolean, record: MerchantAPIAccess) => (
        <div className="flex items-center">
          <Badge
            status={blocked ? "error" : "success"}
            text={blocked ? "Blocked" : "Allowed"}
          />
          {record.recentCalls.length > 0 && (
            <span className="ml-2 text-gray-500 text-sm">
              {record.recentCalls[0].status === "blocked" &&
                blocked &&
                "(Active block)"}
            </span>
          )}
        </div>
      ),
    },
    {
      title: "Recent Activity",
      key: "activity",
      render: (_: unknown, record: MerchantAPIAccess) => (
        <div>
          {record.recentCalls.length > 0 ? (
            <div className="flex items-center">
              {getMethodTag(record.recentCalls[0].method)}
              <span className="ml-2 text-gray-500 text-sm">
                {new Date(record.lastCalled).toLocaleString()}
              </span>
            </div>
          ) : (
            <Text type="secondary">No recent calls</Text>
          )}
        </div>
      ),
    },
    {
      title: "Calls",
      dataIndex: "callCount",
      key: "callCount",
      align: "right" as const,
    },
    {
      title: "Action",
      key: "action",
      render: (_: unknown, record: MerchantAPIAccess) => (
        <Space size="middle">
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => showDrawer(record)}
          >
            Details
          </Button>
          <Button
            type="link"
            danger={!record.blocked}
            icon={<StopOutlined />}
            onClick={() => showBlockModal(record)}
          >
            {record.blocked ? "Unblock" : "Block"}
          </Button>
        </Space>
      ),
    },
  ];

  const recentCallColumns = [
    {
      title: "Merchant",
      dataIndex: "merchantName",
      key: "merchantName",
      render: (text: string, record: APICall) => (
        <div className="font-medium">
          {text} <span className="text-gray-500">({record.merchantId})</span>
        </div>
      ),
    },
    {
      title: "API",
      dataIndex: "apiName",
      key: "apiName",
      render: (text: string, record: APICall) => (
        <div>
          <div>{text}</div>
          <div className="text-gray-500 text-sm">{record.endpoint}</div>
        </div>
      ),
    },
    {
      title: "Method",
      dataIndex: "method",
      key: "method",
      render: (method: string) => getMethodTag(method),
    },
    {
      title: "Time",
      dataIndex: "timestamp",
      key: "timestamp",
      render: (text: string) => new Date(text).toLocaleString(),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => getStatusTag(status),
    },
    {
      title: "Action",
      key: "action",
      render: (_: unknown, record: APICall) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => showCallDetails(record)}
        >
          Details
        </Button>
      ),
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">API CALLS MONITORING</h1>
        </div>

        {/* Search Filter */}
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <Input
            placeholder="Search by merchant or API..."
            prefix={<SearchOutlined className="text-gray-500" />}
            value={searchText}
            size="large"
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full md:w-80 h-12 bg-gray-100 border-gray-300 hover:border-gray-400 focus:border-gray-400"
          />
        </div>

        {/* Tabs for different views */}
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          className="api-monitoring-tabs"
        >
          <TabPane tab="Recent Calls" key="recent">
            <Card
              className="shadow-sm rounded-lg border border-gray-200 !mt-4"
              bodyStyle={{ padding: 0 }}
            >
              <Table
                columns={recentCallColumns}
                dataSource={filteredRecentCalls}
                rowKey="id"
                pagination={{
                  pageSize: 10,
                  className: "bg-transparent px-4 py-2 ",
                }}
                className="custom-table "
              />
            </Card>
          </TabPane>
          <TabPane tab="Access Control" key="access">
            <Card
              className="shadow-sm rounded-lg border border-gray-200 !mt-4"
              bodyStyle={{ padding: 0 }}
            >
              <Table
                columns={columns}
                dataSource={filteredAccessData}
                rowKey={(record) => `${record.merchantId}-${record.apiName}`}
                pagination={{
                  pageSize: 10,
                  className: "bg-transparent px-4 py-2",
                }}
                className="custom-table"
              />
            </Card>
          </TabPane>
        </Tabs>
      </div>

      {/* Merchant API Access Details Drawer */}
      <Drawer
        title={`API Access Details`}
        width={700}
        onClose={closeDrawer}
        open={isDrawerVisible}
        bodyStyle={{ paddingBottom: 80 }}
        extra={
          <Space>
            <Button onClick={closeDrawer}>Close</Button>
          </Space>
        }
      >
        {selectedRecord && (
          <div className="space-y-6">
            <Descriptions column={1} bordered>
              <Descriptions.Item label="Merchant">
                {selectedRecord.merchantName} ({selectedRecord.merchantId})
              </Descriptions.Item>
              <Descriptions.Item label="API">
                {selectedRecord.apiName}
              </Descriptions.Item>
              <Descriptions.Item label="Endpoint">
                <Text code>{selectedRecord.endpoint}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <Badge
                  status={selectedRecord.blocked ? "error" : "success"}
                  text={selectedRecord.blocked ? "Blocked" : "Allowed"}
                />
              </Descriptions.Item>
              <Descriptions.Item label="Last Called">
                {new Date(selectedRecord.lastCalled).toLocaleString()}
              </Descriptions.Item>
              <Descriptions.Item label="Total Calls">
                {selectedRecord.callCount}
              </Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">Recent Calls</Divider>
            <div className="space-y-2">
              {selectedRecord.recentCalls.length > 0 ? (
                selectedRecord.recentCalls.map((call) => (
                  <Card
                    key={call.id}
                    size="small"
                    className={`cursor-pointer hover:bg-gray-50 ${
                      selectedCall?.id === call.id ? "bg-blue-50" : ""
                    }`}
                    onClick={() => showCallDetails(call)}
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        {getMethodTag(call.method)}
                        <div>
                          <div>{new Date(call.timestamp).toLocaleString()}</div>
                          <div className="text-gray-500 text-sm">
                            IP: {call.ipAddress}
                          </div>
                        </div>
                      </div>
                      {getStatusTag(call.status)}
                    </div>
                  </Card>
                ))
              ) : (
                <Text type="secondary">No recent calls</Text>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* API Call Details Drawer */}
      {selectedCall && (
        <Drawer
          title={`API Call Details`}
          width={700}
          onClose={() => setSelectedCall(null)}
          open={!!selectedCall}
          bodyStyle={{ paddingBottom: 80 }}
          extra={
            <Space>
              <Button onClick={() => setSelectedCall(null)}>Close</Button>
            </Space>
          }
        >
          <Descriptions column={1} bordered>
            <Descriptions.Item label="Merchant">
              {selectedCall.merchantName} ({selectedCall.merchantId})
            </Descriptions.Item>
            <Descriptions.Item label="API">
              {selectedCall.apiName}
            </Descriptions.Item>
            <Descriptions.Item label="Endpoint">
              <Text code>{selectedCall.endpoint}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="Method">
              {getMethodTag(selectedCall.method)}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              {getStatusTag(selectedCall.status)}
            </Descriptions.Item>
            <Descriptions.Item label="Timestamp">
              {new Date(selectedCall.timestamp).toLocaleString()}
            </Descriptions.Item>
            <Descriptions.Item label="IP Address">
              {selectedCall.ipAddress}
            </Descriptions.Item>
            <Descriptions.Item label="Response Time">
              {selectedCall.responseTime}ms
            </Descriptions.Item>
          </Descriptions>

          {selectedCall.requestBody && (
            <>
              <Divider orientation="left">Request</Divider>
              <pre className="bg-gray-50 p-3 rounded overflow-auto">
                <code>{selectedCall.requestBody}</code>
              </pre>
            </>
          )}

          {selectedCall.responseBody && (
            <>
              <Divider orientation="left">Response</Divider>
              <pre className="bg-gray-50 p-3 rounded overflow-auto">
                <code>{selectedCall.responseBody}</code>
              </pre>
            </>
          )}
        </Drawer>
      )}

      {/* Block/Unblock Confirmation Modal */}
      <Modal
        title={`${selectedRecord?.blocked ? "Unblock" : "Block"} API Access`}
        open={isBlockModalVisible}
        onOk={handleBlock}
        onCancel={() => setIsBlockModalVisible(false)}
        confirmLoading={loading}
      >
        {selectedRecord && (
          <div className="space-y-4">
            <p>
              Are you sure you want to{" "}
              {selectedRecord.blocked ? "unblock" : "block"}{" "}
              <strong>{selectedRecord.merchantName}</strong> from accessing{" "}
              <strong>{selectedRecord.apiName}</strong>?
            </p>
            <div className="bg-gray-50 p-3 rounded">
              <div className="grid grid-cols-2 gap-2">
                <div className="text-gray-500">Merchant ID:</div>
                <div>{selectedRecord.merchantId}</div>
                <div className="text-gray-500">Endpoint:</div>
                <div>{selectedRecord.endpoint}</div>
                <div className="text-gray-500">Last Called:</div>
                <div>
                  {new Date(selectedRecord.lastCalled).toLocaleString()}
                </div>
                <div className="text-gray-500">Recent Status:</div>
                <div>
                  {selectedRecord.recentCalls.length > 0 ? (
                    getStatusTag(selectedRecord.recentCalls[0].status)
                  ) : (
                    <Text type="secondary">No recent calls</Text>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Custom Styles */}
      <style jsx global>{`
        .custom-table .ant-table {
          border-radius: 8px 8px 0 0;
          overflow: hidden;
        }

        .custom-table .ant-table-container {
          border: 1px solid #e5e7eb !important;
          border-bottom: none !important;
        }

        .custom-table .ant-table-thead > tr > th {
          background-color: white !important;
          color: #6b7280 !important;
          font-weight: 600 !important;
          border-bottom: 1px solid #e5e7eb !important;
        }

        .custom-table .ant-table-tbody > tr > td {
          background-color: white !important;
          border-bottom: 1px solid #e5e7eb !important;
        }

        .custom-table .ant-pagination {
          background-color: transparent !important;
          padding: 16px;
          border: 1px solid #e5e7eb;
          border-top: none !important;
          border-radius: 0 0 8px 8px;
          margin: 0 !important;
        }

        .api-monitoring-tabs .ant-tabs-nav {
          margin-bottom: 0;
        }

        .api-monitoring-tabs .ant-tabs-nav::before {
          border-bottom: none;
        }

        .api-monitoring-tabs .ant-tabs-tab {
          padding: 12px 16px;
        }

        pre {
          white-space: pre-wrap;
          word-wrap: break-word;
          max-height: 300px;
          overflow-y: auto;
        }
      `}</style>
    </AppLayout>
  );
};

export default APICallsPage;
