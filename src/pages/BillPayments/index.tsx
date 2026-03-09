import React, { useState } from "react";
import {
  Card,
  Table,
  Tag,
  Button,
  Space,
  Select,
  Input,
  message,
  Empty,
  Descriptions,
  Drawer,
  Dropdown,
} from "antd";
import {
  ReloadOutlined,
  ExportOutlined,
  EyeOutlined,
  CopyOutlined,
  UserOutlined,
  CalendarOutlined,
  FileTextOutlined,
  BankOutlined,
  DownloadOutlined,
  FilterOutlined,
  DownOutlined,
} from "@ant-design/icons";
import { DatePicker } from "antd";

const { RangePicker } = DatePicker;
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import { useGetBillersQuery, api } from "../../store/authApi";
import { useDispatch } from "react-redux";
import { exportToExcel, exportToCSV, downloadReceipt } from "../../Utils/exportUtils";
import { copyToClipboard } from "../../Utils/clipboardUtils";
import type { Biller } from "../../store/authApi";

const BillPayments: React.FC = () => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string | undefined>(
    undefined,
  );
  const [billerTypeFilter, setBillerTypeFilter] = useState<string | undefined>(
    undefined,
  );
  const [customerIdFilter, setCustomerIdFilter] = useState<string>("");
  const [paymentReferenceFilter, setPaymentReferenceFilter] =
    useState<string>("");

  const [appliedFilters, setAppliedFilters] = useState({
    status: undefined as string | undefined,
    billerType: undefined as string | undefined,
    customer_id: undefined as string | undefined,
    payment_reference: undefined as string | undefined,
    fromDate: undefined as string | undefined,
    toDate: undefined as string | undefined,
  });

  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(
    null,
  );

  const [sortConfig, setSortConfig] = useState({
    sortBy: undefined as string | undefined,
    sortOrder: "desc" as "asc" | "desc",
  });

  const [isExporting, setIsExporting] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedBiller, setSelectedBiller] = useState<Biller | null>(null);
  const dispatch = useDispatch();

  const {
    data: billersResponse,
    isLoading,
    isFetching,
    refetch,
  } = useGetBillersQuery({
    page,
    pageSize,
    sortBy: sortConfig.sortBy,
    sortOrder: sortConfig.sortOrder,
    status: appliedFilters.status,
    billerType: appliedFilters.billerType,
    customer_id: appliedFilters.customer_id,
    payment_reference: appliedFilters.payment_reference,
    fromDate: appliedFilters.fromDate,
    toDate: appliedFilters.toDate,
  });

  const billers = billersResponse?.data.data || [];
  const totalBillers = billersResponse?.data.total || 0;

  const handleRefresh = () => {
    refetch();
    message.success("Data refreshed");
  };

  const fetchAllDataForExport = async () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await (dispatch as any)(
        api.endpoints.getBillers.initiate({
          page: 1,
          pageSize: totalBillers || 1000,
          sortBy: sortConfig.sortBy,
          sortOrder: sortConfig.sortOrder,
          status: appliedFilters.status,
          billerType: appliedFilters.billerType,
          customer_id: appliedFilters.customer_id,
          payment_reference: appliedFilters.payment_reference,
          fromDate: appliedFilters.fromDate,
          toDate: appliedFilters.toDate,
        }),
      ).unwrap();

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (result as any)?.data.data || [];
    } catch (err) {
      console.error("Export fetch failed:", err);
      message.error("Failed to fetch data for export");
      return [];
    }
  };

  const handleExport = async (format: "excel" | "csv") => {
    setIsExporting(true);
    const data = await fetchAllDataForExport();

    if (data.length === 0) {
      message.warning("No data available to export");
      setIsExporting(false);
      return;
    }

    const filename = `bill_payments_export_${dayjs().format("YYYY-MM-DD_HH-mm")}`;

    const excelData = data.map((item: Biller) => ({
      ID: item.id,
      "Customer Name": item.customerName,
      "Customer ID": item.customer_id,
      "Payment Reference": item.paymentReference,
      Amount: item.amount,
      Status: item.status,
      "Biller Category": item.billerType,
      "Date Created": dayjs(item.date_created_time).format("MMM DD, YYYY hh:mm A"),
    }));

    if (format === "excel") {
      await exportToExcel(excelData, filename);
    } else {
      await exportToCSV(excelData, filename);
    }

    message.success("Export successful");
    setIsExporting(false);
  };

  const showDrawer = (record: Biller) => {
    setSelectedBiller(record);
    setIsDrawerOpen(true);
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

  const applyFilters = () => {
    setAppliedFilters({
      status: statusFilter,
      billerType: billerTypeFilter,
      customer_id: customerIdFilter || undefined,
      payment_reference: paymentReferenceFilter || undefined,
      fromDate: dateRange?.[0]?.format("YYYY-MM-DD"),
      toDate: dateRange?.[1]?.format("YYYY-MM-DD"),
    });
    setPage(1);
    message.success("Filters applied");
  };

  const resetFilters = () => {
    setStatusFilter(undefined);
    setBillerTypeFilter(undefined);
    setCustomerIdFilter("");
    setPaymentReferenceFilter("");
    setDateRange(null);
    setAppliedFilters({
      status: undefined,
      billerType: undefined,
      customer_id: undefined,
      payment_reference: undefined,
      fromDate: undefined,
      toDate: undefined,
    });
    setPage(1);
    message.info("Filters cleared");
  };

  const hasActiveFilters = !!(
    appliedFilters.status ||
    appliedFilters.billerType ||
    appliedFilters.customer_id ||
    appliedFilters.payment_reference ||
    appliedFilters.fromDate ||
    appliedFilters.toDate
  );

  const columns: ColumnsType<Biller> = [
    {
      title: "Date",
      dataIndex: "date_created_time",
      key: "date",
      render: (date: string) => dayjs(date).format("MMM DD, YYYY hh:mm A"),
      sorter: true,
    },
    {
      title: "Customer",
      key: "customer",
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <span className="font-medium text-gray-900">
            {record.customerName}
          </span>
          <span className="text-xs text-gray-500">{record.customer_id}</span>
        </Space>
      ),
    },
    {
      title: "Biller / Package",
      key: "biller",
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <span className="text-sm font-medium">
            {record.subCategoryBiller.replace(/_/g, " ")}
          </span>
          <span className="text-xs text-gray-500">
            {record.packageSlug.replace(/_/g, " ")}
          </span>
        </Space>
      ),
    },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
      render: (amount: string) => (
        <span className="font-semibold text-gray-900">
          ₦{parseFloat(amount).toLocaleString()}
        </span>
      ),
      sorter: true,
    },
    {
      title: "Type",
      dataIndex: "billerType",
      key: "type",
      render: (type: string) => (
        <Tag color="cyan">{type.replace(/_/g, " ")}</Tag>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        let color = "default";
        if (status.toLowerCase() === "successful") color = "green";
        if (status.toLowerCase() === "failed") color = "red";
        if (status.toLowerCase() === "pending") color = "gold";
        return <Tag color={color}>{status.toUpperCase()}</Tag>;
      },
    },
    {
      title: "Reference",
      dataIndex: "paymentReference",
      key: "reference",
      ellipsis: true,
    },
    {
      title: "Actions",
      key: "actions",
      fixed: "right",
      width: 100,
      render: (_, record) => (
        <Button
          type="text"
          icon={<EyeOutlined />}
          onClick={() => showDrawer(record)}
        >
          Details
        </Button>
      ),
    },
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Bill Payments</h1>
            <p className="text-gray-600">
              Monitor and manage utility bill transactions
            </p>
          </div>
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={handleRefresh}
              loading={isFetching}
            >
              Refresh
            </Button>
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
            >
              <Button icon={<ExportOutlined />} loading={isExporting}>
                Export <DownOutlined />
              </Button>
            </Dropdown>
          </Space>
        </div>

        <Card className="shadow-sm border-0">
          <div className="mb-6">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
              <div>
                <p className="text-gray-900 text-lg font-medium">
                  {hasActiveFilters ? "Filtered Payments" : "All Bill Payments"}
                  <span className="ml-2 text-sm text-gray-500 font-normal">
                    ({totalBillers} found)
                  </span>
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

            {/* Filters Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer ID
                </label>
                <Input
                  placeholder="Search by Customer ID"
                  value={customerIdFilter}
                  onChange={(e) => setCustomerIdFilter(e.target.value)}
                  onPressEnter={applyFilters}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <Select
                  placeholder="Filter by Status"
                  style={{ width: "100%" }}
                  allowClear
                  value={statusFilter}
                  onChange={setStatusFilter}
                  options={[
                    { label: "Successful", value: "successful" },
                    { label: "Failed", value: "failed" },
                    { label: "Pending", value: "pending" },
                  ]}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Biller Category
                </label>
                <Select
                  placeholder="Filter by Biller Type"
                  style={{ width: "100%" }}
                  allowClear
                  value={billerTypeFilter}
                  onChange={setBillerTypeFilter}
                  options={[
                    { label: "Airtime & Data", value: "AIRTIME_AND_DATA" },
                    { label: "Power", value: "POWER" },
                    { label: "Pay TV", value: "PAY_TV" },
                    { label: "Transport", value: "TRANSPORT_AND_TOLL_PAYMENT" },
                  ]}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Reference
                </label>
                <Input
                  onPressEnter={applyFilters}
                />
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
                />
              </div>
            </div>
          </div>

          <Table
            columns={columns}
            dataSource={billers}
            rowKey="id"
            loading={isLoading || isFetching}
            onRow={(record) => ({
              onClick: () => showDrawer(record),
              className: "cursor-pointer hover:bg-green-50 transition-colors",
            })}
            pagination={{
              current: page,
              pageSize: pageSize,
              total: totalBillers,
              showSizeChanger: true,
              className: "px-4",
            }}
            onChange={(pagination: any, _filters: any, sorter: any) => {
              setPage(pagination.current);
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
            }}
            locale={{
              emptyText: (
                <Empty description="No bill payments found matching your criteria" />
              ),
            }}
          />
        </Card>
      </div>

      {/* Bill Payment Details Drawer */}
      <Drawer
        title="Bill Payment Details"
        placement="right"
        width={550}
        onClose={() => setIsDrawerOpen(false)}
        open={isDrawerOpen}
        extra={
          <Space>
            <Button
              icon={<DownloadOutlined />}
              onClick={() => downloadReceipt(selectedBiller, "biller")}
            >
              Download Receipt
            </Button>
            <Button type="primary" onClick={() => setIsDrawerOpen(false)}>
              Close
            </Button>
          </Space>
        }
      >
        {selectedBiller && (
          <div className="space-y-6">
            <div className="text-center bg-gray-50 py-6 rounded-lg border border-gray-100">
              <div className="text-3xl font-bold text-gray-900 border-b pb-2 mb-2 inline-block">
                ₦{parseFloat(selectedBiller.amount).toLocaleString()}
              </div>
              <div>
                <Tag
                  color={
                    selectedBiller.status.toLowerCase() === "successful"
                      ? "green"
                      : selectedBiller.status.toLowerCase() === "failed"
                        ? "red"
                        : "gold"
                  }
                >
                  {selectedBiller.status.toUpperCase()}
                </Tag>
              </div>
              <p className="text-gray-500 mt-2 text-sm">
                {selectedBiller.billerSlug.replace(/_/g, " ")}
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2 text-gray-700">
                <UserOutlined className="text-[#065c28]" />
                Customer Information
              </h4>
              <Descriptions
                column={1}
                bordered
                size="small"
                className="bg-white"
              >
                <Descriptions.Item label="Name">
                  {selectedBiller.customerName}
                </Descriptions.Item>
                <Descriptions.Item label="Customer ID">
                  <div className="flex justify-between items-center">
                    <span className="font-mono">
                      {selectedBiller.customer_id}
                    </span>
                    <Button
                      type="text"
                      size="small"
                      icon={<CopyOutlined />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyToClipboard(
                          selectedBiller.customer_id,
                          "Customer ID",
                        );
                      }}
                    />
                  </div>
                </Descriptions.Item>
                <Descriptions.Item label="Phone Number">
                  {selectedBiller.phoneNumber || "N/A"}
                </Descriptions.Item>
              </Descriptions>
            </div>

            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2 text-gray-700">
                <BankOutlined className="text-orange-500" />
                Biller Information
              </h4>
              <Descriptions
                column={1}
                bordered
                size="small"
                className="bg-white"
              >
                <Descriptions.Item label="Biller Name">
                  {selectedBiller.subCategoryBiller.replace(/_/g, " ")}
                </Descriptions.Item>
                <Descriptions.Item label="Category">
                  {selectedBiller.billerType.replace(/_/g, " ")}
                </Descriptions.Item>
                <Descriptions.Item label="Package">
                  {selectedBiller.packageSlug.replace(/_/g, " ")}
                </Descriptions.Item>
              </Descriptions>
            </div>

            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2 text-gray-700">
                <FileTextOutlined className="text-purple-500" />
                Transaction Details
              </h4>
              <Descriptions
                column={1}
                bordered
                size="small"
                className="bg-white"
              >
                <Descriptions.Item label="Payment Date">
                  <Space>
                    <CalendarOutlined />{" "}
                    {dayjs(selectedBiller.date_created_time).format(
                      "MMMM DD, YYYY hh:mm A",
                    )}
                  </Space>
                </Descriptions.Item>
                <Descriptions.Item label="Reference">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono">
                      {selectedBiller.paymentReference}
                    </span>
                    <Button
                      type="text"
                      size="small"
                      icon={<CopyOutlined />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyToClipboard(
                          selectedBiller.paymentReference,
                          "Reference",
                        );
                      }}
                    />
                  </div>
                </Descriptions.Item>
                {/* <Descriptions.Item label="Channel">
                  {selectedBiller.channel}
                </Descriptions.Item> */}
                <Descriptions.Item label="Activity Type">
                  {selectedBiller.activityType}
                </Descriptions.Item>
              </Descriptions>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default BillPayments;
