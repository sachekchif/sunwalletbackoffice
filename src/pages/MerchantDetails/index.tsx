import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Card,
  Row,
  Col,
  Descriptions,
  Tag,
  Button,
  Space,
  Table,
  Tabs,
  Input,
  Tooltip,
  message,
  Avatar,
  Skeleton,
  Statistic,
  Empty,
  Select,
  Badge,
  Spin,
  DatePicker,
  Drawer,
  Divider,
  Form,
  Modal,
} from "antd";
import {
  ArrowLeftOutlined,
  CopyOutlined,
  EyeOutlined,
  UserOutlined,
  ReloadOutlined,
  SearchOutlined,
  ExportOutlined,
  BankOutlined,
  FilterOutlined,
  FileTextOutlined,
  DownloadOutlined,
  CalendarOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { FiUsers } from "react-icons/fi";
import {
  useGetCompaniesQuery,
  useGetCustomersQuery,
  useGetAllTransactionsQuery,
  useCreateAccountMutation,
  api,
} from "../../store/authApi";
import { useDispatch } from "react-redux";
import { exportToExcel, downloadReceipt } from "../../Utils/exportUtils";
import { copyToClipboard } from "../../Utils/clipboardUtils";
import dayjs from "dayjs";
import type { Customer, Transaction } from "../../store/authApi";
import type { ColumnsType } from "antd/es/table";

const { TabPane } = Tabs;
const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

interface TxnFilterState {
  status: string | undefined;
  transaction_type: "Credit" | "Debit" | undefined;
  originator_account_number: string;
  beneficiary_account_number: string;
  session_id: string;
  fromDate: string;
  toDate: string;
}

const MerchantDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // State for search parameters
  const [searchType, setSearchType] = useState<string>("account_number");
  const [searchValue, setSearchValue] = useState<string>("");
  const [activeTab, setActiveTab] = useState("virtual-accounts");
  // const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [txnCurrentPage, setTxnCurrentPage] = useState(1);
  const [txnPageSize, setTxnPageSize] = useState(10);

  // Txn filters
  const [txnStatusFilter, setTxnStatusFilter] = useState<string>("all");
  const [txnTypeFilter, setTxnTypeFilter] = useState<string>("all");
  const [txnSenderAccount, setTxnSenderAccount] = useState("");
  const [txnReceiverAccount, setTxnReceiverAccount] = useState("");
  const [txnSessionId, setTxnSessionId] = useState("");
  const [txnDateRange, setTxnDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>([
    dayjs().startOf("day"),
    dayjs().endOf("day"),
  ]);

  const [txnAppliedFilters, setTxnAppliedFilters] = useState<TxnFilterState>({
    status: undefined,
    transaction_type: undefined,
    originator_account_number: "",
    beneficiary_account_number: "",
    session_id: "",
    fromDate: dayjs().startOf("day").format("YYYY-MM-DD"),
    toDate: dayjs().endOf("day").format("YYYY-MM-DD"),
  });
  const [isExporting, setIsExporting] = useState(false);
  const [isTxnExporting, setIsTxnExporting] = useState(false);

  // Transaction Drawer States
  const [txnDrawerVisible, setTxnDrawerVisible] = useState(false);
  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);

  // Create Account States
  const [isCreateAccountModalVisible, setIsCreateAccountModalVisible] = useState(false);
  const [createAccountForm] = Form.useForm();
  const [createAccount, { isLoading: isCreatingAccount }] = useCreateAccountMutation();

  const dispatch = useDispatch();

  // State for search parameters to pass to API
  const [searchParams, setSearchParams] = useState<{
    account_number?: string;
    first_name?: string;
    last_name?: string;
    business_Name?: string;
  }>({});

  const [sortConfig, setSortConfig] = useState({
    sortBy: undefined as string | undefined,
    sortOrder: "desc" as "asc" | "desc",
  });

  // Get merchant details
  const {
    data: merchantResponse,
    isLoading: isMerchantLoading,
    error: merchantError,
    refetch: refetchMerchant,
  } = useGetCompaniesQuery(
    {
      parent_id: id || "",
      page: 1,
      pageSize: 1,
    },
    {
      skip: !id,
    },
  );

  // Get customers (virtual accounts) for this merchant with search parameters
  const {
    data: customersResponse,
    isLoading: isCustomersLoading,
    error: customersError,
    refetch: refetchCustomers,
  } = useGetCustomersQuery(
    {
      page: currentPage,
      pageSize: pageSize,
      parent_company_id: id,
      sortBy: sortConfig.sortBy,
      sortOrder: sortConfig.sortOrder,
      ...searchParams, // Spread the search parameters
    },
    {
      skip: !id,
    },
  );

  // Get all transactions for this merchant with parent_id
  const {
    data: transactionsResponse,
    isLoading: isTransactionsLoading,
    error: transactionsError,
    refetch: refetchTransactions,
  } = useGetAllTransactionsQuery(
    {
      page: txnCurrentPage,
      pageSize: txnPageSize,
      parent_id: id,
      fromDate: txnAppliedFilters.fromDate,
      toDate: txnAppliedFilters.toDate,
      ...(txnAppliedFilters.status && txnAppliedFilters.status !== "all" && { status: txnAppliedFilters.status }),
      ...(txnAppliedFilters.transaction_type && { transaction_type: txnAppliedFilters.transaction_type }),
      ...(txnAppliedFilters.originator_account_number && { originator_account_number: txnAppliedFilters.originator_account_number }),
      ...(txnAppliedFilters.beneficiary_account_number && { beneficiary_account_number: txnAppliedFilters.beneficiary_account_number }),
      ...(txnAppliedFilters.session_id && { session_id: txnAppliedFilters.session_id }),
    },
    {
      skip: !id,
    },
  );

  // Extract merchant from response
  const merchant = merchantResponse?.data?.data?.[0] || null;
  const customers = customersResponse?.data?.data || [];
  const totalCustomers = customersResponse?.data?.total || 0;
  const transactions = transactionsResponse?.data?.data || [];
  const totalTransactions = transactionsResponse?.data?.total || 0;

  // const getStatusTag = (status: string) => {
  //   switch (status?.toLowerCase()) {
  //     case "active":
  //       return (
  //         <Tag icon={<CheckCircleOutlined />} color="success">
  //           Active
  //         </Tag>
  //       );
  //     case "pending":
  //     case "inactive":
  //       return (
  //         <Tag icon={<ClockCircleOutlined />} color="warning">
  //           {status?.charAt(0).toUpperCase() + status?.slice(1)}
  //         </Tag>
  //       );
  //     case "suspended":
  //       return (
  //         <Tag icon={<CloseCircleOutlined />} color="error">
  //           Suspended
  //         </Tag>
  //       );
  //     default:
  //       return <Tag color="default">{status || "Unknown"}</Tag>;
  //   }
  // };

  const getAccountStatusTag = (status: string) => {
    switch (status?.toLowerCase()) {
      case "active":
        return <Tag color="green">Active</Tag>;
      case "inactive":
        return <Tag color="gray">Inactive</Tag>;
      case "suspended":
        return <Tag color="red">Suspended</Tag>;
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
    refetchMerchant();
    refetchCustomers();
    refetchTransactions();
    setSearchValue("");
    setSearchParams({});
    message.success("Data refreshed!");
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

  const handleViewCustomerDetails = (customer: Customer) => {
    // Navigate to customer details page
    navigate(`/merchants/${id}/accounts/${customer.id}`, {
      state: {
        customer,
        merchant,
      },
    });
  };

  const handleCreateAccount = async () => {
    try {
      const values = await createAccountForm.validateFields();
      const dobRaw = values.dateOfBirth;
      const dobParsed = dobRaw ? dayjs(dobRaw) : null;

      if (!dobParsed || !dobParsed.isValid()) {
        createAccountForm.setFields([
          { name: "dateOfBirth", errors: ["Please enter a valid date of birth"] },
        ]);
        return;
      }

      const dob = dobParsed.format("DD-MM-YYYY");

      const response = await createAccount({
        phoneNumber: values.phoneNumber,
        firstName: values.firstName,
        lastName: values.lastName,
        middleName: values.middleName || "",
        dateOfBirth: dob,
        lga: values.lga,
        street: values.street,
        state: values.state,
        email: values.email,
        bvn: values.bvn,
        businessName: values.businessName || "",
        parentId: id || "", // Auto-populate parent ID from route
      }).unwrap();

      if (
        response.statusCode === "00" ||
        response.statusCode === "0" ||
        response.statusCode === "200"
      ) {
        message.success(
          response.statusMessage || "Account created successfully!"
        );
        setIsCreateAccountModalVisible(false);
        createAccountForm.resetFields();
        refetchCustomers();
      } else {
        message.error(response.statusMessage || "Failed to create account");
      }
    } catch (err: unknown) {
      const error = err as { data?: { statusMessage?: string } };
      message.error(
        error?.data?.statusMessage || "An error occurred while creating account"
      );
    }
  };

  const handleSearch = () => {
    if (!searchValue.trim()) {
      // Clear search if input is empty
      setSearchParams({});
      setCurrentPage(1);
      return;
    }

    // Set search parameters based on selected type
    const params: {
      account_number?: string;
      first_name?: string;
      last_name?: string;
      business_Name?: string;
    } = {};

    switch (searchType) {
      case "account_number":
        params.account_number = searchValue.trim();
        break;
      case "first_name":
        params.first_name = searchValue.trim();
        break;
      case "last_name":
        params.last_name = searchValue.trim();
        break;
      case "business_name":
        params.business_Name = searchValue.trim();
        break;
      default:
        params.account_number = searchValue.trim();
    }

    setSearchParams(params);
    setCurrentPage(1); // Reset to first page when searching
  };

  const clearSearch = () => {
    setSearchValue("");
    setSearchParams({});
    setCurrentPage(1);
    message.info("Search cleared");
  };

  // Check if search is active
  const isSearchActive = Object.keys(searchParams).length > 0;

  const fetchAllDataForExport = async () => {
    setIsExporting(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (dispatch as any)(
        api.endpoints.getCustomers.initiate({
          page: 1,
          pageSize: totalCustomers || 100,
          parent_company_id: id,
          sortBy: sortConfig.sortBy,
          sortOrder: sortConfig.sortOrder,
          ...searchParams,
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

    const filename = `virtual_accounts_export_${dayjs().format("YYYY-MM-DD_HH-mm")}`;

    const excelData = data.map((item: Customer) => ({
      "Account Number": item.account_number,
      "Customer Name": `${item.first_name} ${item.last_name}`,
      Phone: item.phone_number,
      Tier: `Tier ${item.tier}`,
      Status: item.status,
      Created: dayjs(item.date_created).format("MMM DD, YYYY"),
    }));
    await exportToExcel(excelData, filename);
    message.success("Export successful");
  };

  const fetchAllTxnsForExport = async () => {
    setIsTxnExporting(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (dispatch as any)(
        api.endpoints.getAllTransactions.initiate({
          page: 1,
          pageSize: totalTransactions || 1000,
          parent_id: id,
          fromDate: txnAppliedFilters.fromDate,
          toDate: txnAppliedFilters.toDate,
          ...(txnAppliedFilters.status &&
            txnAppliedFilters.status !== "all" && {
            status: txnAppliedFilters.status,
          }),
          ...(txnAppliedFilters.transaction_type && {
            transaction_type: txnAppliedFilters.transaction_type,
          }),
          ...(txnAppliedFilters.originator_account_number && {
            originator_account_number: txnAppliedFilters.originator_account_number,
          }),
          ...(txnAppliedFilters.beneficiary_account_number && {
            beneficiary_account_number: txnAppliedFilters.beneficiary_account_number,
          }),
          ...(txnAppliedFilters.session_id && {
            session_id: txnAppliedFilters.session_id,
          }),
        }),
      ).unwrap();

      return result?.data?.data || [];
    } catch (err) {
      console.error("Txn export failed:", err);
      message.error("Failed to fetch transaction data for export");
      return [];
    } finally {
      setIsTxnExporting(false);
    }
  };

  const handleTxnExport = async () => {
    const data = await fetchAllTxnsForExport();
    if (data.length === 0) {
      message.warning("No transaction data available to export");
      return;
    }

    const filename = `transactions_export_${dayjs().format("YYYY-MM-DD_HH-mm")}`;

    const excelData = data.map((item: Transaction) => ({
      "Date & Time": dayjs(item.date_created_time).format("MMM DD, YYYY hh:mm A"),
      "Transaction ID": item.transaction_id,
      Reference: item.reference || "N/A",
      Type: item.transaction_type,
      Amount: item.amount,
      Status: item.status,
      "Sender Name": item.originator_account_name,
      "Sender Account": item.originator_account_number,
      "Receiver Name": item.beneficiary_account_name,
      "Receiver Account": item.beneficiary_account_number,
      Narration: item.narration || "N/A",
      "Session ID": item.sessionId || "N/A",
    }));
    await exportToExcel(excelData, filename);
    message.success("Transactions exported successfully");
  };

  // Virtual Accounts columns (using customers data)
  const virtualAccountColumns: ColumnsType<Customer> = [
    {
      title: "Account Number",
      dataIndex: "account_number",
      key: "account_number",
      width: 160,
      render: (text: string) => (
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm">{text}</span>
          <Tooltip title="Copy account number">
            <Button
              type="text"
              icon={<CopyOutlined />}
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                handleCopyToClipboard(text, "Account number");
              }}
            />
          </Tooltip>
        </div>
      ),
    },
    {
      title: "Customer Name",
      key: "name",
      width: 200,
      render: (_: unknown, record: Customer) => (
        <div>
          <div className="font-medium">
            {record.first_name} {record.last_name}
          </div>
          {record.middle_name && (
            <div className="text-xs text-gray-500">{record.middle_name}</div>
          )}
          {record.business_Name && (
            <div className="text-xs text-[#065c28]">{record.business_Name}</div>
          )}
        </div>
      ),
    },
    {
      title: "Phone",
      dataIndex: "phone_number",
      key: "phone_number",
      width: 130,
    },
    {
      title: "Tier",
      dataIndex: "tier",
      key: "tier",
      width: 80,
      render: (tier) => getTierTag(tier),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (status) => getAccountStatusTag(status),
    },
    {
      title: "Balance",
      dataIndex: "balance",
      key: "balance",
      width: 130,
      render: (balance) => (
        <div className="font-bold text-[#065c28]">
          ₦{(balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
      ),
      sorter: (a, b) => (a.balance || 0) - (b.balance || 0),
    },
    {
      title: "Created",
      dataIndex: "date_created",
      key: "date_created",
      width: 120,
      render: (date) => dayjs(date).format("MMM DD, YYYY"),
      sorter: true,
    },
    {
      title: "Actions",
      key: "actions",
      width: 120,
      render: (_, record) => (
        <Space>
          <Tooltip title="View Account Details">
            <Button
              type="primary"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => handleViewCustomerDetails(record)}
            >
              View Details
            </Button>
          </Tooltip>
        </Space>
      ),
    },
  ];

  const handleViewTxn = (transaction: Transaction) => {
    setSelectedTxn(transaction);
    setTxnDrawerVisible(true);
  };

  const handleTxnTableChange = (pagination: any) => {
    setTxnCurrentPage(pagination.current);
    setTxnPageSize(pagination.pageSize);
  };

  const applyTxnFilters = () => {
    let finalStatus = txnStatusFilter !== "all" ? txnStatusFilter : undefined;
    if (txnTypeFilter === "Debit" && txnStatusFilter === "walletTreated") {
      finalStatus = "successful";
    }

    setTxnAppliedFilters({
      status: finalStatus,
      transaction_type:
        txnTypeFilter !== "all" ? (txnTypeFilter as "Credit" | "Debit") : undefined,
      originator_account_number: txnSenderAccount,
      beneficiary_account_number: txnReceiverAccount,
      session_id: txnSessionId,
      fromDate: txnDateRange?.[0]
        ? txnDateRange[0].format("YYYY-MM-DD")
        : dayjs().startOf("day").format("YYYY-MM-DD"),
      toDate: txnDateRange?.[1]
        ? txnDateRange[1].format("YYYY-MM-DD")
        : dayjs().endOf("day").format("YYYY-MM-DD"),
    });
    setTxnCurrentPage(1);
    message.success("Filters applied!");
  };

  const resetTxnFilters = () => {
    setTxnStatusFilter("all");
    setTxnTypeFilter("all");
    setTxnSenderAccount("");
    setTxnReceiverAccount("");
    setTxnSessionId("");
    setTxnDateRange([dayjs().startOf("day"), dayjs().endOf("day")]);

    setTxnAppliedFilters({
      status: undefined,
      transaction_type: undefined,
      originator_account_number: "",
      beneficiary_account_number: "",
      session_id: "",
      fromDate: dayjs().startOf("day").format("YYYY-MM-DD"),
      toDate: dayjs().endOf("day").format("YYYY-MM-DD"),
    });
    setTxnCurrentPage(1);
    message.info("All filters cleared");
  };

  const hasActiveTxnFilters =
    txnAppliedFilters.status ||
    txnAppliedFilters.transaction_type ||
    txnAppliedFilters.originator_account_number ||
    txnAppliedFilters.beneficiary_account_number ||
    txnAppliedFilters.session_id ||
    txnAppliedFilters.fromDate !== dayjs().startOf("day").format("YYYY-MM-DD") ||
    txnAppliedFilters.toDate !== dayjs().endOf("day").format("YYYY-MM-DD");

  const getTransactionStatusTag = (status: string) => {
    const normalizedStatus = status?.toLowerCase();
    switch (normalizedStatus) {
      case "completed":
      case "successful":
      case "wallettreated":
      case "walletcompleted":
      case "operation successful":
        return <Tag color="green">{status}</Tag>;
      case "pending":
        return <Tag color="orange">Pending</Tag>;
      case "failed":
        return <Tag color="red">Failed</Tag>;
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

  const transactionColumns: ColumnsType<Transaction> = [
    {
      title: "Date & Time",
      dataIndex: "date_created_time",
      key: "date_created_time",
      width: 140,
      render: (date) => dayjs(date).format("MMM DD, YYYY hh:mm A"),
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
            onClick={(e) => {
              e.stopPropagation();
              handleCopyToClipboard(text, "Transaction ID");
            }}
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
        <div
          className={`font-bold ${record.transaction_type === "Credit" ? "text-green-600" : "text-red-600"}`}
        >
          {record.transaction_type === "Credit" ? "+" : "-"}₦
          {amount.toLocaleString()}
        </div>
      ),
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
            {record.originator_account_number}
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
            {record.beneficiary_account_number}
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
              type="text"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => handleViewTxn(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  if (isMerchantLoading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <Skeleton active paragraph={{ rows: 3 }} />
        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    );
  }

  if (merchantError || !merchant) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <Card>
          <div className="text-center py-8">
            <p className="text-lg text-red-600">Merchant not found</p>
            <Button
              type="primary"
              onClick={() => navigate("/")}
              className="mt-4"
            >
              Back to Dashboard
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate("/")}
            className="mb-2 !p-0 hover:!underline text-gray-600"
          >
            Back to Dashboard
          </Button>
          <div className="flex items-center gap-4">
            <Avatar
              size={64}
              icon={<UserOutlined />}
              className="bg-green-50 text-[#065c28]"
            />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {merchant.parent_name}
              </h1>
              <div className="flex items-center gap-3 mt-1">
                <Tag color="#065c28">
                  {merchant.isAgent ? "Agent" : "Merchant"}
                </Tag>
                {merchant.collections_Account && (
                  <Tag color="purple">
                    Collections: {merchant.collections_Account}
                  </Tag>
                )}
              </div>
            </div>
          </div>
        </div>
        <Space>
          <Button
            icon={<ReloadOutlined />}
            onClick={handleRefresh}
            loading={isMerchantLoading || isCustomersLoading}
          >
            Refresh
          </Button>
        </Space>
      </div>

      {/* Stats */}
      <Row gutter={16} className="mb-6">
        <Col span={24}>
          <Card className="h-full w-full">
            <Statistic
              title="Total Accounts"
              value={totalCustomers}
              prefix={<FiUsers />}
              valueStyle={{ color: "#065c28", fontSize: "24px" }}
            />
            <div className="mt-2 text-sm text-gray-500">
              Active: {customers.filter((c) => c.status === "active").length}
              {isSearchActive && (
                <Tag color="#065c28" className="ml-2">
                  Filtered
                </Tag>
              )}
            </div>
          </Card>
        </Col>
      </Row>

      {/* Main Tabs */}
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        tabBarStyle={{ marginBottom: 16 }}
      >
        {/* Virtual Accounts Tab (Customers) */}
        <TabPane
          tab={
            <span className="flex items-center gap-2">
              <BankOutlined /> Virtual Accounts
              <Badge
                count={totalCustomers}
                showZero
                style={{ backgroundColor: "#065c28" }}
              />
            </span>
          }
          key="virtual-accounts"
        >
          <Card>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  All Virtual Accounts
                </h3>
                <p className="text-gray-600">
                  Manage and view all virtual accounts for this merchant
                </p>
                {isSearchActive && (
                  <div className="mt-2">
                    <span className="text-sm text-gray-500 mr-2">
                      Active search:
                    </span>
                    {Object.entries(searchParams).map(([key, value]) => (
                      <Tag
                        key={key}
                        color="#065c28"
                        closable
                        onClose={clearSearch}
                        className="mr-2"
                      >
                        {key.replace("_", " ")}: {value}
                      </Tag>
                    ))}
                    <Button
                      type="link"
                      size="small"
                      onClick={clearSearch}
                      className="text-xs"
                    >
                      Clear All
                    </Button>
                  </div>
                )}
              </div>
              <div className="flex  gap-2">
                <Space.Compact className="w-full md:w-auto">
                  <Select
                    value={searchType}
                    onChange={setSearchType}
                    style={{ width: 150 }}
                  >
                    <Option value="account_number">Account Number</Option>
                    <Option value="first_name">First Name</Option>
                    <Option value="last_name">Last Name</Option>
                    <Option value="business_name">Business Name</Option>
                  </Select>
                  <Search
                    placeholder={`Search by ${searchType.replace("_", " ")}...`}
                    allowClear
                    style={{ width: 250 }}
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    onSearch={handleSearch}
                    loading={isCustomersLoading}
                    enterButton={<SearchOutlined />}
                  />
                </Space.Compact>
                <Button
                  icon={<ExportOutlined />}
                  onClick={handleExport}
                  loading={isExporting}
                >
                  Export
                </Button>
                <Button
                  icon={<PlusOutlined />}
                  type="primary"
                  onClick={() => setIsCreateAccountModalVisible(true)}
                  style={{ backgroundColor: "#065c28", borderColor: "#065c28" }}
                >
                  Create Account
                </Button>
              </div>
            </div>

            {isCustomersLoading ? (
              <div className="py-12">
                <Spin tip="Loading virtual accounts..." />
              </div>
            ) : customersError ? (
              <div className="py-12 text-center">
                <Empty description="Failed to load virtual accounts" />
                <Button
                  onClick={handleRefresh}
                  className="mt-4"
                  icon={<ReloadOutlined />}
                >
                  Retry
                </Button>
              </div>
            ) : customers.length === 0 ? (
              <div className="py-12 text-center">
                <Empty
                  description={
                    isSearchActive
                      ? `No accounts found for the search criteria`
                      : "No virtual accounts found"
                  }
                >
                  {isSearchActive && (
                    <Button type="primary" onClick={clearSearch}>
                      Clear Search
                    </Button>
                  )}
                </Empty>
              </div>
            ) : (
              <Table
                columns={virtualAccountColumns}
                dataSource={customers}
                pagination={{
                  current: currentPage,
                  pageSize: pageSize,
                  total: totalCustomers,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total, range) =>
                    `${range[0]}-${range[1]} of ${total} accounts`,
                }}
                onChange={handleTableChange}
                scroll={{ x: 1100 }}
                size="middle"
                rowKey="id"
                onRow={(record) => ({
                  onClick: () => {
                    handleViewCustomerDetails(record);
                  },
                  style: { cursor: "pointer" },
                })}
              />
            )}
          </Card>
        </TabPane>

        {/* All Transactions Tab */}
        <TabPane
          tab={
            <span className="flex items-center gap-2">
              <BankOutlined /> Today's Transactions
              <Badge
                count={totalTransactions}
                showZero
                style={{ backgroundColor: "#065c28" }}
              />
            </span>
          }
          key="all-transactions"
        >
          <Card>
            <div className="mb-6">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Today's Transactions
                  </h3>
                  <p className="text-gray-600">
                    {hasActiveTxnFilters
                      ? "Filtered transactions"
                      : "Transactions for today"}
                    {hasActiveTxnFilters && (
                      <Button
                        type="link"
                        size="small"
                        onClick={resetTxnFilters}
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
                    onClick={applyTxnFilters}
                    type="primary"
                  >
                    Apply Filters
                  </Button>
                  <Button onClick={resetTxnFilters} disabled={!hasActiveTxnFilters}>
                    Reset
                  </Button>
                  <Button
                    icon={<ExportOutlined />}
                    onClick={handleTxnExport}
                    loading={isTxnExporting}
                  >
                    Export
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
                    value={txnStatusFilter}
                    onChange={setTxnStatusFilter}
                    style={{ width: "100%" }}
                    placeholder="Select status"
                  >
                    <Option value="all">All Status</Option>
                    {txnTypeFilter === "Debit" ? (
                      <Option value="walletTreated">Completed</Option>
                    ) : txnTypeFilter === "Credit" ? (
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
                    value={txnTypeFilter}
                    onChange={setTxnTypeFilter}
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
                    value={txnDateRange}
                    onChange={(dates) =>
                      setTxnDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs] | null)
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
                    value={txnSessionId}
                    onChange={(e) => setTxnSessionId(e.target.value)}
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
                      value={txnSenderAccount}
                      onChange={(e) => setTxnSenderAccount(e.target.value)}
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
                      value={txnReceiverAccount}
                      onChange={(e) => setTxnReceiverAccount(e.target.value)}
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
            {hasActiveTxnFilters && (
              <div className="mb-4 p-3 bg-green-50 rounded-lg">
                <div className="flex flex-wrap gap-2 items-center">
                  <span className="text-sm font-medium text-[#065c28]">
                    Active Filters:
                  </span>
                  {txnAppliedFilters.status && (
                    <Tag
                      color="orange"
                      closable
                      onClose={() => {
                        setTxnStatusFilter("all");
                        setTxnAppliedFilters((prev) => ({
                          ...prev,
                          status: undefined,
                        }));
                      }}
                    >
                      Status: {txnAppliedFilters.status}
                    </Tag>
                  )}
                  {txnAppliedFilters.transaction_type && (
                    <Tag
                      color="green"
                      closable
                      onClose={() => {
                        setTxnTypeFilter("all");
                        setTxnAppliedFilters((prev) => ({
                          ...prev,
                          transaction_type: undefined,
                        }));
                      }}
                    >
                      Type: {txnAppliedFilters.transaction_type}
                    </Tag>
                  )}
                  {txnAppliedFilters.originator_account_number && (
                    <Tag
                      color="purple"
                      closable
                      onClose={() => {
                        setTxnSenderAccount("");
                        setTxnAppliedFilters((prev) => ({
                          ...prev,
                          originator_account_number: "",
                        }));
                      }}
                    >
                      Sender: {txnAppliedFilters.originator_account_number}
                    </Tag>
                  )}
                  {txnAppliedFilters.beneficiary_account_number && (
                    <Tag
                      color="magenta"
                      closable
                      onClose={() => {
                        setTxnReceiverAccount("");
                        setTxnAppliedFilters((prev) => ({
                          ...prev,
                          beneficiary_account_number: "",
                        }));
                      }}
                    >
                      Receiver: {txnAppliedFilters.beneficiary_account_number}
                    </Tag>
                  )}
                  {txnAppliedFilters.session_id && (
                    <Tag
                      color="cyan"
                      closable
                      onClose={() => {
                        setTxnSessionId("");
                        setTxnAppliedFilters((prev) => ({
                          ...prev,
                          session_id: "",
                        }));
                      }}
                    >
                      Session ID: {txnAppliedFilters.session_id}
                    </Tag>
                  )}
                  {(txnAppliedFilters.fromDate !==
                    dayjs().startOf("day").format("YYYY-MM-DD") ||
                    txnAppliedFilters.toDate !==
                    dayjs().endOf("day").format("YYYY-MM-DD")) && (
                      <Tag
                        color="blue"
                        closable
                        onClose={() => {
                          const today = [
                            dayjs().startOf("day"),
                            dayjs().endOf("day"),
                          ];
                          setTxnDateRange(today as [dayjs.Dayjs, dayjs.Dayjs] | null);
                          setTxnAppliedFilters((prev) => ({
                            ...prev,
                            fromDate: today[0].format("YYYY-MM-DD"),
                            toDate: today[1].format("YYYY-MM-DD"),
                          }));
                        }}
                      >
                        Date: {dayjs(txnAppliedFilters.fromDate).format("MMM DD")} -{" "}
                        {dayjs(txnAppliedFilters.toDate).format("MMM DD")}
                      </Tag>
                    )}
                </div>
              </div>
            )}

            {isTransactionsLoading ? (
              <div className="py-12">
                <Spin tip="Loading transactions..." />
              </div>
            ) : transactionsError ? (
              <div className="py-12 text-center">
                <Empty description="Failed to load transactions" />
                <Button
                  onClick={handleRefresh}
                  className="mt-4"
                  icon={<ReloadOutlined />}
                >
                  Retry
                </Button>
              </div>
            ) : transactions.length === 0 ? (
              <div className="py-12 text-center">
                <Empty description="No transactions found" />
              </div>
            ) : (
              <Table
                columns={transactionColumns}
                dataSource={transactions}
                pagination={{
                  current: txnCurrentPage,
                  pageSize: txnPageSize,
                  total: totalTransactions,
                  showSizeChanger: true,
                  showQuickJumper: true,
                }}
                onChange={handleTxnTableChange}
                scroll={{ x: 1000 }}
                size="middle"
                rowKey="id"
              />
            )}
          </Card>
        </TabPane>

        {/* Merchant Information Tab */}
        <TabPane
          tab={
            <span>
              <UserOutlined /> Merchant Information
            </span>
          }
          key="merchant-info"
        >
          <Row gutter={16}>
            <Col span={24}>
              <Card className="mb-4">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Merchant Details
                  </h3>
                  <p className="text-gray-600">
                    Detailed information about this merchant
                  </p>
                </div>

                <Descriptions
                  title="Company Details"
                  column={2}
                  bordered
                  size="middle"
                  className="mb-6"
                >
                  <Descriptions.Item label="Merchant Name" span={2}>
                    <strong>{merchant.parent_name}</strong>
                  </Descriptions.Item>
                  <Descriptions.Item label="Merchant ID">
                    {merchant.id}
                  </Descriptions.Item>
                  <Descriptions.Item label="Parent ID">
                    {merchant.parent_id}
                  </Descriptions.Item>
                  <Descriptions.Item label="Type">
                    <Tag color="#065c28">
                      {merchant.isAgent ? "Agent" : "Merchant"}
                    </Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="Collections Account">
                    {merchant.collections_Account || "N/A"}
                  </Descriptions.Item>
                  <Descriptions.Item label="Total Accounts">
                    {totalCustomers}
                  </Descriptions.Item>
                </Descriptions>
              </Card>
            </Col>
          </Row>
        </TabPane>
      </Tabs>

      {/* Transaction Details Drawer */}
      <Drawer
        title="Transaction Details"
        placement="right"
        width={600}
        onClose={() => setTxnDrawerVisible(false)}
        open={txnDrawerVisible}
        extra={
          <Space>
            <Button
              icon={<DownloadOutlined />}
              onClick={() => downloadReceipt(selectedTxn, "transaction")}
            >
              Download Receipt
            </Button>
            <Button type="primary" onClick={() => setTxnDrawerVisible(false)}>
              Close
            </Button>
          </Space>
        }
      >
        {selectedTxn && (
          <div className="space-y-6">
            {/* Transaction Header */}
            <div className="text-center">
              <div
                className={`text-3xl font-bold ${selectedTxn.transaction_type === "Credit" ? "text-green-600" : "text-red-600"}`}
              >
                {selectedTxn.transaction_type === "Credit" ? "+" : "-"}₦
                {selectedTxn.amount.toLocaleString()}
              </div>
              <div className="mt-2 text-sm">
                <Tag
                  color={
                    selectedTxn.status?.toLowerCase() === "completed" ||
                      selectedTxn.status?.toLowerCase() === "successful" ||
                      selectedTxn.status?.toLowerCase() === "wallettreated"
                      ? "green"
                      : "orange"
                  }
                >
                  {selectedTxn.status}
                </Tag>
              </div>
              <p className="text-gray-500 mt-2">{selectedTxn.narration}</p>
            </div>

            <Divider />

            {/* Main Details */}
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Transaction ID">
                <div className="flex items-center justify-between">
                  <span className="font-mono">{selectedTxn.transaction_id}</span>
                  <Button
                    type="text"
                    icon={<CopyOutlined />}
                    size="small"
                    onClick={() =>
                      handleCopyToClipboard(
                        selectedTxn.transaction_id,
                        "Transaction ID",
                      )
                    }
                  />
                </div>
              </Descriptions.Item>
              <Descriptions.Item label="Session ID">
                <div className="flex items-center justify-between">
                  <span className="font-mono">{selectedTxn.sessionId}</span>
                  <Button
                    type="text"
                    icon={<CopyOutlined />}
                    size="small"
                    onClick={() =>
                      handleCopyToClipboard(
                        selectedTxn.sessionId,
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
                    {dayjs(selectedTxn.date_created_time).format(
                      "MMMM DD, YYYY hh:mm A",
                    )}
                  </span>
                </div>
              </Descriptions.Item>
              <Descriptions.Item label="Type">
                <Tag
                  color={selectedTxn.transaction_type === "Credit" ? "green" : "red"}
                >
                  {selectedTxn.transaction_type}
                </Tag>
              </Descriptions.Item>
            </Descriptions>

            <Divider />

            {/* Sender & Receiver Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                  <UserOutlined /> SENDER
                </div>
                <div className="font-semibold text-sm">
                  {selectedTxn.originator_account_name || "Unknown Sender"}
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  {selectedTxn.originator_account_number || "N/A"}
                </div>
                <div className="text-xs text-gray-400">
                  {selectedTxn.originator_bank_name || selectedTxn.originator_bank || "N/A"}
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                  <UserOutlined /> RECEIVER
                </div>
                <div className="font-semibold text-sm">
                  {selectedTxn.beneficiary_account_name || "Unknown Receiver"}
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  {selectedTxn.beneficiary_account_number || "N/A"}
                </div>
                <div className="text-xs text-gray-400">
                  {selectedTxn.beneficiary_bank_name || selectedTxn.beneficiary_bank || "N/A"}
                </div>
              </div>
            </div>

            <Divider />

            {/* Additional Info */}
            <Descriptions title="Additional Info" column={1} size="small" bordered>
              <Descriptions.Item label="Narration">
                {selectedTxn.narration}
              </Descriptions.Item>
              <Descriptions.Item label="Reference">
                {selectedTxn.reference || selectedTxn.transaction_id}
              </Descriptions.Item>
              <Descriptions.Item label="Fee">₦0.00</Descriptions.Item>
              <Descriptions.Item label="VAT">₦0.00</Descriptions.Item>
              <Descriptions.Item label="Category">
                {selectedTxn.activityType || "N/A"}
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Drawer>

      {/* Create Account Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            <PlusOutlined className="text-[#065c28]" />
            <span>Create Virtual Account</span>
          </div>
        }
        open={isCreateAccountModalVisible}
        onCancel={() => {
          setIsCreateAccountModalVisible(false);
          createAccountForm.resetFields();
        }}
        styles={{
          body: {
            maxHeight: "60vh",
            overflowY: "auto",
            paddingRight: 8,
          },
        }}
        footer={[
          <Button
            key="cancel"
            onClick={() => {
              setIsCreateAccountModalVisible(false);
              createAccountForm.resetFields();
            }}
          >
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={isCreatingAccount}
            onClick={handleCreateAccount}
            style={{ backgroundColor: "#065c28", borderColor: "#065c28" }}
          >
            Create Account
          </Button>,
        ]}
        width={700}
      >
        <Form
          form={createAccountForm}
          layout="vertical"
          requiredMark="optional"
        >
          <div className="grid grid-cols-2 gap-x-4">
            <Form.Item
              name="firstName"
              label="First Name"
              rules={[{ required: true, message: "First name is required" }]}
            >
              <Input placeholder="Enter first name" />
            </Form.Item>
            <Form.Item
              name="lastName"
              label="Last Name"
              rules={[{ required: true, message: "Last name is required" }]}
            >
              <Input placeholder="Enter last name" />
            </Form.Item>
            <Form.Item name="middleName" label="Middle Name">
              <Input placeholder="Enter middle name (optional)" />
            </Form.Item>
            <Form.Item
              name="phoneNumber"
              label="Phone Number"
              rules={[{ required: true, message: "Phone number is required" }]}
            >
              <Input placeholder="e.g. 08012345678" />
            </Form.Item>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: "Email is required" },
                { type: "email", message: "Enter a valid email" },
              ]}
            >
              <Input placeholder="Enter email address" />
            </Form.Item>
            <Form.Item
              name="dateOfBirth"
              label="Date of Birth"
              rules={[{ required: true, message: "Date of birth is required" }]}
            >
              <DatePicker
                style={{ width: "100%" }}
                placeholder="Select date of birth"
                format="DD-MM-YYYY"
                inputReadOnly
                disabledDate={(d) => d && d.isAfter(dayjs().subtract(1, "year"))}
              />
            </Form.Item>
            <Form.Item
              name="bvn"
              label="BVN"
              rules={[{ required: true, message: "BVN is required" }]}
            >
              <Input placeholder="Enter BVN (11 digits)" maxLength={11} />
            </Form.Item>
            <Form.Item
              name="state"
              label="State"
              rules={[{ required: true, message: "State is required" }]}
            >
              <Select placeholder="Select state" showSearch>
                {[
                  "Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa",
                  "Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti",
                  "Enugu","FCT","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina",
                  "Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo",
                  "Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara",
                ].map((s) => (
                  <Option key={s} value={s}>{s}</Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="lga"
              label="LGA"
              rules={[{ required: true, message: "LGA is required" }]}
            >
              <Input placeholder="Enter local government area" />
            </Form.Item>
            <Form.Item
              name="street"
              label="Street"
              rules={[{ required: true, message: "Street is required" }]}
              className="col-span-2"
            >
              <Input placeholder="Enter street address" />
            </Form.Item>
            <Form.Item name="businessName" label="Business Name">
              <Input placeholder="Enter business name (optional)" />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default MerchantDetails;
