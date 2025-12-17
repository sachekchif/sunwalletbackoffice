// pages/AllTransactions.tsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Tag,
  Button,
  Space,
  Input,
  Select,
  Tooltip,
  message,
  Spin,
  Empty,
  Divider,
  DatePicker,
  Drawer,
  Descriptions
} from "antd";
import {
  DollarOutlined,
  TransactionOutlined,
  FilterOutlined,
  ReloadOutlined,
  EyeOutlined,
  CopyOutlined,
  SearchOutlined,
  BankOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  UserOutlined,
  CalendarOutlined,
  FileTextOutlined
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import dayjs from 'dayjs';
import { useGetAllTransactionsQuery, useGetCustomersQuery } from "../../store/authApi";

const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

interface FilterState {
  customer_id: string | undefined;
  status: string | undefined;
  transaction_type: "Credit" | "Debit" | undefined;
  originator_account_number: string;
  beneficiary_account_number: string;
}

const AllTransactions = () => {
  const navigate = useNavigate();
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  
  // Filters
  const [selectedCustomer, setSelectedCustomer] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [transactionType, setTransactionType] = useState<string>('all');
  const [senderAccount, setSenderAccount] = useState("");
  const [receiverAccount, setReceiverAccount] = useState("");
  
  // States
  const [appliedFilters, setAppliedFilters] = useState<FilterState>({
    customer_id: undefined,
    status: undefined,
    transaction_type: undefined,
    originator_account_number: '',
    beneficiary_account_number: '',
  });

  // Transaction Drawer States
  const [transactionDrawerVisible, setTransactionDrawerVisible] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  
  // Get today's date range
  const todayStart = dayjs().startOf('day').format('YYYY-MM-DD');
  const todayEnd = dayjs().endOf('day').format('YYYY-MM-DD');
  
  // API Calls
  const { 
    data: transactionsResponse, 
    isLoading: isTransactionsLoading,
    isFetching: isTransactionsFetching,
    refetch: refetchTransactions 
  } = useGetAllTransactionsQuery({
    page: currentPage,
    pageSize: pageSize,
    sortOrder: 'desc',
    start_date: todayStart,
    end_date: todayEnd,
    ...(appliedFilters.customer_id && appliedFilters.customer_id !== 'all' && { customer_id: appliedFilters.customer_id }),
    ...(appliedFilters.status && appliedFilters.status !== 'all' && { status: appliedFilters.status }),
    ...(appliedFilters.transaction_type && appliedFilters.transaction_type !== 'all' && { transaction_type: appliedFilters.transaction_type }),
    ...(appliedFilters.originator_account_number && { originator_account_number: appliedFilters.originator_account_number }),
    ...(appliedFilters.beneficiary_account_number && { beneficiary_account_number: appliedFilters.beneficiary_account_number }),
  });

  // Get customers for filter dropdown
  const { data: customersResponse } = useGetCustomersQuery({
    page: 1,
    pageSize: 100,
  });

  // Extract data
  const transactions = transactionsResponse?.data.data || [];
  const totalTransactions = transactionsResponse?.data.total || 0;
  const customers = customersResponse?.data.data || [];

  // Calculate stats
  const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);
  const creditTransactions = transactions.filter(t => t.transaction_type === "Credit");
  const debitTransactions = transactions.filter(t => t.transaction_type === "Debit");
  const completedTransactions = transactions.filter(t => t.status === 'walletTreated').length;
  const pendingTransactions = transactions.filter(t => t.status === 'pending').length;
  const failedTransactions = transactions.filter(t => t.status === 'failed').length;

  const getTransactionStatusTag = (status: string) => {
    switch (status?.toLowerCase()) {
      case "completed":
      case "wallettreated":
        return <Tag icon={<CheckCircleOutlined />} color="green">Completed</Tag>;
      case "pending":
        return <Tag icon={<ClockCircleOutlined />} color="orange">Pending</Tag>;
      case "failed":
        return <Tag icon={<CloseCircleOutlined />} color="red">Failed</Tag>;
      default:
        return <Tag color="default">{status || "Unknown"}</Tag>;
    }
  };

  const getTransactionTypeTag = (type: string) => {
    return (
      <Tag color={type === "Credit" ? "green" : "red"} className="font-medium">
        {type}
      </Tag>
    );
  };

  const handleCopyToClipboard = (text: string, messageText: string) => {
    navigator.clipboard.writeText(text);
    message.success(`${messageText} copied to clipboard!`);
  };

  const handleViewTransaction = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setTransactionDrawerVisible(true);
  };

  const handleViewCustomer = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
      navigate(`/merchants/${customer.parent_company_id}/accounts/${customerId}`);
    }
  };

  const handleRefresh = () => {
    refetchTransactions();
    message.success("Transactions refreshed!");
  };

  const handleTableChange = (pagination: any) => {
    setCurrentPage(pagination.current);
    setPageSize(pagination.pageSize);
  };

  const applyFilters = () => {
    const filters: FilterState = {
      customer_id: selectedCustomer !== 'all' ? selectedCustomer : undefined,
      status: statusFilter !== 'all' ? statusFilter : undefined,
      transaction_type: transactionType !== 'all' ? transactionType as "Credit" | "Debit" : undefined,
      originator_account_number: senderAccount,
      beneficiary_account_number: receiverAccount,
    };
    
    setAppliedFilters(filters);
    setCurrentPage(1);
    message.success("Filters applied!");
  };

  const resetFilters = () => {
    setSelectedCustomer('all');
    setStatusFilter('all');
    setTransactionType('all');
    setSenderAccount("");
    setReceiverAccount("");
    
    setAppliedFilters({
      customer_id: undefined,
      status: undefined,
      transaction_type: undefined,
      originator_account_number: '',
      beneficiary_account_number: '',
    });
    
    setCurrentPage(1);
    message.info("All filters cleared");
  };

  const hasActiveFilters = 
    appliedFilters.customer_id ||
    appliedFilters.status ||
    appliedFilters.transaction_type ||
    appliedFilters.originator_account_number ||
    appliedFilters.beneficiary_account_number;

  const transactionColumns: ColumnsType<Transaction> = [
    {
      title: "Date & Time",
      dataIndex: "date_created_time",
      key: "date_created_time",
      width: 140,
      render: (date) => (
        <div>
          <div className="font-medium">{dayjs(date).format("MMM DD, YYYY")}</div>
          <div className="text-xs text-gray-500">{dayjs(date).format("hh:mm A")}</div>
        </div>
      ),
      sorter: (a, b) => dayjs(a.date_created_time).unix() - dayjs(b.date_created_time).unix(),
    },
    {
      title: "Transaction ID",
      dataIndex: "transaction_id",
      key: "transaction_id",
      width: 140,
      render: (text) => (
        <Tooltip title="Copy transaction ID">
          <div 
            className="font-mono text-xs cursor-pointer hover:text-blue-600 truncate"
            onClick={() => handleCopyToClipboard(text, "Transaction ID")}
          >
            {text.substring(0, 8)}...
          </div>
        </Tooltip>
      ),
    },
    {
      title: "Type",
      dataIndex: "transaction_type",
      key: "transaction_type",
      width: 100,
      render: (type) => getTransactionTypeTag(type),
    },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
      width: 120,
      render: (amount, record) => (
        <div className={`font-bold ${record.transaction_type === "Credit" ? "text-green-600" : "text-red-600"}`}>
          {record.transaction_type === "Credit" ? "+" : "-"}₦{amount.toLocaleString()}
        </div>
      ),
      sorter: (a, b) => a.amount - b.amount,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (status) => getTransactionStatusTag(status),
    },
    {
      title: "Sender",
      key: "sender",
      width: 180,
      render: (_, record) => (
        <div>
          <div className="text-sm font-medium">{record.originator_account_name}</div>
          <div className="text-xs text-gray-500">
            <Tooltip title="Copy account number">
              <span 
                className="cursor-pointer hover:text-blue-600"
                onClick={() => handleCopyToClipboard(record.originator_account_number, "Sender account")}
              >
                {record.originator_account_number}
              </span>
            </Tooltip>
          </div>
        </div>
      ),
    },
    {
      title: "Receiver",
      key: "receiver",
      width: 180,
      render: (_, record) => (
        <div>
          <div className="text-sm font-medium">{record.beneficiary_account_name}</div>
          <div className="text-xs text-gray-500">
            <Tooltip title="Copy account number">
              <span 
                className="cursor-pointer hover:text-blue-600"
                onClick={() => handleCopyToClipboard(record.beneficiary_account_number, "Receiver account")}
              >
                {record.beneficiary_account_number}
              </span>
            </Tooltip>
          </div>
        </div>
      ),
    },
    {
      title: "Customer",
      key: "customer",
      width: 150,
      render: (_, record) => {
        const customer = customers.find(c => c.id === record.customer_id);
        return customer ? (
          <div 
            className="cursor-pointer hover:text-blue-600"
            onClick={() => handleViewCustomer(record.customer_id)}
          >
            <div className="flex items-center gap-1">
              <UserOutlined className="text-gray-400" />
              <div>
                <div className="text-sm">{customer.first_name} {customer.last_name}</div>
                <div className="text-xs text-gray-500">{customer.account_number}</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-gray-400">Unknown</div>
        );
      },
    },
    {
      title: "Description",
      dataIndex: "narration",
      key: "narration",
      width: 200,
      render: (text) => (
        <div className="max-w-xs truncate" title={text}>
          {text}
        </div>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 80,
      render: (_, record) => (
        <Tooltip title="View Details">
          <Button
            type="text"
            icon={<EyeOutlined />}
            size="small"
            onClick={() => handleViewTransaction(record)}
          />
        </Tooltip>
      ),
    },
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">All Transactions</h1>
            <p className="text-gray-600">Showing transactions for {dayjs().format("MMMM DD, YYYY")}</p>
          </div>
          <Button
            icon={<ReloadOutlined />}
            onClick={handleRefresh}
            loading={isTransactionsFetching}
          >
            Refresh
          </Button>
        </div>

        {/* Stats - Only Total Transactions */}
        {/* <Row gutter={16} className="mb-6">
          <Col span={24}>
            <Card className="h-full">
              <Statistic
                value={totalTransactions}
                valueStyle={{ fontSize: '36px' }}
              />
              <div className="mt-4 flex flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  Transactions today
                </div>
              </div>
            </Card>
          </Col>
        </Row> */}

        {/* Main Content */}
        <Card>
          <div className="mb-6">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
              <div>
                {/* <h3 className="text-lg font-semibold text-gray-900">Transaction History</h3> */}
                <p className="text-gray-900 text-lg">
                  {hasActiveFilters ? "Filtered transactions" : "All transactions for today"}
                  {hasActiveFilters && (
                    <Button type="link" size="small" onClick={resetFilters} className="ml-2">
                      Clear filters
                    </Button>
                  )}
                </p>
              </div>
              <Space wrap className="w-full lg:w-auto">
                <Button
                  icon={<FilterOutlined />}
                  onClick={applyFilters}
                  type="primary"
                >
                  Apply Filters
                </Button>
                <Button onClick={resetFilters} disabled={!hasActiveFilters}>
                  Reset
                </Button>
              </Space>
            </div>

            {/* Filters Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <Select
                  value={statusFilter}
                  onChange={setStatusFilter}
                  style={{ width: '100%' }}
                  placeholder="Select status"
                >
                  <Option value="all">All Status</Option>
                  <Option value="walletTreated">Completed</Option>
                  <Option value="pending">Pending</Option>
                  <Option value="failed">Failed</Option>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Transaction Type</label>
                <Select
                  value={transactionType}
                  onChange={setTransactionType}
                  style={{ width: '100%' }}
                  placeholder="Select type"
                >
                  <Option value="all">All Types</Option>
                  <Option value="Credit">Credit</Option>
                  <Option value="Debit">Debit</Option>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <Input
                  value={`${dayjs().format("MMMM DD, YYYY")}`}
                  disabled
                  style={{ width: '100%' }}
                  suffix={<CalendarOutlined />}
                />
              </div>
            </div>

            {/* Sender/Receiver Account Filters - Together */}
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Account Filters</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <BankOutlined className="mr-2" />
                    Sender Account Number
                  </label>
                  <Input
                    placeholder="Enter sender account number"
                    value={senderAccount}
                    onChange={(e) => setSenderAccount(e.target.value)}
                    allowClear
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <BankOutlined className="mr-2" />
                    Receiver Account Number
                  </label>
                  <Input
                    placeholder="Enter receiver account number"
                    value={receiverAccount}
                    onChange={(e) => setReceiverAccount(e.target.value)}
                    allowClear
                  />
                </div>
              </div>
              <div className="mt-2 text-xs text-gray-500">
                Enter account numbers to filter by specific sender or receiver accounts
              </div>
            </div>

            {/* Active Filters Display */}
            {hasActiveFilters && (
              <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                <div className="flex flex-wrap gap-2 items-center">
                  <span className="text-sm font-medium text-blue-700">Active Filters:</span>
                  {appliedFilters.customer_id && (
                    <Tag color="blue" closable onClose={() => {
                      setSelectedCustomer('all');
                      setAppliedFilters(prev => ({ ...prev, customer_id: undefined }));
                    }}>
                      Customer: {customers.find(c => c.id === appliedFilters.customer_id)?.account_number || appliedFilters.customer_id}
                    </Tag>
                  )}
                  {appliedFilters.status && (
                    <Tag color="orange" closable onClose={() => {
                      setStatusFilter('all');
                      setAppliedFilters(prev => ({ ...prev, status: undefined }));
                    }}>
                      Status: {appliedFilters.status}
                    </Tag>
                  )}
                  {appliedFilters.transaction_type && (
                    <Tag color="green" closable onClose={() => {
                      setTransactionType('all');
                      setAppliedFilters(prev => ({ ...prev, transaction_type: undefined }));
                    }}>
                      Type: {appliedFilters.transaction_type}
                    </Tag>
                  )}
                  {appliedFilters.originator_account_number && (
                    <Tag color="purple" closable onClose={() => {
                      setSenderAccount('');
                      setAppliedFilters(prev => ({ ...prev, originator_account_number: '' }));
                    }}>
                      Sender: {appliedFilters.originator_account_number}
                    </Tag>
                  )}
                  {appliedFilters.beneficiary_account_number && (
                    <Tag color="magenta" closable onClose={() => {
                      setReceiverAccount('');
                      setAppliedFilters(prev => ({ ...prev, beneficiary_account_number: '' }));
                    }}>
                      Receiver: {appliedFilters.beneficiary_account_number}
                    </Tag>
                  )}
                </div>
              </div>
            )}
          </div>

          <Divider />

          {/* Transactions Table */}
          {isTransactionsLoading ? (
            <div className="py-12">
              <Spin tip="Loading today's transactions..." />
            </div>
          ) : transactions.length === 0 ? (
            <Empty description="No transactions found for today">
              {hasActiveFilters ? (
                <Button type="primary" onClick={resetFilters}>
                  Clear Filters
                </Button>
              ) : (
                <p className="text-gray-500">No transactions recorded for {dayjs().format("MMMM DD, YYYY")}</p>
              )}
            </Empty>
          ) : (
            <>
              <div className="mb-4 text-sm text-gray-500">
                Showing {transactions.length} of {totalTransactions} transactions for today
                {hasActiveFilters && " (filtered)"}
              </div>
              <Table
                columns={transactionColumns}
                dataSource={transactions}
                pagination={{
                  current: currentPage,
                  pageSize: pageSize,
                  total: totalTransactions,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total, range) => 
                    `${range[0]}-${range[1]} of ${total} transactions`,
                }}
                onChange={handleTableChange}
                rowKey="id"
                size="middle"
                scroll={{ x: 1300 }}
                loading={isTransactionsFetching}
              />
            </>
          )}
        </Card>

        {/* Transaction Details Drawer */}
        <Drawer
          title="Transaction Details"
          placement="right"
          width={600}
          onClose={() => setTransactionDrawerVisible(false)}
          open={transactionDrawerVisible}
          extra={
            <Space>
              <Button
                icon={<CopyOutlined />}
                onClick={() => handleCopyToClipboard(
                  JSON.stringify(selectedTransaction, null, 2),
                  "Transaction details"
                )}
              >
                Copy Details
              </Button>
              <Button type="primary" onClick={() => setTransactionDrawerVisible(false)}>
                Close
              </Button>
            </Space>
          }
        >
          {selectedTransaction && (
            <div className="space-y-6">
              {/* Transaction Header */}
              <div className="text-center">
                <div className={`text-3xl font-bold ${selectedTransaction.transaction_type === "Credit" ? "text-green-600" : "text-red-600"}`}>
                  {selectedTransaction.transaction_type === "Credit" ? "+" : "-"}₦{selectedTransaction.amount.toLocaleString()}
                </div>
                <div className="mt-2">
                  {getTransactionStatusTag(selectedTransaction.status)}
                </div>
                <p className="text-gray-500 mt-2">{selectedTransaction.narration}</p>
              </div>

              <Divider />

              {/* Transaction ID & Date */}
              <Descriptions column={1} bordered size="small">
                <Descriptions.Item label="Transaction ID">
                  <div className="flex items-center justify-between">
                    <span className="font-mono">{selectedTransaction.transaction_id}</span>
                    <Button
                      type="text"
                      icon={<CopyOutlined />}
                      size="small"
                      onClick={() => handleCopyToClipboard(
                        selectedTransaction.transaction_id,
                        "Transaction ID"
                      )}
                    />
                  </div>
                </Descriptions.Item>
                <Descriptions.Item label="Date & Time">
                  <div className="flex items-center gap-2">
                    <CalendarOutlined />
                    <span>{dayjs(selectedTransaction.date_created_time).format("MMMM DD, YYYY hh:mm A")}</span>
                  </div>
                </Descriptions.Item>
                <Descriptions.Item label="Transaction Type">
                  <Tag color={selectedTransaction.transaction_type === "Credit" ? "green" : "red"}>
                    {selectedTransaction.transaction_type}
                  </Tag>
                </Descriptions.Item>
              </Descriptions>

              {/* Sender Information */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <UserOutlined />
                  Sender Information
                </h4>
                <Descriptions column={1} bordered size="small">
                  <Descriptions.Item label="Account Name">
                    {selectedTransaction.originator_account_name || "N/A"}
                  </Descriptions.Item>
                  <Descriptions.Item label="Account Number">
                    {selectedTransaction.originator_account_number ? (
                      <div className="flex items-center justify-between">
                        <span className="font-mono">{selectedTransaction.originator_account_number}</span>
                        <Button
                          type="text"
                          icon={<CopyOutlined />}
                          size="small"
                          onClick={() => handleCopyToClipboard(
                            selectedTransaction.originator_account_number,
                            "Sender account number"
                          )}
                        />
                      </div>
                    ) : "N/A"}
                  </Descriptions.Item>
                  <Descriptions.Item label="Bank">
                    {selectedTransaction.originator_bank || "N/A"}
                  </Descriptions.Item>
                </Descriptions>
              </div>

              {/* Receiver Information */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <UserOutlined />
                  Receiver Information
                </h4>
                <Descriptions column={1} bordered size="small">
                  <Descriptions.Item label="Account Name">
                    {selectedTransaction.beneficiary_account_name || "N/A"}
                  </Descriptions.Item>
                  <Descriptions.Item label="Account Number">
                    {selectedTransaction.beneficiary_account_number ? (
                      <div className="flex items-center justify-between">
                        <span className="font-mono">{selectedTransaction.beneficiary_account_number}</span>
                        <Button
                          type="text"
                          icon={<CopyOutlined />}
                          size="small"
                          onClick={() => handleCopyToClipboard(
                            selectedTransaction.beneficiary_account_number,
                            "Receiver account number"
                          )}
                        />
                      </div>
                    ) : "N/A"}
                  </Descriptions.Item>
                  <Descriptions.Item label="Bank">
                    {selectedTransaction.beneficiary_bank || "N/A"}
                  </Descriptions.Item>
                </Descriptions>
              </div>

              {/* Additional Details */}
              <div>
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <FileTextOutlined />
                  Additional Details
                </h4>
                <Descriptions column={1} bordered size="small">
                  <Descriptions.Item label="Reference">
                    {selectedTransaction.reference || "N/A"}
                  </Descriptions.Item>
                  <Descriptions.Item label="Narration">
                    {selectedTransaction.narration}
                  </Descriptions.Item>
                  <Descriptions.Item label="Category">
                    {selectedTransaction.category || "N/A"}
                  </Descriptions.Item>
                  <Descriptions.Item label="Channel">
                    {selectedTransaction.channel || "N/A"}
                  </Descriptions.Item>
                  <Descriptions.Item label="Payment Method">
                    {selectedTransaction.payment_method || "N/A"}
                  </Descriptions.Item>
                </Descriptions>
              </div>
            </div>
          )}
        </Drawer>
      </div>
    </div>
  );
};

export default AllTransactions;