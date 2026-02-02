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
  Spin,
  Empty,
  Select,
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
} from "@ant-design/icons";
import { FiUsers } from "react-icons/fi";
import {
  useGetCompaniesQuery,
  useGetCustomersQuery,
  api,
} from "../../store/authApi";
import { useDispatch } from "react-redux";
import { exportToExcel } from "../../Utils/exportUtils";
import { copyToClipboard } from "../../Utils/clipboardUtils";
import dayjs from "dayjs";
import type { Customer } from "../../store/authApi";
import type { ColumnsType } from "antd/es/table";

const { TabPane } = Tabs;
const { Search } = Input;
const { Option } = Select;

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
  const [isExporting, setIsExporting] = useState(false);
  const dispatch = useDispatch();

  // State for search parameters to pass to API
  const [searchParams, setSearchParams] = useState<{
    account_number?: string;
    first_name?: string;
    last_name?: string;
  }>({});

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
      sortOrder: "desc",
      ...searchParams, // Spread the search parameters
    },
    {
      skip: !id,
    },
  );

  // Extract merchant from response
  const merchant = merchantResponse?.data?.data?.[0] || null;
  const customers = customersResponse?.data?.data || [];
  const totalCustomers = customersResponse?.data?.total || 0;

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
    setSearchValue("");
    setSearchParams({});
    message.success("Data refreshed!");
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleTableChange = (pagination: any) => {
    setCurrentPage(pagination.current);
    setPageSize(pagination.pageSize);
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
          sortOrder: "desc",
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
      title: "Created",
      dataIndex: "date_created",
      key: "date_created",
      width: 120,
      render: (date) => dayjs(date).format("MMM DD, YYYY"),
      sorter: (a, b) =>
        dayjs(a.date_created).unix() - dayjs(b.date_created).unix(),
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
            <span>
              <BankOutlined /> Virtual Accounts ({totalCustomers})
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
    </div>
  );
};

export default MerchantDetails;
