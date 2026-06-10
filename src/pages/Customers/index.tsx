// pages/Customers.tsx

import { useState } from "react";
// import { useNavigate } from "react-router-dom";
import {
  Card,
  Row,
  Statistic,
  Table,
  Tag,
  Button,
  Space,
  Input,
  Tooltip,
  message,
  Spin,
  Empty,
  Divider,
  Avatar,
  Modal,
  Descriptions,
  Form,
  Select,
  DatePicker,
} from "antd";
import {
  UserOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
  BankOutlined,
  ClockCircleOutlined,
  TeamOutlined,
  ExportOutlined,
  CopyOutlined,
  EyeOutlined,
  ReloadOutlined,
  SearchOutlined,
  FilterOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { useGetCustomersQuery, useGetCompaniesQuery, useCreateAccountMutation, api } from "../../store/authApi";
import type { Customer, Company } from "../../store/authApi";
import { useDispatch } from "react-redux";
import { exportToExcel } from "../../Utils/exportUtils";
import { copyToClipboard } from "../../Utils/clipboardUtils";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";

const { Search } = Input;
const { Option } = Select;

interface FilterState {
  account_number: string | undefined;
}

const Customers = () => {
  // const navigate = useNavigate();

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Filters - Only account number filter
  const [accountNumberFilter, setAccountNumberFilter] = useState("");

  // States
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [isCreateAccountModalVisible, setIsCreateAccountModalVisible] = useState(false);
  const [createAccountForm] = Form.useForm();
  const [appliedFilters, setAppliedFilters] = useState<FilterState>({
    account_number: undefined,
  });

  const [sortConfig, setSortConfig] = useState({
    sortBy: undefined as string | undefined,
    sortOrder: "desc" as "asc" | "desc",
  });

  const [isExporting, setIsExporting] = useState(false);
  const dispatch = useDispatch();
  const [merchantSearch, setMerchantSearch] = useState("");

  const [createAccount, { isLoading: isCreatingAccount }] = useCreateAccountMutation();

  // Fetch merchants for Parent ID dropdown
  const { data: companiesResponse, isFetching: isMerchantsFetching } =
    useGetCompaniesQuery({
      page: 1,
      pageSize: 200,
      parent_name: merchantSearch || undefined,
    });

  const merchants: Company[] = companiesResponse?.data?.data || [];

  // API Calls
  const {
    data: customersResponse,
    isLoading: isCustomersLoading,
    isFetching: isCustomersFetching,
    refetch: refetchCustomers,
  } = useGetCustomersQuery({
    page: currentPage,
    pageSize: pageSize,
    sortBy: sortConfig.sortBy,
    sortOrder: sortConfig.sortOrder,
    ...(appliedFilters.account_number && {
      account_number: appliedFilters.account_number,
    }),
  });

  // Get merchants for filter dropdown
  // const { data: merchantsResponse } = useGetCompaniesQuery({
  //   page: 1,
  //   pageSize: 100,
  // });

  // Extract data
  const customers = customersResponse?.data.data || [];
  const totalCustomers = customersResponse?.data?.total;
  // console.log(totalCustomers);

  // const merchants = merchantsResponse?.data.data || [];

  // Calculate stats
  // Calculate stats
  // const totalBalance = customers.reduce((sum, c) => sum + c.balance, 0);
  // const activeCustomers = customers.filter(c => c.status === 'active').length;
  // const inactiveCustomers = customers.filter(c => c.status === 'inactive').length;
  // const tier1Customers = customers.filter(c => c.tier === 1).length;
  // const tier2Customers = customers.filter(c => c.tier === 2).length;
  // const tier3Customers = customers.filter(c => c.tier === 3).length;

  const getStatusTag = (status: string) => {
    switch (status?.toLowerCase()) {
      case "active":
        return (
          <Tag icon={<CheckCircleOutlined />} color="success">
            Active
          </Tag>
        );
      case "inactive":
        return (
          <Tag icon={<CloseCircleOutlined />} color="error">
            Inactive
          </Tag>
        );
      case "pending":
        return (
          <Tag icon={<ClockCircleOutlined />} color="warning">
            Pending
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

  const handleViewCustomerDetails = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsDetailModalVisible(true);
  };

  // const handleNavigateToCustomer = (customer: Customer) => {
  //   if (customer.parent_company_id) {
  //     navigate(`/merchants/${customer.parent_company_id}/accounts/${customer.id}`, {
  //       state: { customer }
  //     });
  //   } else {
  //     message.warning("Cannot navigate: No merchant associated with this customer");
  //   }
  // };

  const handleRefresh = () => {
    refetchCustomers();
    message.success("Customers refreshed!");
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
        parentId: values.parentId,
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
    const filters: FilterState = {
      account_number: accountNumberFilter ? accountNumberFilter : undefined,
    };

    setAppliedFilters(filters);
    setCurrentPage(1);
    message.success("Filters applied!");
  };

  const resetFilters = () => {
    setAccountNumberFilter("");

    setAppliedFilters({
      account_number: undefined,
    });

    setCurrentPage(1);
    message.info("All filters cleared");
  };

  const hasActiveFilters = appliedFilters.account_number;

  const fetchAllDataForExport = async () => {
    setIsExporting(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (dispatch as any)(
        api.endpoints.getCustomers.initiate({
          page: 1,
          pageSize: totalCustomers || 100,
          sortBy: sortConfig.sortBy,
          sortOrder: sortConfig.sortOrder,
          ...(appliedFilters.account_number && {
            account_number: appliedFilters.account_number,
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

  const handleExport = async () => {
    const data = await fetchAllDataForExport();
    if (data.length === 0) {
      message.warning("No data available to export");
      return;
    }

    const filename = `customers_export_${dayjs().format("YYYY-MM-DD_HH-mm")}`;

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

  const customerColumns: ColumnsType<Customer> = [
    {
      title: "Customer",
      key: "customer",
      width: 200,
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <Avatar
            size={40}
            icon={<UserOutlined />}
            className="bg-green-50 text-[#065c28]"
          />
          <div>
            <div className="font-semibold">
              {record.first_name} {record.last_name}
            </div>
            {record.middle_name && (
              <div className="text-xs text-gray-500">{record.middle_name}</div>
            )}
            {record.business_Name && (
              <div className="text-xs text-[#065c28]">
                {record.business_Name}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      title: "Account Number",
      dataIndex: "account_number",
      key: "account_number",
      width: 140,
      render: (text) => (
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-bold">{text}</span>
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
      title: "Contact",
      key: "contact",
      width: 180,
      render: (_, record) => (
        <div className="space-y-1">
          <div className="flex items-center gap-1 text-sm">
            <PhoneOutlined className="text-gray-400 text-xs" />
            <span>{record.phone_number}</span>
          </div>
          {record.email && (
            <div className="flex items-center gap-1 text-sm text-gray-500">
              <MailOutlined className="text-gray-400 text-xs" />
              <span className="truncate max-w-[150px]">{record.email}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Location",
      key: "location",
      width: 150,
      render: (_, record) => (
        <div className="text-sm">
          <div className="flex items-center gap-1">
            <EnvironmentOutlined className="text-gray-400 text-xs" />
            <span>{record.state}</span>
          </div>
          <div className="text-xs text-gray-500">{record.lga}</div>
        </div>
      ),
    },
    {
      title: "Tier",
      dataIndex: "tier",
      key: "tier",
      width: 80,
      render: (tier) => getTierTag(tier),
      sorter: true,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (status) => getStatusTag(status),
    },
    {
      title: "Created",
      dataIndex: "date_created",
      key: "date_created",
      width: 120,
      render: (date) => (
        <div className="text-sm">{dayjs(date).format("MMM DD, YYYY")}</div>
      ),
      sorter: true,
    },
    {
      title: "Actions",
      key: "actions",
      width: 120,
      render: (_, record) => (
        <Space>
          <Tooltip title="View Details">
            <Button
              type="primary"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => handleViewCustomerDetails(record)}
            />
          </Tooltip>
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
              All Virtual Accounts
            </h1>
            <p className="text-gray-600">
              Manage and view all customers across the platform
            </p>
          </div>
          <div>
            <Button
              icon={<PlusOutlined />}
              type="primary"
              onClick={() => setIsCreateAccountModalVisible(true)}
              style={{ backgroundColor: "#065c28", borderColor: "#065c28", marginRight: 8 }}
            >
              Create Account
            </Button>
            <Button
              icon={<ReloadOutlined />}
              onClick={handleRefresh}
              loading={isCustomersFetching}
              style={{ marginRight: 8 }}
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

        {/* Stats */}
        <Row gutter={16} className="mb-6">
          <Card className="h-full w-full">
            <Statistic
              title="Total Accounts"
              value={totalCustomers}
              prefix={<TeamOutlined />}
              valueStyle={{ color: "#065c28", fontSize: "24px" }}
            />
          </Card>
        </Row>

        {/* Main Content */}
        <Card>
          <div className="mb-6">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Customer List
                </h3>
                <p className="text-gray-600">
                  {hasActiveFilters ? "Filtered customers" : "All customers"}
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
                <Search
                  placeholder="Search by account number..."
                  allowClear
                  style={{ width: 300 }}
                  value={accountNumberFilter}
                  onChange={(e) => setAccountNumberFilter(e.target.value)}
                  onSearch={applyFilters}
                  suffix={<SearchOutlined />}
                />
                <Button
                  icon={<FilterOutlined />}
                  onClick={applyFilters}
                  type="primary"
                >
                  Apply Filter
                </Button>
                <Button onClick={resetFilters} disabled={!hasActiveFilters}>
                  Reset
                </Button>
              </Space>
            </div>

            {/* Filters Section - Only Account Number Filter */}
            <div className="mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="lg:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <BankOutlined className="mr-2" />
                    Account Number
                  </label>
                  <Input
                    placeholder="Enter exact account number to filter"
                    value={accountNumberFilter}
                    onChange={(e) => setAccountNumberFilter(e.target.value)}
                    allowClear
                    style={{ width: "100%" }}
                    prefix={<BankOutlined />}
                  />
                </div>
              </div>
              <div className="mt-2 text-xs text-gray-500">
                Enter exact account number to filter customers. Only one filter
                available.
              </div>
            </div>

            {/* Active Filters Display */}
            {hasActiveFilters && (
              <div className="mb-4 p-3 bg-green-50 rounded-lg">
                <div className="flex flex-wrap gap-2 items-center">
                  <span className="text-sm font-medium text-[#065c28]">
                    Active Filter:
                  </span>
                  {appliedFilters.account_number && (
                    <Tag
                      color="blue"
                      closable
                      onClose={() => {
                        setAccountNumberFilter("");
                        setAppliedFilters((prev) => ({
                          ...prev,
                          account_number: undefined,
                        }));
                      }}
                    >
                      Account Number: {appliedFilters.account_number}
                    </Tag>
                  )}
                </div>
              </div>
            )}
          </div>

          <Divider />

          {/* Customers Table */}
          {isCustomersLoading ? (
            <div className="py-12">
              <Spin tip="Loading customers..." />
            </div>
          ) : customers.length === 0 ? (
            <Empty description="No customers found">
              {hasActiveFilters ? (
                <Button type="primary" onClick={resetFilters}>
                  Clear Filter
                </Button>
              ) : (
                <p className="text-gray-500">No customers available</p>
              )}
            </Empty>
          ) : (
            <>
              <div className="mb-4 text-sm text-gray-500">
                Showing {customers.length} of {totalCustomers} customers
                {hasActiveFilters && " (filtered)"}
              </div>
              <Table
                columns={customerColumns}
                dataSource={customers}
                pagination={{
                  current: currentPage,
                  pageSize: pageSize,
                  total: totalCustomers,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total, range) =>
                    `${range[0]}-${range[1]} of ${total} customers`,
                }}
                onChange={handleTableChange}
                rowKey="id"
                size="middle"
                scroll={{ x: 1200 }}
                loading={isCustomersFetching}
                onRow={(record) => ({
                  onClick: () => handleViewCustomerDetails(record),
                  style: { cursor: "pointer" },
                })}
              />
            </>
          )}
        </Card>
      </div>

      {/* Customer Details Modal */}
      <Modal
        title="Customer Details"
        open={isDetailModalVisible}
        onCancel={() => setIsDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setIsDetailModalVisible(false)}>
            Close
          </Button>,
        ]}
        width={700}
      >
        {selectedCustomer && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 mb-4">
              <Avatar
                size={64}
                icon={<UserOutlined />}
                className="bg-green-50 text-[#065c28]"
              />
              <div>
                <h3 className="text-xl font-bold">
                  {selectedCustomer.first_name} {selectedCustomer.last_name}
                </h3>
                <p className="text-gray-600">
                  {selectedCustomer.customer_Name}
                </p>
                <div className="flex gap-2 mt-2">
                  {getStatusTag(selectedCustomer.status)}
                  {getTierTag(selectedCustomer.tier)}
                </div>
              </div>
            </div>

            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="Account Number">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold">
                    {selectedCustomer.account_number}
                  </span>
                  <Tooltip title="Copy account number">
                    <Button
                      type="text"
                      icon={<CopyOutlined />}
                      size="small"
                      onClick={() =>
                        handleCopyToClipboard(
                          selectedCustomer.account_number,
                          "Account number",
                        )
                      }
                    />
                  </Tooltip>
                </div>
              </Descriptions.Item>

              {/* <Descriptions.Item label="Balance">
                <div className="font-bold text-lg">
                  ₦{selectedCustomer.balance.toLocaleString()}
                </div>
              </Descriptions.Item> */}

              <Descriptions.Item label="Phone">
                <div className="flex items-center gap-1">
                  <PhoneOutlined />
                  <span>{selectedCustomer.phone_number}</span>
                </div>
              </Descriptions.Item>

              <Descriptions.Item label="Email">
                <div className="flex items-center gap-1">
                  <MailOutlined />
                  <span>{selectedCustomer.email || "N/A"}</span>
                </div>
              </Descriptions.Item>

              <Descriptions.Item label="Date of Birth">
                {selectedCustomer.date_of_birth}
              </Descriptions.Item>

              <Descriptions.Item label="Created Date">
                {dayjs(selectedCustomer.date_created).format(
                  "MMM DD, YYYY hh:mm A",
                )}
              </Descriptions.Item>

              <Descriptions.Item label="Address" span={2}>
                {selectedCustomer.address}
              </Descriptions.Item>

              <Descriptions.Item label="Location">
                {selectedCustomer.lga}, {selectedCustomer.state}
              </Descriptions.Item>

              <Descriptions.Item label="Street">
                {selectedCustomer.street}
              </Descriptions.Item>

              <Descriptions.Item label="Business Name">
                {selectedCustomer.business_Name || "N/A"}
              </Descriptions.Item>

              <Descriptions.Item label="Collections Account">
                {selectedCustomer.collections_Account || "N/A"}
              </Descriptions.Item>

              {selectedCustomer.isAgent !== null && (
                <Descriptions.Item label="Is Agent">
                  <Tag color={selectedCustomer.isAgent ? "green" : "default"}>
                    {selectedCustomer.isAgent ? "Yes" : "No"}
                  </Tag>
                </Descriptions.Item>
              )}
            </Descriptions>
          </div>
        )}
      </Modal>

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
              name="parentId"
              label="Merchant (Parent)"
              rules={[{ required: true, message: "Please select a merchant" }]}
            >
              <Select
                showSearch
                placeholder="Search and select a merchant"
                filterOption={false}
                loading={isMerchantsFetching}
                onSearch={(val) => setMerchantSearch(val)}
                notFoundContent={
                  isMerchantsFetching ? (
                    <div className="text-center py-2 text-gray-400 text-sm">Loading...</div>
                  ) : (
                    <div className="text-center py-2 text-gray-400 text-sm">No merchants found</div>
                  )
                }
              >
                {merchants.map((m) => (
                  <Option key={m.id} value={m.parent_id}>
                    <div className="flex flex-col">
                      <span className="font-medium text-sm">{m.parent_name || "Unnamed Merchant"}</span>
                      {m.collections_Account && (
                        <span className="text-xs text-gray-400">Acct: {m.collections_Account}</span>
                      )}
                    </div>
                  </Option>
                ))}
              </Select>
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

export default Customers;
