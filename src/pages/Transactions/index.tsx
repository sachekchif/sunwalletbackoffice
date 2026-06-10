// pages/AllTransactions.tsx

import { useState } from "react";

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
  Modal,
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
  CalendarOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import {
  useGetAllTransactionsQuery,
  useGetCustomersQuery,
  useResendNotificationMutation,
  api,
} from "../../store/authApi";
import type { Transaction } from "../../store/authApi";
import { useDispatch } from "react-redux";
import { exportToExcel, downloadReceipt } from "../../Utils/exportUtils";
import { copyToClipboard } from "../../Utils/clipboardUtils";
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
  fromDate: string;
  toDate: string;
  notificationStatus: string | undefined;
}

interface SortConfig {
  sortBy: string | undefined;
  sortOrder: "asc" | "desc" | undefined;
}

const AllTransactions = () => {
  // const navigate = useNavigate();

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
  const [notificationStatusFilter, setNotificationStatusFilter] = useState<string>("all");

  // States
  const [appliedFilters, setAppliedFilters] = useState<FilterState>({
    customer_id: undefined,
    status: undefined,
    transaction_type: undefined,
    originator_account_number: "",
    beneficiary_account_number: "",
    session_id: "",
    fromDate: dayjs().startOf("day").format("YYYY-MM-DD"),
    toDate: dayjs().endOf("day").format("YYYY-MM-DD"),
    notificationStatus: undefined,
  });

  const [sortConfig, setSortConfig] = useState<SortConfig>({
    sortBy: undefined,
    sortOrder: "desc",
  });

  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(
    [dayjs().startOf("day"), dayjs().endOf("day")],
  );

  const [isExporting, setIsExporting] = useState(false);
  const [resendingId, setResendingId] = useState<string | null>(null);
  const dispatch = useDispatch();

  // Report export date range modal
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [reportDateRange, setReportDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);

  const [resendNotification] = useResendNotificationMutation();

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
    sortBy: sortConfig.sortBy,
    sortOrder: sortConfig.sortOrder,
    fromDate: appliedFilters.fromDate,
    toDate: appliedFilters.toDate,
    ...(appliedFilters.customer_id &&
      appliedFilters.customer_id !== "all" && {
      customer_id: appliedFilters.customer_id,
    }),
    ...(appliedFilters.status &&
      appliedFilters.status !== "all" && { status: appliedFilters.status }),
    ...(appliedFilters.transaction_type && {
      transaction_type: appliedFilters.transaction_type,
    }),
    ...(appliedFilters.originator_account_number && {
      originator_account_number: appliedFilters.originator_account_number,
    }),
    ...(appliedFilters.beneficiary_account_number && {
      beneficiary_account_number: appliedFilters.beneficiary_account_number,
    }),
    ...(appliedFilters.session_id && { session_id: appliedFilters.session_id }),
    ...(appliedFilters.notificationStatus &&
      appliedFilters.notificationStatus !== "all" && {
      notificationStatus: appliedFilters.notificationStatus,
    }),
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
    const normalizedStatus = status?.toLowerCase();
    switch (normalizedStatus) {
      case "completed":
      case "successful":
      case "wallettreated":
      case "walletcompleted":
      case "operation successful":
        return (
          <Tag icon={<CheckCircleOutlined />} color="green">
            {status}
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

  const handleCopyToClipboard = async (text: string, messageText: string) => {
    const success = await copyToClipboard(text);
    if (success) {
      message.success(`${messageText} copied to clipboard!`);
    } else {
      message.error(`Failed to copy ${messageText}`);
    }
  };

  const handleViewTransaction = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setTransactionDrawerVisible(true);
  };

  const handleRefresh = () => {
    refetchTransactions();
    message.success("Transactions refreshed!");
  };

  const handleResendNotification = async (transaction: Transaction) => {
    const userData = JSON.parse(sessionStorage.getItem("user") || "{}");
    const staffId = userData.staffId;

    if (!staffId) {
      message.error("Staff ID not found. Please log in again.");
      return;
    }

    setResendingId(transaction.transaction_id);
    try {
      const response = await resendNotification({
        staffId,
        transactionId: transaction.transaction_id,
      }).unwrap();

      if (response.statusCode === "00" || response.statusCode === "200") {
        message.success(response.statusMessage || "Notification resent successfully");
      } else {
        message.error(response.statusMessage || "Failed to resend notification");
      }
    } catch (err: any) {
      message.error(err?.data?.statusmessage || "An error occurred while resending notification");
    } finally {
      setResendingId(null);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleTableChange = (pagination: any, _filters: any, sorter: any) => {
    setCurrentPage(pagination.current);
    setPageSize(pagination.pageSize);

    if (sorter.field) {
      setSortConfig({
        sortBy: sorter.field,
        sortOrder: sorter.order === "ascend" ? "asc" : "desc",
      });
    } else {
      setSortConfig({
        sortBy: undefined,
        sortOrder: "desc",
      });
    }
  };

  const applyFilters = () => {
    // Special mapping for Debit status "completed" -> "successful"
    let finalStatus = statusFilter !== "all" ? statusFilter : undefined;
    if (transactionType === "Debit" && statusFilter === "walletTreated") {
      finalStatus = "successful";
    }

    const filters: FilterState = {
      customer_id: selectedCustomer !== "all" ? selectedCustomer : undefined,
      status: finalStatus,
      transaction_type:
        transactionType !== "all"
          ? (transactionType as "Credit" | "Debit")
          : undefined,
      originator_account_number: senderAccount,
      beneficiary_account_number: receiverAccount,
      session_id: sessionId,
      fromDate: dateRange?.[0]
        ? dateRange[0].format("YYYY-MM-DD")
        : dayjs().startOf("day").format("YYYY-MM-DD"),
      toDate: dateRange?.[1]
        ? dateRange[1].format("YYYY-MM-DD")
        : dayjs().endOf("day").format("YYYY-MM-DD"),
      notificationStatus: notificationStatusFilter !== "all" ? notificationStatusFilter : undefined,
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
    setNotificationStatusFilter("all");

    setDateRange([dayjs().startOf("day"), dayjs().endOf("day")]);

    setAppliedFilters({
      customer_id: undefined,
      status: undefined,
      transaction_type: undefined,
      originator_account_number: "",
      beneficiary_account_number: "",
      session_id: "",
      fromDate: dayjs().startOf("day").format("YYYY-MM-DD"),
      toDate: dayjs().endOf("day").format("YYYY-MM-DD"),
      notificationStatus: undefined,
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
    appliedFilters.notificationStatus ||
    appliedFilters.fromDate !== dayjs().startOf("day").format("YYYY-MM-DD") ||
    appliedFilters.toDate !== dayjs().endOf("day").format("YYYY-MM-DD");

  /*
  const fetchAllDataForExport = async () => {
    setIsExporting(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (dispatch as any)(
        api.endpoints.getAllTransactions.initiate({
          ...appliedFilters,
          sortBy: sortConfig.sortBy,
          sortOrder: sortConfig.sortOrder,
          page: 1,
          pageSize: totalTransactions || 100,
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

  const handleExport = async (format: "excel" | "csv") => {
    const data = await fetchAllDataForExport();
    if (data.length === 0) {
      message.warning("No data available to export");
      return;
    }

    const filename = `transactions_export_${dayjs().format("YYYY-MM-DD_HH-mm")}`;

    const excelData = data.map((item: Transaction) => ({
      ID: item.id,
      "Customer ID": item.customer_id,
      "Originator Account Number": item.originator_account_number,
      "Originator Account Name": item.originator_account_name,
      "Originator Bank Name": item.originator_bank_name || item.originator_bank,
      "Beneficiary Account Number": item.beneficiary_account_number,
      "Beneficiary Account Name": item.beneficiary_account_name,
      "Beneficiary Bank Name": item.beneficiary_bank_name || item.beneficiary_bank,
      Narration: item.narration,
      "Session ID": item.sessionId,
      Amount: item.amount,
      Status: item.status,
      "Transaction Type": item.transaction_type,
      "Date Created": dayjs(item.date_created_time).format("MMM DD, YYYY hh:mm A"),
      "Transaction ID": item.transaction_id,
      "Parent ID": item.parentId,
      "Activity Type": item.activityType,
    }));

    if (format === "excel") {
      await exportToExcel(excelData, filename);
    } else {
      await exportToCSV(excelData, filename);
    }
    message.success("Export successful");
  };
  */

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
      sorter: true,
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
          className={`font - bold ${record.transaction_type === "Credit" ? "text-green-600" : "text-red-600"} `}
        >
          {record.transaction_type === "Credit" ? "+" : "-"}₦
          {amount.toLocaleString()}
        </div>
      ),
      sorter: true,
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
    // {
    //   title: "Customer",
    //   key: "customer",
    //   width: 150,
    //   render: (_, record) => {
    //     const customer = customers.find((c) => c.id === record.customer_id);
    //     return customer ? (
    //       <div
    //         className="cursor-pointer hover:text-[#065c28]"
    //         onClick={() => handleViewCustomer(record.customer_id)}
    //       >
    //         <div className="flex items-center gap-1">
    //           <UserOutlined className="text-gray-400" />
    //           <div>
    //             <div className="text-sm">
    //               {customer.first_name} {customer.last_name}
    //             </div>
    //             <div className="text-xs text-gray-500">
    //               {customer.account_number}
    //             </div>
    //           </div>
    //         </div>
    //       </div>
    //     ) : (
    //       <div className="text-gray-400">Unknown</div>
    //     );
    //   },
    // },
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
        <Space>
          <Tooltip title="View Details">
            <Button
              type="text"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => handleViewTransaction(record)}
            />
          </Tooltip>
          {record.notificationStatus !== "Sent" && (
            <Tooltip title="Resend Notification">
              <Button
                type="text"
                icon={<ReloadOutlined />}
                size="small"
                onClick={() => handleResendNotification(record)}
                loading={resendingId === record.transaction_id}
              />
            </Tooltip>
          )}
        </Space>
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
              {appliedFilters.fromDate === appliedFilters.toDate
                ? dayjs(appliedFilters.fromDate).format("MMMM DD, YYYY")
                : `${dayjs(appliedFilters.fromDate).format("MMM DD, YYYY")} - ${dayjs(appliedFilters.toDate).format("MMM DD, YYYY")} `}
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
              icon={<DownloadOutlined />}
              loading={isExporting}
              onClick={() => setReportModalVisible(true)}
              style={{ borderColor: "#065c28", color: "#065c28" }}
            >
              Download Report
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
                  {transactionType === "Debit" ? (
                    <Option value="walletTreated">Completed</Option>
                  ) : transactionType === "Credit" ? (
                    <>
                      <Option value="walletTreated">walletTreated</Option>
                      <Option value="walletCompleted">walletCompleted</Option>
                      <Option value="operation successful">
                        operation successful
                      </Option>
                    </>
                  ) : (
                    <Option value="walletTreated">Completed</Option>
                  )}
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notification Status
                </label>
                <Select
                  value={notificationStatusFilter}
                  onChange={setNotificationStatusFilter}
                  style={{ width: "100%" }}
                  placeholder="Select notification status"
                >
                  <Option value="all">All Notification Status</Option>
                  <Option value="Sent">Sent</Option>
                  <Option value="Failed">Failed</Option>
                  <Option value="Pending">Pending</Option>
                </Select>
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
                {appliedFilters.notificationStatus && (
                  <Tag
                    color="gold"
                    closable
                    onClose={() => {
                      setNotificationStatusFilter("all");
                      setAppliedFilters((prev) => ({
                        ...prev,
                        notificationStatus: undefined,
                      }));
                    }}
                  >
                    Notification: {appliedFilters.notificationStatus}
                  </Tag>
                )}
                {(appliedFilters.fromDate !==
                  dayjs().startOf("day").format("YYYY-MM-DD") ||
                  appliedFilters.toDate !==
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
                          fromDate: today[0].format("YYYY-MM-DD"),
                          toDate: today[1].format("YYYY-MM-DD"),
                        }));
                      }}
                    >
                      Date: {dayjs(appliedFilters.fromDate).format("MMM DD")} -{" "}
                      {dayjs(appliedFilters.toDate).format("MMM DD")}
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
                    `${range[0]} -${range[1]} of ${total} transactions`,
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
                  className={`text - 3xl font - bold ${selectedTransaction.transaction_type === "Credit" ? "text-green-600" : "text-red-600"} `}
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
                  <div className="font-semibold text-sm">
                    {selectedTransaction?.originator_account_name ||
                      "Unknown Sender"}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    {selectedTransaction?.originator_bank_name ||
                      selectedTransaction?.originator_bank ||
                      "Unknown Bank"}
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                    <UserOutlined size={12} /> RECEIVER
                  </div>
                  <div className="font-semibold text-sm">
                    {selectedTransaction?.beneficiary_account_name ||
                      "Unknown Receiver"}
                  </div>
                  {selectedTransaction.transaction_type === "Credit" ? (
                    <div className="text-xs text-gray-400 mt-1">
                      SunTrust Bank
                    </div>
                  ) : selectedTransaction.transaction_type === "Debit" ? (
                    <div className="text-xs text-gray-400 mt-1">
                      {selectedTransaction?.beneficiary_bank_name ||
                        selectedTransaction?.beneficiary_bank ||
                        "Unknown Bank"}
                    </div>
                  ) : (
                    <div className="text-xs text-gray-400 mt-1">N/A</div>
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
                <Descriptions.Item label="Originator Bank">
                  {selectedTransaction?.originator_bank_name ||
                    selectedTransaction?.originator_bank ||
                    "N/A"}
                </Descriptions.Item>
                <Descriptions.Item label="Originator Name">
                  {selectedTransaction?.originator_account_name || "N/A"}
                </Descriptions.Item>
                <Descriptions.Item label="Originator Account">
                  {selectedTransaction?.originator_account_number || "N/A"}
                </Descriptions.Item>

                <Descriptions.Item label="Beneficiary Bank">
                  {selectedTransaction?.beneficiary_bank_name ||
                    selectedTransaction?.beneficiary_bank ||
                    "N/A"}
                </Descriptions.Item>
                <Descriptions.Item label="Beneficiary Name">
                  {selectedTransaction?.beneficiary_account_name || "N/A"}
                </Descriptions.Item>
                <Descriptions.Item label="Beneficiary Account">
                  {selectedTransaction?.beneficiary_account_number || "N/A"}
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
                <Descriptions.Item label="Reference">
                  {selectedTransaction?.reference ||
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
                <Descriptions.Item label="Notification Status">
                  {(() => {
                    let color = "default";
                    const status = selectedTransaction.notificationStatus;
                    if (status === "Sent") color = "green";
                    if (status === "Pending") color = "gold";
                    if (status === "Failed") color = "red";
                    return <Tag color={color}>{status || "N/A"}</Tag>;
                  })()}
                </Descriptions.Item>
                {/* <Descriptions.Item label="Category">
                  {selectedTransaction?.category || "N/A"}
                </Descriptions.Item>
                <Descriptions.Item label="Channel">
                  {selectedTransaction?.channel || "N/A"}
                </Descriptions.Item>
                <Descriptions.Item label="Payment Method">
                  {selectedTransaction?.payment_method || "N/A"}
                </Descriptions.Item> */}
                </Descriptions>
            </div>
          )}
        </Drawer>

        {/* Report Download Modal */}
        <Modal
          title={
            <div className="flex items-center gap-2">
              <DownloadOutlined className="text-[#065c28]" />
              <span>Download Transaction Report</span>
            </div>
          }
          open={reportModalVisible}
          onCancel={() => {
            setReportModalVisible(false);
            setReportDateRange(null);
          }}
          footer={[
            <Button
              key="cancel"
              onClick={() => {
                setReportModalVisible(false);
                setReportDateRange(null);
              }}
            >
              Cancel
            </Button>,
            <Button
              key="download"
              type="primary"
              loading={isExporting}
              icon={<DownloadOutlined />}
              style={{ backgroundColor: "#065c28", borderColor: "#065c28" }}
              onClick={async () => {
                if (!reportDateRange || !reportDateRange[0] || !reportDateRange[1]) {
                  message.warning("Please select a date range to download the report");
                  return;
                }
                setIsExporting(true);
                try {
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  const result = await (dispatch as any)(
                    api.endpoints.fetchTransactionsByDateRange.initiate(
                      {
                        startDate: reportDateRange[0].format("YYYY-MM-DDT00:00:00.000") + "Z",
                        endDate: reportDateRange[1].format("YYYY-MM-DDT23:59:59.999") + "Z",
                      },
                      { forceRefetch: true }
                    ),
                  ).unwrap();

                  // API returns { statusCode, statusMessage, data: [...] }
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  const data: any[] = Array.isArray(result?.data)
                    ? result.data
                    : Array.isArray(result)
                    ? result
                    : [];

                  if (data.length === 0) {
                    message.warning("No transactions found for the selected date range");
                    return;
                  }

                  const filename = `transaction_report_${reportDateRange[0].format("YYYY-MM-DD")}_to_${reportDateRange[1].format("YYYY-MM-DD")}`;

                  // The API returns Pascal Case spaced keys — pass them through as-is
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  const excelData = data.map((item: any) => ({
                    "ID": item["Id"] || item["id"] || "",
                    "Customer ID": item["Customer ID"] || item["customer_id"] || "",
                    "Originator Account Number": item["Originator Account Number"] || item["originator_account_number"] || "",
                    "Originator Account Name": item["Originator Account Name"] || item["originator_account_name"] || "",
                    "Originator Bank Name": item["Originator Bank Name"] || item["originator_bank_name"] || item["originator_bank"] || "",
                    "Beneficiary Account Number": item["Beneficiary Account Number"] || item["beneficiary_account_number"] || "",
                    "Beneficiary Account Name": item["Beneficiary Account Name"] || item["beneficiary_account_name"] || "",
                    "Narration": item["Narration"] || item["narration"] || "",
                    "Amount": item["Amount"] || item["amount"] || "",
                    "Transaction Type": item["Transaction Type"] || item["transaction_type"] || "",
                    "Date Created": item["Date Created"]
                      ? dayjs(item["Date Created"]).format("MMM DD, YYYY hh:mm A")
                      : "",
                    "Session ID": item["Session ID"] || item["sessionId"] || item["session_id"] || "",
                    "Transaction ID": item["Transaction ID"] || item["transaction_id"] || "",
                    "Parent ID": item["Parent ID"] || item["parentId"] || item["parent_id"] || "",
                  }));

                  await exportToExcel(excelData, filename);
                  message.success("Report downloaded successfully");
                  setReportModalVisible(false);
                  setReportDateRange(null);
                } catch (err) {
                  console.error("Report download failed:", err);
                  message.error("Failed to download report. Please try again.");
                } finally {
                  setIsExporting(false);
                }
              }}
            >
              Download Excel Report
            </Button>,
          ]}
          width={480}
        >
          <div className="py-4">
            <p className="text-gray-600 mb-4">
              Select a date range to download the transaction report. The report
              will be exported as an Excel file.
            </p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date Range
              </label>
              <RangePicker
                style={{ width: "100%" }}
                value={reportDateRange}
                onChange={(dates) =>
                  setReportDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs] | null)
                }
                format="YYYY-MM-DD"
                placeholder={["Start Date", "End Date"]}
              />
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default AllTransactions;
