import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Table,
  Input,
  Drawer,
  Button,
  Tag,
  Space,
  Card,
  Avatar,
  Tooltip,
  Alert,
  Empty,
  message,
  Spin,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  SearchOutlined,
  EyeOutlined,
  ExportOutlined,
  ReloadOutlined,
  UserOutlined,
  ArrowRightOutlined,
} from "@ant-design/icons";
import { FiActivity } from "react-icons/fi";
import { useGetCompaniesQuery, api } from "../../store/authApi";
import { useDispatch } from "react-redux";
import { exportToExcel } from "../../Utils/exportUtils";
import dayjs from "dayjs";
import type { Company } from "../../store/authApi";

interface CompanyDetailsDrawerProps {
  company: Company | null;
  visible: boolean;
  onClose: () => void;
  onViewFullDetails: (companyId: string) => void;
}

const CompanyDetailsDrawer: React.FC<CompanyDetailsDrawerProps> = ({
  company,
  visible,
  onClose,
  onViewFullDetails,
}) => {
  if (!company) return null;



  return (
    <Drawer
      title="Company Details"
      placement="right"
      onClose={onClose}
      open={visible}
      width={600}
      extra={
        <Button
          type="primary"
          icon={<ArrowRightOutlined />}
          onClick={() => onViewFullDetails(company.parent_id)}
        >
          View Full Details
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Company Header */}
        <div className="flex items-center gap-4">
          <Avatar
            size={64}
            icon={<UserOutlined />}
            className="bg-green-50 text-[#065c28]"
          />
          <div>
            <h3 className="text-lg font-semibold">{company.parent_name}</h3>
            <div className="font-medium">
              Account Number: {company.collections_Account || "N/A"}
            </div>
            <Tag
              color={company.customerCount > 0 ? "blue" : "default"}
              icon={<UserOutlined />}
              className="mt-2"
            >
              {company.customerCount} Customers
            </Tag>
          </div>
        </div>



        {/* Activity Stats */}
        <Card
          size="small"
          title="Activity"
          extra={<FiActivity className="text-purple-500" />}
        >
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm">Total Customers</span>
              <span className="text-sm font-medium">{company.customerCount}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Parent Company</span>
              <span className="text-sm font-medium">{company.parent_name}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Is Primary Account</span>
              <span className="text-sm font-medium">
                {company.parent_id === company.id ? "Yes" : "No"}
              </span>
            </div>
          </div>
        </Card>
      </div>
    </Drawer>
  );
};

