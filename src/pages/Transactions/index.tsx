// pages/AllTransactions.tsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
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
  Descriptions,
  Divider,
  DatePicker,
  Drawer,
} from "antd";
import {
  FilterOutlined,
  ReloadOutlined,
  EyeOutlined,
  CopyOutlined,
  BankOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  UserOutlined,
  FileTextOutlined,
  ExportOutlined,
  CalendarOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import {
  useGetAllTransactionsQuery,
  useGetCustomersQuery,
  api,
} from "../../store/authApi";
import type { Transaction } from "../../store/authApi";
import { useDispatch } from "react-redux";
import { exportToExcel, downloadReceipt } from "../../Utils/exportUtils";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";

const { Option } = Select;
const { RangePicker } = DatePicker;

interface FilterState {
  customer_id: string | undefined;
  status: string | undefined;
  transaction_type: "Credit" | "Debit" | undefined;
  originator_account_number: string;
  beneficiary_account_number: string;
  session_id: string;
  start_date: string;
  end_date: string;
}

const AllTransactions = () => {
  const navigate = useNavigate();

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Filters
  const [selectedCustomer, setSelectedCustomer] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [transactionType, setTransactionType] = useState<string>("all");
  const [senderAccount, setSenderAccount] = useState("");
  const [receiverAccount, setReceiverAccount] = useState("");
  const [sessionId, setSessionId] = useState("");

  // States
  const [appliedFilters, setAppliedFilters] = useState<FilterState>({
    customer_id: undefined,
    status: undefined,
    transaction_type: undefined,
    originator_account_number: "",
    beneficiary_account_number: "",
    session_id: "",
    start_date: dayjs().startOf("day").format("YYYY-MM-DD"),
    end_date: dayjs().endOf("day").format("YYYY-MM-DD"),
  });

  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(
    [dayjs().startOf("day"), dayjs().endOf("day")],
  );

  const [isExporting, setIsExporting] = useState(false);
  const dispatch = useDispatch();

  // Transaction Drawer States
  const [transactionDrawerVisible, setTransactionDrawerVisible] =
    useState(false);
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);

  // API Calls
  const {
    data: transactionsResponse,
    isLoading: isTransactionsLoading,
    isFetching: isTransactionsFetching,
    refetch: refetchTransactions,
  } = useGetAllTransactionsQuery({
    page: currentPage,
    pageSize: pageSize,
    sortOrder: "desc",
    start_date: appliedFilters.start_date,
    end_date: appliedFilters.end_date,
    ...(appliedFilters.customer_id &&
      appliedFilters.customer_id !== "all" && {
        customer_id: appliedFilters.customer_id,
      }),
    ...(appliedFilters.status &&
      appliedFilters.status !== "all" && { status: appliedFilters.status }),
    ...(appliedFilters.transaction_type &&
      appliedFilters.transaction_type !== "all" && {
        transaction_type: appliedFilters.transaction_type,
      }),
    ...(appliedFilters.originator_account_number && {
      originator_account_number: appliedFilters.originator_account_number,
    }),
    ...(appliedFilters.beneficiary_account_number && {
      beneficiary_account_number: appliedFilters.beneficiary_account_number,
    }),
    ...(appliedFilters.session_id && { session_id: appliedFilters.session_id }),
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
  // Calculate stats
  // const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);
  // const creditTransactions = transactions.filter(t => t.transaction_type === "Credit");
  // const debitTransactions = transactions.filter(t => t.transaction_type === "Debit");
  // const completedTransactions = transactions.filter(t => t.status === 'walletTreated').length;
  // const pendingTransactions = transactions.filter(t => t.status === 'pending').length;
  // const failedTransactions = transactions.filter(t => t.status === 'failed').length;

  const getTransactionStatusTag = (status: string) => {
    switch (status?.toLowerCase()) {
      case "completed":
      case "wallettreated":
        return (
          <Tag icon={<CheckCircleOutlined />} color="green">
            Completed
          </Tag>
        );
      case "pending":
        return (
          <Tag icon={<ClockCircleOutlined />} color="orange">
            Pending
          </Tag>
        );
      case "failed":
        return (
          <Tag icon={<CloseCircleOutlined />} color="red">
            Failed
          </Tag>
        );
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
    const customer = customers.find((c) => c.id === customerId);
    if (customer) {
      navigate(
        `/merchants/${customer.parent_company_id}/accounts/${customerId}`,
      );
    }
  };

  const handleRefresh = () => {
    refetchTransactions();
    message.success("Transactions refreshed!");
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleTableChange = (pagination: any) => {
    setCurrentPage(pagination.current);
    setPageSize(pagination.pageSize);
  };

  const applyFilters = () => {
    const filters: FilterState = {
      customer_id: selectedCustomer !== "all" ? selectedCustomer : undefined,
      status: statusFilter !== "all" ? statusFilter : undefined,
      transaction_type:
        transactionType !== "all"
          ? (transactionType as "Credit" | "Debit")
          : undefined,
      originator_account_number: senderAccount,
      beneficiary_account_number: receiverAccount,
      session_id: sessionId,
      start_date: dateRange?.[0]
        ? dateRange[0].format("YYYY-MM-DD")
        : dayjs().startOf("day").format("YYYY-MM-DD"),
      end_date: dateRange?.[1]
        ? dateRange[1].format("YYYY-MM-DD")
        : dayjs().endOf("day").format("YYYY-MM-DD"),
    };

    setAppliedFilters(filters);
    setCurrentPage(1);
    message.success("Filters applied!");
  };

  const resetFilters = () => {
    setSelectedCustomer("all");
    setStatusFilter("all");
    setTransactionType("all");
    setSenderAccount("");
    setReceiverAccount("");
    setSessionId("");

    setDateRange([dayjs().startOf("day"), dayjs().endOf("day")]);

    setAppliedFilters({
      customer_id: undefined,
      status: undefined,
      transaction_type: undefined,
      originator_account_number: "",
      beneficiary_account_number: "",
      session_id: "",
      start_date: dayjs().startOf("day").format("YYYY-MM-DD"),
      end_date: dayjs().endOf("day").format("YYYY-MM-DD"),
    });

    setCurrentPage(1);
    message.info("All filters cleared");
  };

  const hasActiveFilters =
    appliedFilters.customer_id ||
    appliedFilters.status ||
    appliedFilters.transaction_type ||
    appliedFilters.originator_account_number ||
    appliedFilters.beneficiary_account_number ||
    appliedFilters.session_id ||
    appliedFilters.start_date !== dayjs().startOf("day").format("YYYY-MM-DD") ||
    appliedFilters.end_date !== dayjs().endOf("day").format("YYYY-MM-DD");

  const fetchAllDataForExport = async () => {
    setIsExporting(true);
    try {
      const result = await dispatch(
        api.endpoints.getAllTransactions.initiate({
          ...appliedFilters,
          page: 1,
          pageSize: totalTransactions || 100,
          sortOrder: "desc",
        }),
      ).unwrap();

      return result?.data?.data || [];
    } catch (err) {
      console.error("Export failed:", err);
      message.error("Failed to fetch data for export");
      return [];
    } finally {
      setIsExporting(false);
    }
  };

  const handleExport = async () => {
    const data = await fetchAllDataForExport();
    if (data.length === 0) {
      message.warning("No data available to export");
      return;
    }

    const filename = `transactions_export_${dayjs().format("YYYY-MM-DD_HH-mm")}`;

    const excelData = data.map((item: Transaction) => ({
      Date: dayjs(item.date_created_time).format("MMM DD, YYYY hh:mm A"),
      "Transaction ID": item.transaction_id,
      Type: item.transaction_type,
      Amount: `₦${item.amount.toLocaleString()}`,
      Status: item.status,
      Sender: item.originator_account_name,
      Receiver: item.beneficiary_account_name,
      "Session ID": item.sessionId,
      Description: item.narration,
    }));
    exportToExcel(excelData, filename);
    message.success("Export successful");
  };

  const transactionColumns: ColumnsType<Transaction> = [
    {
      title: "Date & Time",
      dataIndex: "date_created_time",
      key: "date_created_time",
      width: 140,
      render: (date) => (
        <div>
          <div className="font-medium">
            {dayjs(date).format("MMM DD, YYYY")}
          </div>
          <div className="text-xs text-gray-500">
            {dayjs(date).format("hh:mm A")}
          </div>
        </div>
      ),
      sorter: (a, b) =>
        dayjs(a.date_created_time).unix() - dayjs(b.date_created_time).unix(),
    },
    {
      title: "Transaction ID",
      dataIndex: "transaction_id",
      key: "transaction_id",
      width: 140,
      render: (text) => (
        <Tooltip title="Copy transaction ID">
          <div
            className="font-mono text-xs cursor-pointer hover:text-[#065c28] truncate"
            onClick={() => handleCopyToClipboard(text, "Transaction ID")}
          >
            {text.substring(0, 8)}...
          </div>
        </Tooltip>
      ),
    },
    {
      title: "Session ID",
      dataIndex: "sessionId",
      key: "sessionId",
      width: 250,
      render: (text) => (
        <Tooltip title="Copy session ID">
          <div
            className="font-mono text-xs cursor-pointer hover:text-[#065c28]"
            onClick={() => handleCopyToClipboard(text, "Session ID")}
          >
            {text}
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
        <div
          className={`font-bold ${record.transaction_type === "Credit" ? "text-green-600" : "text-red-600"}`}
        >
          {record.transaction_type === "Credit" ? "+" : "-"}₦
          {amount.toLocaleString()}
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
          <div className="text-sm font-medium">
            {record.originator_account_name}
          </div>
          <div className="text-xs text-gray-500">
            <Tooltip title="Copy account number">
              <span
                className="cursor-pointer hover:text-[#065c28]"
                onClick={() =>
                  handleCopyToClipboard(
                    record.originator_account_number,
                    "Sender account",
                  )
                }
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
          <div className="text-sm font-medium">
            {record.beneficiary_account_name}
          </div>
          <div className="text-xs text-gray-500">
            <Tooltip title="Copy account number">
              <span
                className="cursor-pointer hover:text-[#065c28]"
                onClick={() =>
                  handleCopyToClipboard(
                    record.beneficiary_account_number,
                    "Receiver account",
                  )
                }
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
        const customer = customers.find((c) => c.id === record.customer_id);
        return customer ? (
          <div
            className="cursor-pointer hover:text-[#065c28]"
            onClick={() => handleViewCustomer(record.customer_id)}
          >
            <div className="flex items-center gap-1">
              <UserOutlined className="text-gray-400" />
              <div>
                <div className="text-sm">
                  {customer.first_name} {customer.last_name}
                </div>
                <div className="text-xs text-gray-500">
                  {customer.account_number}
                </div>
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
            <h1 className="text-2xl font-bold text-gray-900">
              All Transactions
            </h1>
            <p className="text-gray-600">
              Showing transactions for{" "}
              {appliedFilters.start_date === appliedFilters.end_date
                ? dayjs(appliedFilters.start_date).format("MMMM DD, YYYY")
                : `${dayjs(appliedFilters.start_date).format("MMM DD, YYYY")} - ${dayjs(appliedFilters.end_date).format("MMM DD, YYYY")}`}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              icon={<ReloadOutlined />}
              onClick={handleRefresh}
              loading={isTransactionsFetching}
            >
              Refresh
            </Button>
            <Button
              icon={<ExportOutlined />}
              onClick={handleExport}
              loading={isExporting}
            >
              Export
            </Button>
          </div>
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
                  {hasActiveFilters
                    ? "Filtered transactions"
                    : "Transactions for today"}
                  {hasActiveFilters && (
                    <Button
                      type="link"
                      size="small"
                      onClick={resetFilters}
                      className="ml-2"
                    >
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
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <Select
                  value={statusFilter}
                  onChange={setStatusFilter}
                  style={{ width: "100%" }}
                  placeholder="Select status"
                >
                  <Option value="all">All Status</Option>
                  <Option value="walletTreated">Completed</Option>
                  <Option value="pending">Pending</Option>
                  <Option value="failed">Failed</Option>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Transaction Type
                </label>
                <Select
                  value={transactionType}
                  onChange={setTransactionType}
                  style={{ width: "100%" }}
                  placeholder="Select type"
                >
                  <Option value="all">All Types</Option>
                  <Option value="Credit">Credit</Option>
                  <Option value="Debit">Debit</Option>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date Range
                </label>
                <RangePicker
                  value={dateRange}
                  onChange={(dates) =>
                    setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs] | null)
                  }
                  style={{ width: "100%" }}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <FileTextOutlined className="mr-2" />
                  Session ID
                </label>
                <Input
                  placeholder="Enter session ID"
                  value={sessionId}
                  onChange={(e) => setSessionId(e.target.value)}
                  allowClear
                />
              </div>
            </div>

            {/* Sender/Receiver Account Filters - Together */}
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3">
                Account Filters
              </h4>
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
            </div>

            <div className="mt-2 text-xs text-gray-500">
              Enter account numbers to filter by specific sender or receiver
              accounts
            </div>
          </div>

          {/* Active Filters Display */}
          {hasActiveFilters && (
            <div className="mb-4 p-3 bg-green-50 rounded-lg">
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-sm font-medium text-[#065c28]">
                  Active Filters:
                </span>
                {appliedFilters.customer_id && (
                  <Tag
                    color="#065c28"
                    closable
                    onClose={() => {
                      setSelectedCustomer("all");
                      setAppliedFilters((prev) => ({
                        ...prev,
                        customer_id: undefined,
                      }));
                    }}
                  >
                    Customer:{" "}
                    {customers.find((c) => c.id === appliedFilters.customer_id)
                      ?.account_number || appliedFilters.customer_id}
                  </Tag>
                )}
                {appliedFilters.status && (
                  <Tag
                    color="orange"
                    closable
                    onClose={() => {
                      setStatusFilter("all");
                      setAppliedFilters((prev) => ({
                        ...prev,
                        status: undefined,
                      }));
                    }}
                  >
                    Status: {appliedFilters.status}
                  </Tag>
                )}
                {appliedFilters.transaction_type && (
                  <Tag
                    color="green"
                    closable
                    onClose={() => {
                      setTransactionType("all");
                      setAppliedFilters((prev) => ({
                        ...prev,
                        transaction_type: undefined,
                      }));
                    }}
                  >
                    Type: {appliedFilters.transaction_type}
                  </Tag>
                )}
                {appliedFilters.originator_account_number && (
                  <Tag
                    color="purple"
                    closable
                    onClose={() => {
                      setSenderAccount("");
                      setAppliedFilters((prev) => ({
                        ...prev,
                        originator_account_number: "",
                      }));
                    }}
                  >
                    Sender: {appliedFilters.originator_account_number}
                  </Tag>
                )}
                {appliedFilters.beneficiary_account_number && (
                  <Tag
                    color="magenta"
                    closable
                    onClose={() => {
                      setReceiverAccount("");
                      setAppliedFilters((prev) => ({
                        ...prev,
                        beneficiary_account_number: "",
                      }));
                    }}
                  >
                    Receiver: {appliedFilters.beneficiary_account_number}
                  </Tag>
                )}
                {appliedFilters.session_id && (
                  <Tag
                    color="cyan"
                    closable
                    onClose={() => {
                      setSessionId("");
                      setAppliedFilters((prev) => ({
                        ...prev,
                        session_id: "",
                      }));
                    }}
                  >
                    Session ID: {appliedFilters.session_id}
                  </Tag>
                )}
                {(appliedFilters.start_date !==
                  dayjs().startOf("day").format("YYYY-MM-DD") ||
                  appliedFilters.end_date !==
                    dayjs().endOf("day").format("YYYY-MM-DD")) && (
                  <Tag
                    color="blue"
                    closable
                    onClose={() => {
                      const today = [
                        dayjs().startOf("day"),
                        dayjs().endOf("day"),
                      ];
                      setDateRange(today as [dayjs.Dayjs, dayjs.Dayjs] | null);
                      setAppliedFilters((prev) => ({
                        ...prev,
                        start_date: today[0].format("YYYY-MM-DD"),
                        end_date: today[1].format("YYYY-MM-DD"),
                      }));
                    }}
                  >
                    Date: {dayjs(appliedFilters.start_date).format("MMM DD")} -{" "}
                    {dayjs(appliedFilters.end_date).format("MMM DD")}
                  </Tag>
                )}
              </div>
            </div>
          )}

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
                <p className="text-gray-500">
                  No transactions recorded for {dayjs().format("MMMM DD, YYYY")}
                </p>
              )}
            </Empty>
          ) : (
            <>
              <div className="mb-4 text-sm text-gray-500">
                Showing {transactions.length} of {totalTransactions}{" "}
                transactions for today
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
                icon={<DownloadOutlined />}
                onClick={() =>
                  downloadReceipt(selectedTransaction, "transaction")
                }
              >
                Download Receipt
              </Button>
              <Button
                type="primary"
                onClick={() => setTransactionDrawerVisible(false)}
              >
                Close
              </Button>
            </Space>
          }
        >
          {selectedTransaction && (
            <div className="space-y-6">
              {/* Transaction Header */}
              <div className="text-center">
                <div
                  className={`text-3xl font-bold ${selectedTransaction.transaction_type === "Credit" ? "text-green-600" : "text-red-600"}`}
                >
                  {selectedTransaction.transaction_type === "Credit"
                    ? "+"
                    : "-"}
                  ₦{selectedTransaction.amount.toLocaleString()}
                </div>
                <div className="mt-2">
                  {getTransactionStatusTag(selectedTransaction.status)}
                </div>
                <p className="text-gray-500 mt-2">
                  {selectedTransaction.narration}
                </p>
              </div>

              <Divider />

              {/* Transaction ID & Date */}
              <Descriptions column={1} bordered size="small">
                <Descriptions.Item label="Transaction ID">
                  <div className="flex items-center justify-between">
                    <span className="font-mono">
                      {selectedTransaction.transaction_id}
                    </span>
                    <Button
                      type="text"
                      icon={<CopyOutlined />}
                      size="small"
                      onClick={() =>
                        handleCopyToClipboard(
                          selectedTransaction.transaction_id,
                          "Transaction ID",
                        )
                      }
                    />
                  </div>
                </Descriptions.Item>
                <Descriptions.Item label="Session ID">
                  <div className="flex items-center justify-between">
                    <span className="font-mono">
                      {selectedTransaction.sessionId}
                    </span>
                    <Button
                      type="text"
                      icon={<CopyOutlined />}
                      size="small"
                      onClick={() =>
                        handleCopyToClipboard(
                          selectedTransaction.sessionId,
                          "Session ID",
                        )
                      }
                    />
                  </div>
                </Descriptions.Item>
                <Descriptions.Item label="Date & Time">
                  <div className="flex items-center gap-2">
                    <CalendarOutlined />
                    <span>
                      {dayjs(selectedTransaction.date_created_time).format(
                        "MMMM DD, YYYY hh:mm A",
                      )}
                    </span>
                  </div>
                </Descriptions.Item>
                <Descriptions.Item label="Type">
                  {getTransactionTypeTag(selectedTransaction.transaction_type)}
                </Descriptions.Item>
              </Descriptions>

              <Divider />

              {/* Sender & Receiver Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                    <UserOutlined size={12} /> SENDER
                  </div>
                  {selectedTransaction.transaction_type === "Debit" ? (
                    <>
                      <div className="font-semibold text-sm">SunTrust Bank</div>
                      <div className="text-xs text-gray-400 mt-1">
                        SunTrust Bank
                      </div>
                    </>
                  ) : (
                    <>
                      {/* CREDIT Transaction: Show Originator Bank, hide personal info */}
                      <div className="font-semibold text-sm">
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        {(selectedTransaction as any)?.originator_bank_name ||
                          (selectedTransaction as any)?.originator_bank ||
                          "Unknown Bank"}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        {(selectedTransaction as any)?.originator_bank_name ||
                          (selectedTransaction as any)?.originator_bank ||
                          "Unknown Bank"}
                      </div>
                    </>
                  )}
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                    <UserOutlined size={12} /> RECEIVER
                  </div>
                  {selectedTransaction.transaction_type === "Debit" ? (
                    <>
                      {/* DEBIT Transaction: Show Beneficiary Bank, hide personal info */}
                      <div className="font-semibold text-sm">
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        {(selectedTransaction as any)?.beneficiary_bank_name ||
                          (selectedTransaction as any)?.beneficiary_bank ||
                          "Beneficiary Bank"}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        {(selectedTransaction as any)?.beneficiary_bank_name ||
                          (selectedTransaction as any)?.beneficiary_bank ||
                          "Beneficiary Bank"}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="font-semibold text-sm">SunTrust Bank</div>
                      <div className="text-xs text-gray-400 mt-1">
                        SunTrust Bank
                      </div>
                    </>
                  )}
                </div>
              </div>

              <Divider />

              {/* Additional Details */}
              <Descriptions
                title="Additional Info"
                column={1}
                size="small"
                bordered
              >
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                <Descriptions.Item label="Originator Bank">
                  {selectedTransaction.transaction_type === "Debit"
                    ? "SunTrust Bank"
                    : (selectedTransaction as any)?.originator_bank_name ||
                      (selectedTransaction as any)?.originator_bank ||
                      "N/A"}
                </Descriptions.Item>
                <Descriptions.Item label="Originator Name">
                  {selectedTransaction.transaction_type === "Debit"
                    ? "SunTrust Bank"
                    : (selectedTransaction as any)?.originator_bank_name ||
                      (selectedTransaction as any)?.originator_bank ||
                      "External Sender"}
                </Descriptions.Item>
                <Descriptions.Item label="Beneficiary Account">
                  {/* Hide account number for privacy as requested */}
                  ******
                </Descriptions.Item>
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                <Descriptions.Item label="Beneficiary Bank">
                  {selectedTransaction.transaction_type === "Debit"
                    ? (selectedTransaction as any)?.beneficiary_bank_name ||
                      (selectedTransaction as any)?.beneficiary_bank ||
                      "N/A"
                    : "SunTrust Bank"}
                </Descriptions.Item>
                <Descriptions.Item label="Beneficiary Name">
                  {selectedTransaction.transaction_type === "Debit"
                    ? (selectedTransaction as any)?.beneficiary_bank_name ||
                      (selectedTransaction as any)?.beneficiary_bank ||
                      "External Receiver"
                    : "SunTrust Bank"}
                </Descriptions.Item>
                <Descriptions.Item label="Amount">
                  <Tag
                    color={
                      selectedTransaction.transaction_type === "Credit"
                        ? "green"
                        : "red"
                    }
                  >
                    ₦{selectedTransaction.amount.toLocaleString()}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Fee">₦0.00</Descriptions.Item>
                <Descriptions.Item label="VAT">₦0.00</Descriptions.Item>
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                <Descriptions.Item label="Reference">
                  {(selectedTransaction as any)?.reference ||
                    selectedTransaction.transaction_id}
                </Descriptions.Item>
                <Descriptions.Item label="Narration">
                  {selectedTransaction.narration}
                </Descriptions.Item>
                <Descriptions.Item label="Date">
                  {dayjs(selectedTransaction.date_created_time).format(
                    "MMM D, YYYY h:mm A",
                  )}
                </Descriptions.Item>
                <Descriptions.Item label="Session ID">
                  {selectedTransaction.sessionId || "N/A"}
                </Descriptions.Item>
                <Descriptions.Item label="Status">
                  {getTransactionStatusTag(selectedTransaction.status)}
                </Descriptions.Item>
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                <Descriptions.Item label="Category">
                  {(selectedTransaction as any)?.category || "N/A"}
                </Descriptions.Item>
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                <Descriptions.Item label="Channel">
                  {(selectedTransaction as any)?.channel || "N/A"}
                </Descriptions.Item>
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                <Descriptions.Item label="Payment Method">
                  {(selectedTransaction as any)?.payment_method || "N/A"}
                </Descriptions.Item>
              </Descriptions>
            </div>
          )}
        </Drawer>
      </div>
    </div>
  );
};

export default AllTransactions;
