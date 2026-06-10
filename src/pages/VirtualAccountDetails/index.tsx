// pages/VirtualAccountDetails.tsx

import { useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Card,
  Row,
  Col,
  Statistic,
  Descriptions,
  Tag,
  Button,
  Space,
  Table,
  Avatar,
  Divider,
  message,
  Input,
  Tooltip,
  Select,
  DatePicker,
  Spin,
  Empty,
  Drawer,
  Dropdown,
} from "antd";
import {
  ArrowLeftOutlined,
  UserOutlined,
  CopyOutlined,
  EyeOutlined,
  FilterOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExportOutlined,
  CloseCircleOutlined,
  CalendarOutlined,
  FileTextOutlined,
  DownOutlined,
} from "@ant-design/icons";
import {
  useGetCompaniesQuery,
  useGetCustomersQuery,
  useGetTransactionsQuery,
  api,
} from "../../store/authApi";
import type { Customer, Transaction } from "../../store/authApi";
import { useDispatch } from "react-redux";
import { exportToExcel, exportToCSV } from "../../Utils/exportUtils";
import { copyToClipboard } from "../../Utils/clipboardUtils";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import { BiMoney } from "react-icons/bi";

const { Option } = Select;
const { RangePicker } = DatePicker;

const VirtualAccountDetails = () => {
  const { merchantId, accountId } = useParams<{
    merchantId: string;
    accountId: string;
  }>();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchText, setSearchText] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const dispatch = useDispatch();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(
    null,
  );
  const [transactionType, setTransactionType] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);
  const [transactionDrawerVisible, setTransactionDrawerVisible] =
    useState(false);

  const [appliedFilters, setAppliedFilters] = useState({
    search: "",
    transaction_type: undefined as "Credit" | "Debit" | undefined,
    status: undefined as string | undefined,
    fromDate: undefined as string | undefined,
    toDate: undefined as string | undefined,
    session_id: undefined as string | undefined,
  });

  const [sortConfig, setSortConfig] = useState({
    sortBy: undefined as string | undefined,
    sortOrder: "desc" as "asc" | "desc",
  });

  // Get customer data from state (passed from MerchantDetails) or fetch from API
  const customerFromState = location.state?.customer as Customer | undefined;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const merchantFromState = location.state?.merchant as any;

  // Fetch merchant details
  const { data: merchantResponse, isLoading: isMerchantLoading } =
    useGetCompaniesQuery(
      {
        parent_id: merchantId || "",
        page: 1,
        pageSize: 1,
      },
      {
        skip: !!merchantFromState || !merchantId,
      },
    );

  // Fetch customer details if not from state
  const { data: customersResponse, isLoading: isCustomerLoading } =
    useGetCustomersQuery(
      {
        parent_company_id: merchantId,
        page: 1,
        pageSize: 100,
      },
      {
        skip: !!customerFromState || !merchantId || !accountId,
      },
    );

  // Fetch transactions with filters
  const {
    data: transactionsResponse,
    isLoading: isTransactionsLoading,
    refetch: refetchTransactions,
  } = useGetTransactionsQuery({
    page: currentPage,
    pageSize: pageSize,
    customer_id: accountId,
    sortBy: sortConfig.sortBy,
    sortOrder: sortConfig.sortOrder,
    ...(appliedFilters.search && { search: appliedFilters.search }),
    ...(appliedFilters.transaction_type && {
      transaction_type: appliedFilters.transaction_type,
    }),
    ...(appliedFilters.status && { status: appliedFilters.status }),
    ...(appliedFilters.fromDate && { fromDate: appliedFilters.fromDate }),
    ...(appliedFilters.toDate && { toDate: appliedFilters.toDate }),
    ...(appliedFilters.session_id && { session_id: appliedFilters.session_id }),
  });

  // Extract data
  const customer =
    customerFromState ||
    customersResponse?.data.data.find((c) => c.id === accountId) ||
    null;

  const merchant =
    merchantFromState || merchantResponse?.data.data?.[0] || null;
  const transactions = transactionsResponse?.data.data || [];
  const totalTransactions = transactionsResponse?.data.total || 0;

  const loading =
    isMerchantLoading || isCustomerLoading || isTransactionsLoading;

  const getAccountStatusTag = (status: string) => {
    switch (status?.toLowerCase()) {
      case "active":
        return (
          <Tag icon={<CheckCircleOutlined />} color="success">
            Active
          </Tag>
        );
      case "inactive":
        return (
          <Tag icon={<ClockCircleOutlined />} color="warning">
            Inactive
          </Tag>
        );
      case "suspended":
        return (
          <Tag icon={<CloseCircleOutlined />} color="error">
            Suspended
          </Tag>
        );
      default:
        return <Tag color="default">{status || "Unknown"}</Tag>;
    }
  };

  const getTierTag = (tier: number) => {
    const tierColors = {
      1: "blue",
      2: "green",
      3: "purple",
      4: "orange",
      5: "red",
    };
    return (
      <Tag color={tierColors[tier as keyof typeof tierColors] || "default"}>
        Tier {tier}
      </Tag>
    );
  };

  const getTransactionStatusTag = (status: string) => {
    switch (status?.toLowerCase()) {
      case "completed":
      case "wallettreated":
        return <Tag color="green">Completed</Tag>;
      case "pending":
        return <Tag color="orange">Pending</Tag>;
      case "failed":
        return <Tag color="red">Failed</Tag>;
      default:
        return <Tag color="default">{status || "Unknown"}</Tag>;
    }
  };

  const getNotificationStatusTag = (status: string | undefined) => {
    let color = "default";
    if (status === "Sent") color = "green";
    if (status === "Pending") color = "gold";
    if (status === "Failed") color = "red";
    return <Tag color={color}>{status || "N/A"}</Tag>;
  };

  const handleCopyToClipboard = async (
    text: string,
    messageText: string = "Text",
  ) => {
    const success = await copyToClipboard(text);
    if (success) {
      message.success(`${messageText} copied to clipboard!`);
    } else {
      message.error(`Failed to copy ${messageText}`);
    }
  };

  const handleRefresh = () => {
    refetchTransactions();
    message.success("Transactions refreshed!");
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

  const fetchAllDataForExport = async () => {
    setIsExporting(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (dispatch as any)(
        api.endpoints.getTransactions.initiate({
          page: 1,
          pageSize: totalTransactions || 100,
          customer_id: accountId,
          sortBy: sortConfig.sortBy,
          sortOrder: sortConfig.sortOrder,
          ...(appliedFilters.search && { search: appliedFilters.search }),
          ...(appliedFilters.transaction_type && {
            transaction_type: appliedFilters.transaction_type,
          }),
          ...(appliedFilters.status && { status: appliedFilters.status }),
          ...(appliedFilters.fromDate && {
            fromDate: appliedFilters.fromDate,
          }),
          ...(appliedFilters.toDate && { toDate: appliedFilters.toDate }),
          ...(appliedFilters.session_id && {
            session_id: appliedFilters.session_id,
          }),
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

    const filename = `account_transactions_export_${dayjs().format("YYYY-MM-DD_HH-mm")}`;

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

  const applyFilters = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filters: any = {};

    if (searchText) {
      filters.search = searchText;
    }

    if (transactionType !== "all") {
      filters.transaction_type = transactionType as "Credit" | "Debit";
    }

    if (statusFilter !== "all") {
      // Map UI status to API status
      const statusMap: Record<string, string> = {
        completed: "walletTreated",
        pending: "pending",
        failed: "failed",
      };
      filters.status = statusMap[statusFilter] || statusFilter;
    }

    if (dateRange && dateRange[0] && dateRange[1]) {
      filters.fromDate = dateRange[0].format("YYYY-MM-DD");
      filters.toDate = dateRange[1].format("YYYY-MM-DD");
    }

    if (sessionId) {
      filters.session_id = sessionId;
    }

    setAppliedFilters(filters);
    setCurrentPage(1); // Reset to first page when applying new filters
    message.success("Filters applied!");
  };

  const resetFilters = () => {
    setSearchText("");
    setDateRange(null);
    setTransactionType("all");
    setStatusFilter("all");
    setSessionId("");
    setAppliedFilters({
      search: "",
      transaction_type: undefined,
      status: undefined,
      fromDate: undefined,
      toDate: undefined,
      session_id: undefined,
    });
    setCurrentPage(1);
    message.info("Filters cleared");
  };

  const viewTransactionDetails = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setTransactionDrawerVisible(true);
  };

  // Show filter badges
  const hasActiveFilters =
    appliedFilters.search ||
    appliedFilters.transaction_type ||
    appliedFilters.status ||
    appliedFilters.fromDate ||
    appliedFilters.session_id;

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
      render: (type) => (
        <Tag
          color={type === "Credit" ? "green" : "red"}
          className="font-medium"
        >
          {type}
        </Tag>
      ),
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
      sorter: true,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 120,
      render: (status) => getTransactionStatusTag(status),
    },
    {
      title: "Sender/Receiver",
      key: "parties",
      width: 200,
      render: (_, record) => (
        <div>
          <div className="text-xs text-gray-500">
            <span className="font-medium">From:</span>{" "}
            {record.originator_account_name || "N/A"}
          </div>
          <div className="text-xs text-gray-500">
            <span className="font-medium">To:</span>{" "}
            {record.beneficiary_account_name || "N/A"}
          </div>
        </div>
      ),
    },
    {
      title: "Account Numbers",
      key: "accounts",
      width: 180,
      render: (_, record) => (
        <div>
          <div className="text-xs">
            <span className="font-medium">From:</span>{" "}
            {record.originator_account_number || "N/A"}
          </div>
          <div className="text-xs">
            <span className="font-medium">To:</span>{" "}
            {record.beneficiary_account_number || "N/A"}
          </div>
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
              type="primary"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => viewTransactionDetails(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex justify-center items-center h-64">
          <Spin size="large" tip="Loading account details..." />
        </div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="p-6">
        <Card>
          <div className="text-center py-8">
            <p className="text-lg text-gray-600">Account not found</p>
            <Button
              type="primary"
              onClick={() => navigate(`/merchants/${merchantId}`)}
              className="mt-4"
            >
              Back to Merchant
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <Button
              type="text"
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate(`/merchants/${merchantId}`)}
              className="!p-0 hover:!underline mb-2 text-gray-600"
            >
              Back to {merchant?.parent_name || "Merchant"}
            </Button>
            <h1 className="text-2xl font-bold text-gray-900">
              {customer.first_name} {customer.last_name}
            </h1>
            <p className="text-gray-600">Virtual Account Details</p>
          </div>
          <Space>
            <Dropdown
              menu={{
                items: [
                  {
                    key: "excel",
                    label: "Export to Excel",
                    onClick: () => handleExport("excel"),
                  },
                  {
                    key: "csv",
                    label: "Export to CSV",
                    onClick: () => handleExport("csv"),
                  },
                ],
              }}
              trigger={["click"]}
              placement="bottomRight"
              disabled={totalTransactions === 0}
            >
              <Button icon={<ExportOutlined />} loading={isExporting}>
                Export <DownOutlined />
              </Button>
            </Dropdown>
            <Button
              icon={<ReloadOutlined />}
              onClick={handleRefresh}
              loading={isTransactionsLoading}
            >
              Refresh
            </Button>
          </Space>
        </div>

        {/* Account Stats */}
        <Row gutter={16} className="mb-6">
          <Col xs={24} sm={12}>
            <Card className="h-full w-full">
              <Statistic
                title="Account Balance"
                value={customer.balance || 0}
                precision={2}
                prefix="₦"
                valueStyle={{ color: "#065c28", fontSize: "24px", fontWeight: "bold" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card className="h-full w-full">
              <Statistic
                title="Total Transactions"
                value={totalTransactions}
                prefix={<BiMoney />}
                valueStyle={{ color: "#065c28", fontSize: "24px" }}
              />
            </Card>
          </Col>
        </Row>

        {/* Account Details */}
        <div className="mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-lg font-semibold">Account Information</h3>
              <p className="text-gray-500">
                Complete details of this virtual account
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Tooltip title="Copy all account details">
                <Button
                  icon={<CopyOutlined />}
                  size="small"
                  onClick={() =>
                    handleCopyToClipboard(
                      JSON.stringify(customer),
                      "Account details",
                    )
                  }
                >
                  Copy Details
                </Button>
              </Tooltip>
            </div>
          </div>

          <Descriptions column={{ xs: 1, sm: 2, md: 3 }} bordered size="small">
            <Descriptions.Item label="Account Number">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold">
                  {customer.account_number}
                </span>
                <Tooltip title="Copy account number">
                  <Button
                    type="text"
                    icon={<CopyOutlined />}
                    size="small"
                    onClick={() =>
                      handleCopyToClipboard(
                        customer.account_number,
                        "Account number",
                      )
                    }
                  />
                </Tooltip>
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="Merchant">
              <div className="flex items-center gap-2">
                <Avatar size="small" icon={<UserOutlined />} />
                <span>{merchant?.parent_name || "N/A"}</span>
              </div>
            </Descriptions.Item>

            <Descriptions.Item label="Customer Name">
              {customer.customer_Name}
            </Descriptions.Item>
            <Descriptions.Item label="Tier">
              {getTierTag(customer.tier)}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              {getAccountStatusTag(customer.status)}
            </Descriptions.Item>
            <Descriptions.Item label="Phone">
              {customer.phone_number}
            </Descriptions.Item>
            <Descriptions.Item label="Email">
              {customer.email || "N/A"}
            </Descriptions.Item>
            <Descriptions.Item label="Date of Birth">
              {customer.date_of_birth}
            </Descriptions.Item>
            <Descriptions.Item label="Created Date">
              {dayjs(customer.date_created).format("MMM DD, YYYY")}
            </Descriptions.Item>
            <Descriptions.Item label="Address">
              {customer.address}
            </Descriptions.Item>
            <Descriptions.Item label="Location">
              {customer.lga}, {customer.state}
            </Descriptions.Item>
            <Descriptions.Item label="Business Name">
              {customer.business_Name || "N/A"}
            </Descriptions.Item>
            <Descriptions.Item label="Agent">
              <Tag color={customer.isAgent ? "green" : "default"}>
                {customer.isAgent ? "Yes" : "No"}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Account Name">
              {customer.first_name} {customer.last_name}
            </Descriptions.Item>
            <Descriptions.Item label="Account Balance">
              <span className="font-bold text-[#065c28]">
                ₦{(customer.balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </Descriptions.Item>
          </Descriptions>
        </div>

        {/* Transactions Section */}
        <Card>
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
            <div>
              <h3 className="text-lg font-semibold">Transactions</h3>
              <p className="text-gray-500">All transactions for this account</p>
              {hasActiveFilters && (
                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="text-sm text-gray-500">Active filters:</span>
                  {appliedFilters.search && (
                    <Tag
                      color="#065c28"
                      closable
                      onClose={() => {
                        setSearchText("");
                        setAppliedFilters((prev) => ({ ...prev, search: "" }));
                      }}
                    >
                      Search: {appliedFilters.search}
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
                  {appliedFilters.fromDate && appliedFilters.toDate && (
                    <Tag
                      color="purple"
                      closable
                      onClose={() => {
                        setDateRange(null);
                        setAppliedFilters((prev) => ({
                          ...prev,
                          fromDate: undefined,
                          toDate: undefined,
                        }));
                      }}
                    >
                      Date: {appliedFilters.fromDate} to{" "}
                      {appliedFilters.toDate}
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
                          session_id: undefined,
                        }));
                      }}
                    >
                      Session ID: {appliedFilters.session_id}
                    </Tag>
                  )}
                </div>
              )}
            </div>
            <Space wrap className="w-full lg:w-auto">
              {/* <Search
                placeholder="Search transactions..."
                allowClear
                style={{ width: 250 }}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onSearch={applyFilters}
              /> */}
              <Select
                placeholder="Transaction Type"
                style={{ width: 140 }}
                value={transactionType}
                onChange={setTransactionType}
              >
                <Option value="all">All Types</Option>
                <Option value="Credit">Credit</Option>
                <Option value="Debit">Debit</Option>
              </Select>
              <Input
                placeholder="Session ID"
                style={{ width: 180 }}
                value={sessionId}
                onChange={(e) => setSessionId(e.target.value)}
                allowClear
              />
              <Select
                placeholder="Status"
                style={{ width: 140 }}
                value={statusFilter}
                onChange={setStatusFilter}
              >
                <Option value="failed">Failed</Option>
              </Select>
              <RangePicker
                value={dateRange}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                onCalendarChange={(dates: any) => {
                  setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs]);
                }}
                format="YYYY-MM-DD"
              />
              <Button
                icon={<FilterOutlined />}
                onClick={applyFilters}
                type="primary"
              >
                Apply Filters
              </Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={resetFilters}
                disabled={!hasActiveFilters}
              >
                Reset
              </Button>
            </Space>
          </div>

          {isTransactionsLoading ? (
            <div className="py-12">
              <Spin tip="Loading transactions..." />
            </div>
          ) : transactions.length === 0 ? (
            <Empty description="No transactions found">
              {hasActiveFilters && (
                <Button type="primary" onClick={resetFilters}>
                  Clear Filters
                </Button>
              )}
            </Empty>
          ) : (
            <>
              <div className="mb-4 text-sm text-gray-500">
                Showing {transactions.length} of {totalTransactions}{" "}
                transactions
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
                scroll={{ x: 1200 }}
              />
            </>
          )}
        </Card>
      </div>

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
              onClick={() =>
                handleCopyToClipboard(
                  JSON.stringify(selectedTransaction, null, 2),
                  "Transaction details",
                )
              }
            >
              Copy Details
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
                {selectedTransaction.transaction_type === "Credit" ? "+" : "-"}₦
                {selectedTransaction.amount.toLocaleString()}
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
              <Descriptions.Item label="Transaction Type">
                <Tag
                  color={
                    selectedTransaction.transaction_type === "Credit"
                      ? "green"
                      : "red"
                  }
                >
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
                      <span className="font-mono">
                        {selectedTransaction.originator_account_number}
                      </span>
                      <Button
                        type="text"
                        icon={<CopyOutlined />}
                        size="small"
                        onClick={() =>
                          handleCopyToClipboard(
                            selectedTransaction.originator_account_number,
                            "Sender account number",
                          )
                        }
                      />
                    </div>
                  ) : (
                    "N/A"
                  )}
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
                      <span className="font-mono">
                        {selectedTransaction.beneficiary_account_number}
                      </span>
                      <Button
                        type="text"
                        icon={<CopyOutlined />}
                        size="small"
                        onClick={() =>
                          handleCopyToClipboard(
                            selectedTransaction.beneficiary_account_number,
                            "Receiver account number",
                          )
                        }
                      />
                    </div>
                  ) : (
                    "N/A"
                  )}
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
                <Descriptions.Item label="Notification Status">
                  {getNotificationStatusTag(selectedTransaction.notificationStatus)}
                </Descriptions.Item>
                {/* <Descriptions.Item label="Category">
                  {selectedTransaction.category || "N/A"}
                </Descriptions.Item>
                <Descriptions.Item label="Channel">
                  {selectedTransaction.channel || "N/A"}
                </Descriptions.Item>
                <Descriptions.Item label="Payment Method">
                  {selectedTransaction.payment_method || "N/A"}
                </Descriptions.Item> */}
              </Descriptions>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default VirtualAccountDetails;