const AllMerchantsPage = () => {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState("");
  const [activeSearchText, setActiveSearchText] = useState("");
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState<string | undefined>("parent_name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [isExporting, setIsExporting] = useState(false);
  const dispatch = useDispatch();

  // Use the companies API hook with parent_name search parameter
  const {
    data: companiesData,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetCompaniesQuery({
    page,
    pageSize,
    parent_name: activeSearchText, // Search by parent_name
    sortBy,
    sortOrder,
  });

  // Extract companies from API response
  const companies = companiesData?.data?.data || [];
  const totalCompanies = companiesData?.data?.total || 0;

  // Handle search - encode the search text and call API
  const handleSearch = () => {
    if (!searchText.trim()) {
      setActiveSearchText(""); // Clear search if empty
    } else {
      // Encode the search text for URL
      const encodedSearch = encodeURIComponent(searchText.trim());
      setActiveSearchText(encodedSearch);
    }
    setPage(1); // Reset to first page when searching
  };

  // Handle search on Enter key press
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };



  const columns: ColumnsType<Company> = [
    {
      title: "Company Name",
      dataIndex: "parent_name",
      key: "parent_name",
      width: 200,
      render: (name) => <div className="font-medium">{name}</div>,
      sorter: true,
    },
    {
      title: "Customer Count",
      dataIndex: "customerCount",
      key: "customerCount",
      width: 150,
      render: (count) => (
        <Tag color="blue" className="font-medium">
          {count?.toLocaleString() || 0}
        </Tag>
      ),
      sorter: (a, b) => a.customerCount - b.customerCount,
    },
    {
      title: "Actions",
      key: "actions",
      width: 100,
      render: (_, record) => (
        <Space>
          <Tooltip title="View Details">
            <Button
              type="primary"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => {
                setSelectedCompany(record);
                setDrawerVisible(true);
              }}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  // Handle table changes (pagination and sorting)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleTableChange = (pagination: any, _filters: any, sorter: any) => {
    if (pagination.current !== page) {
      setPage(pagination.current);
    }
    if (pagination.pageSize !== pageSize) {
      setPageSize(pagination.pageSize);
    }

    if (sorter.field) {
      setSortBy(sorter.field);
      setSortOrder(sorter.order === "ascend" ? "asc" : "desc");
    } else {
      setSortBy(undefined);
      setSortOrder("desc");
    }
  };

  const handleViewFullDetails = (companyId: string) => {
    navigate(`/merchants/${companyId}`);
    setDrawerVisible(false);
  };

  const resetFilters = () => {
    setSearchText("");
    setActiveSearchText("");
    setPage(1);
  };

  // Get search status message
  const getSearchStatusMessage = () => {
    if (isLoading) return "Searching...";
    if (activeSearchText)
      return `Search results for: "${decodeURIComponent(activeSearchText)}"`;
    return "";
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      // Use the total count from the current query to fetch all records
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (dispatch as any)(
        api.endpoints.getCompanies.initiate({
          page: 1,
          pageSize: totalCompanies || 100, // Use the total count available in the component
          parent_name: activeSearchText,
          sortBy,
          sortOrder,
        }),
      ).unwrap();

      const data = result?.data?.data || [];
      if (data.length === 0) {
        message.warning("No data available to export");
        return;
      }

      const filename = `merchants_export_${dayjs().format("YYYY-MM-DD_HH-mm")}`;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const excelData = data.map((item: any) => ({
        "Company Name": item.parent_name,
        "Customer Count": item.customerCount || 0,
      }));

      await exportToExcel(excelData, filename);
      message.success("Excel export successful");
    } catch (err) {
      console.error("Export failed:", err);
      message.error("Failed to fetch data for export");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Merchants</h1>
        <p className="text-gray-600">
          Manage and monitor all company accounts in your system
        </p>
      </div>

      {/* Search and Filter Section */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <Input
              placeholder="Search companies by name..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full md:w-80"
              allowClear
              onClear={() => {
                setSearchText("");
                setActiveSearchText("");
                setPage(1);
              }}
            />

            <Button
              type="primary"
              icon={<SearchOutlined />}
              onClick={handleSearch}
              loading={isLoading}
            >
              Search
            </Button>

            <Button
              icon={<ReloadOutlined />}
              onClick={() => {
                resetFilters();
                refetch();
              }}
              loading={isLoading}
            />

            {(searchText || activeSearchText) && (
              <Button onClick={resetFilters} type="text" danger>
                Clear
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Button
              icon={<ExportOutlined />}
              onClick={handleExport}
              loading={isExporting}
            >
              Export
            </Button>
          </div>
        </div>

        {/* Search status display */}
        <div className="mt-3">
          {getSearchStatusMessage() && (
            <div className="flex items-center gap-2">
              <SearchOutlined className="text-blue-500" />
              <span className="text-sm text-blue-600">
                {getSearchStatusMessage()}
              </span>
            </div>
          )}
        </div>

        {/* Active filters display */}
        <div className="mt-3 flex items-center gap-2">
          {activeSearchText && (
            <Tag
              color="blue"
              closable
              onClose={() => {
                setActiveSearchText("");
                setSearchText("");
                setPage(1);
              }}
            >
              Search: {decodeURIComponent(activeSearchText)}
            </Tag>
          )}
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-12">
          <Spin size="large" />
          <p className="mt-4 text-gray-600">Loading companies data...</p>
        </div>
      )}

      {/* Error State */}
      {isError && !isLoading && (
        <Alert
          message="Error Loading Companies"
          description={
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (error as any)?.data?.statusMessage ||
            "Unable to load companies data. Please try again."
          }
          type="error"
          showIcon
          action={
            <Button size="small" type="primary" onClick={() => refetch()}>
              Retry
            </Button>
          }
          className="mb-6"
        />
      )}

      {/* Companies Table */}
      {!isLoading && !isError && (
        <Card>
          {companies.length === 0 ? (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                activeSearchText
                  ? `No companies found for "${decodeURIComponent(activeSearchText)}"`
                  : "No companies available"
              }
            >
              {activeSearchText && (
                <Button type="primary" onClick={resetFilters}>
                  Clear Search
                </Button>
              )}
            </Empty>
          ) : (
            <Table
              columns={columns}
              dataSource={companies.map((company) => ({
                ...company,
                key: company.id,
              }))}
              pagination={{
                current: page,
                pageSize: pageSize,
                total: totalCompanies,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} of ${total} companies`,
              }}
              onChange={handleTableChange}
              // scroll={{ x: 1200 }}
              rowClassName="hover:bg-gray-50"
              size="middle"
              loading={isLoading}
            />
          )}
        </Card>
      )}

      {/* Company Details Drawer */}
      <CompanyDetailsDrawer
        company={selectedCompany}
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        onViewFullDetails={handleViewFullDetails}
      />
    </div>
  );
};

export default AllMerchantsPage;
