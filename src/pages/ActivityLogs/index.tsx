// pages/ActivityLogs/index.tsx

import { useState } from "react";
import {
  Card,
  Table,
  Tag,
  Button,
  Space,
  Spin,
  Empty,
  Divider,
  Select,
  Statistic,
  Row,
  Col,
  Alert,
  Tooltip,
  Badge,
} from "antd";
import {
  ReloadOutlined,
  AuditOutlined,
  ClockCircleOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import { useGetActivityLogsQuery } from "../../store/authApi";
import type { ActivityLog } from "../../store/authApi";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

const { Option } = Select;

const ActivityLogs = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const {
    data: logsResponse,
    isLoading,
    isFetching,
    refetch,
    isError,
  } = useGetActivityLogsQuery({ page: currentPage, pageSize, sortOrder });

  const hasSystemError =
    logsResponse?.statusCode &&
    logsResponse.statusCode !== "00" &&
    logsResponse.statusCode !== "0" &&
    logsResponse.statusCode !== "200";

  const logs: ActivityLog[] = logsResponse?.data?.data || [];
  const totalCount = logsResponse?.data?.total || 0;

  const getActivityTypeTag = (type?: string) => {
    if (!type) return <Tag color="default">Unknown</Tag>;
    const t = type.toLowerCase();
    if (t.includes("login") || t.includes("auth"))
      return <Tag color="blue">{type}</Tag>;
    if (t.includes("create") || t.includes("add"))
      return <Tag color="green">{type}</Tag>;
    if (t.includes("delete") || t.includes("remove"))
      return <Tag color="red">{type}</Tag>;
    if (t.includes("update") || t.includes("edit") || t.includes("modify"))
      return <Tag color="orange">{type}</Tag>;
    if (t.includes("approve") || t.includes("kyc"))
      return <Tag color="purple">{type}</Tag>;
    return <Tag color="cyan">{type}</Tag>;
  };

  const columns: ColumnsType<ActivityLog> = [
    {
      title: "#",
      key: "index",
      width: 60,
      render: (_, _record, index) =>
        (currentPage - 1) * pageSize + index + 1,
    },
    {
      title: "Activity Type",
      dataIndex: "activityType",
      key: "activityType",
      width: 160,
      render: (type) => getActivityTypeTag(type),
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      width: 300,
      render: (text) => (
        <div className="text-sm text-gray-700 max-w-xs">{text || "No description available"}</div>
      ),
    },
    {
      title: "Performed By",
      dataIndex: "performedBy",
      key: "performedBy",
      width: 160,
      render: (name) => (
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-800 text-xs font-bold">
            {(name || "?")?.[0]?.toUpperCase()}
          </div>
          <span className="text-sm">{name || "System"}</span>
        </div>
      ),
    },
    {
      title: "User ID",
      dataIndex: "userId",
      key: "userId",
      width: 140,
      render: (id) =>
        id ? (
          <Tooltip title={id}>
            <span className="font-mono text-xs text-gray-500">
              {id.length > 12 ? `${id.substring(0, 12)}...` : id}
            </span>
          </Tooltip>
        ) : (
          <span className="text-gray-400 text-xs">N/A</span>
        ),
    },
    {
      title: "Timestamp",
      key: "timestamp",
      width: 160,
      render: (_, record) => {
        const date = record.createdAt || record.timestamp;
        return date ? (
          <div>
            <div className="text-sm">{dayjs(date as string).format("MMM DD, YYYY")}</div>
            <div className="text-xs text-gray-500">
              {dayjs(date as string).format("hh:mm A")}
            </div>
            <div className="text-xs text-gray-400 mt-0.5">
              {dayjs(date as string).fromNow()}
            </div>
          </div>
        ) : (
          <span className="text-gray-400">N/A</span>
        );
      },
    },
    {
      title: "Status",
      key: "status",
      width: 100,
      render: (_, record) => {
        const status = record.status as string | undefined;
        if (!status) return <Badge status="default" text="N/A" />;
        if (status.toLowerCase() === "success" || status.toLowerCase() === "completed")
          return <Badge status="success" text={status} />;
        if (status.toLowerCase() === "failed" || status.toLowerCase() === "error")
          return <Badge status="error" text={status} />;
        return <Badge status="processing" text={status} />;
      },
    },
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <AuditOutlined className="text-[#065c28]" />
              Activity Logs
            </h1>
            <p className="text-gray-600">
              Track all system and user activities across the platform
            </p>
          </div>
          <Space>
            <Select
              value={sortOrder}
              onChange={(val) => {
                setSortOrder(val);
                setCurrentPage(1);
              }}
              style={{ width: 140 }}
            >
              <Option value="desc">
                <ClockCircleOutlined className="mr-1" />
                Newest First
              </Option>
              <Option value="asc">
                <ClockCircleOutlined className="mr-1" />
                Oldest First
              </Option>
            </Select>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => refetch()}
              loading={isFetching}
            >
              Refresh
            </Button>
          </Space>
        </div>

        {/* Stats */}
        <Row gutter={16} className="mb-6">
          <Col xs={24} sm={12} md={8}>
            <Card>
              <Statistic
                title="Total Activities"
                value={totalCount || logs.length}
                prefix={<AuditOutlined />}
                valueStyle={{ color: "#065c28", fontSize: "24px" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Card>
              <Statistic
                title="Showing on Page"
                value={logs.length}
                prefix={<InfoCircleOutlined />}
                valueStyle={{ color: "#1890ff", fontSize: "24px" }}
              />
            </Card>
          </Col>
        </Row>

        {/* System Error Notice */}
        {hasSystemError && (
          <Alert
            type="warning"
            showIcon
            className="mb-4"
            message="API Notice"
            description={
              logsResponse?.statusMessage ||
              "The activity logs API is temporarily unavailable. The system may be experiencing issues."
            }
          />
        )}

        {isError && (
          <Alert
            type="error"
            showIcon
            className="mb-4"
            message="Failed to load activity logs"
            description="Could not connect to the activity logs API. Please try refreshing."
            action={
              <Button size="small" onClick={() => refetch()}>
                Retry
              </Button>
            }
          />
        )}

        {/* Table Card */}
        <Card>
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Activity Feed
            </h3>
            <p className="text-gray-500 text-sm">
              All recorded system and user activities, sorted{" "}
              {sortOrder === "desc" ? "newest first" : "oldest first"}
            </p>
          </div>

          <Divider />

          {isLoading ? (
            <div className="py-12 flex justify-center">
              <Spin tip="Loading activity logs..." />
            </div>
          ) : logs.length === 0 ? (
            <Empty
              description={
                hasSystemError
                  ? "Activity logs unavailable — the API reported a system error"
                  : "No activity logs found"
              }
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            >
              <Button onClick={() => refetch()} icon={<ReloadOutlined />}>
                Try Again
              </Button>
            </Empty>
          ) : (
            <Table
              columns={columns}
              dataSource={logs}
              rowKey={(record, index) =>
                record.id || record.timestamp || String(index)
              }
              size="middle"
              scroll={{ x: 1000 }}
              loading={isFetching}
              pagination={{
                current: currentPage,
                pageSize,
                total: totalCount || logs.length,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} of ${total} activities`,
                onChange: (page, size) => {
                  setCurrentPage(page);
                  setPageSize(size || 10);
                },
              }}
            />
          )}
        </Card>
      </div>
    </div>
  );
};

export default ActivityLogs;
