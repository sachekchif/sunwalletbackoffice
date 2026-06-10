// pages/KycManagement/index.tsx

import { useState } from "react";
import {
  Card,
  Table,
  Tag,
  Button,
  Space,
  message,
  Spin,
  Empty,
  Divider,
  Drawer,
  Descriptions,
  Modal,
  Form,
  Input,
  Select,
  Statistic,
  Row,
  Col,
  Tooltip,
  Badge,
} from "antd";
import {
  ReloadOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
  FileDoneOutlined,
} from "@ant-design/icons";
import {
  useGetAllPendingKycQuery,
  useGetKycByIdQuery,
  useUpdateKycStatusMutation,
} from "../../store/authApi";
import type { KycRecord } from "../../store/authApi";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";

const { Option } = Select;

const KycManagement = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedKycId, setSelectedKycId] = useState<string | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [decisionModalVisible, setDecisionModalVisible] = useState(false);
  const [currentKyc, setCurrentKyc] = useState<KycRecord | null>(null);
  const [form] = Form.useForm();

  // API calls
  const {
    data: kycListResponse,
    isLoading,
    isFetching,
    refetch,
  } = useGetAllPendingKycQuery({ pageNumber: currentPage, pageSize });

  const { data: kycDetailResponse, isLoading: isDetailLoading } =
    useGetKycByIdQuery(
      { id: selectedKycId! },
      { skip: !selectedKycId }
    );

  const [updateKycStatus, { isLoading: isUpdating }] =
    useUpdateKycStatusMutation();

  const kycRecords = kycListResponse?.data || [];
  const totalCount = kycListResponse?.totalCount || 0;

  const handleViewDetails = (record: KycRecord) => {
    setSelectedKycId(record.id || record.kycId || null);
    setCurrentKyc(record);
    setDrawerVisible(true);
  };

  const handleOpenDecision = (record: KycRecord) => {
    setCurrentKyc(record);
    form.resetFields();

    // Pre-fill approver info from session
    const userData = JSON.parse(sessionStorage.getItem("user") || "{}");
    form.setFieldsValue({
      approverName: userData.staffName || "",
      approverId: userData.staffId || "",
    });

    setDecisionModalVisible(true);
  };

  const handleSubmitDecision = async () => {
    try {
      const values = await form.validateFields();
      if (!currentKyc) return;

      const response = await updateKycStatus({
        kycId: currentKyc.id || currentKyc.kycId || "",
        decision: values.decision,
        approverName: values.approverName,
        approverId: values.approverId,
        collections_account: values.collections_account || "",
      }).unwrap();

      if (
        response.statusCode === "00" ||
        response.statusCode === "200" ||
        response.statusCode === "0"
      ) {
        message.success(
          response.statusMessage || "KYC status updated successfully"
        );
        setDecisionModalVisible(false);
        setDrawerVisible(false);
        refetch();
      } else {
        message.error(response.statusMessage || "Failed to update KYC status");
      }
    } catch (err: unknown) {
      const error = err as { data?: { statusMessage?: string } };
      message.error(
        error?.data?.statusMessage || "An error occurred while updating KYC"
      );
    }
  };

  const getStatusTag = (status: string) => {
    const s = status?.toLowerCase();
    if (s === "approved")
      return (
        <Tag icon={<CheckCircleOutlined />} color="green">
          Approved
        </Tag>
      );
    if (s === "rejected" || s === "declined")
      return (
        <Tag icon={<CloseCircleOutlined />} color="red">
          Rejected
        </Tag>
      );
    return (
      <Tag icon={<ClockCircleOutlined />} color="orange">
        Pending
      </Tag>
    );
  };

  const columns: ColumnsType<KycRecord> = [
    {
      title: "Customer / Organization",
      key: "customer",
      width: 200,
      render: (_, record) => {
        const name = record.organizationName || record.customerName || "N/A";
        return (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-800 font-bold text-sm">
              {(name || "?")[0]?.toUpperCase()}
            </div>
            <div>
              <div className="font-medium text-sm">{name}</div>
              {record.phoneNumber || record.phone_number ? <div className="text-xs text-gray-500">{record.phoneNumber || record.phone_number}</div> : null}
            </div>
          </div>
        );
      },
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      width: 200,
      render: (text) => <span className="text-sm">{text || "N/A"}</span>,
    },

    {
      title: "Document Type",
      dataIndex: "documentType",
      key: "documentType",
      width: 140,
      render: (type) => (
        <Tag color="blue">{type || "N/A"}</Tag>
      ),
    },
    {
      title: "Submitted",
      key: "submittedAt",
      width: 130,
      render: (_, record) => {
        const date = record.created_at || record.submittedAt;
        return date ? (
          <div>
            <div className="text-sm">{dayjs(date).format("MMM DD, YYYY")}</div>
            <div className="text-xs text-gray-500">
              {dayjs(date).format("hh:mm A")}
            </div>
          </div>
        ) : (
          <span className="text-gray-400">N/A</span>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 110,
      render: (status) => getStatusTag(status),
    },
    {
      title: "Actions",
      key: "actions",
      width: 140,
      render: (_, record) => (
        <Space>
          <Tooltip title="View Details">
            <Button
              type="primary"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => handleViewDetails(record)}
            />
          </Tooltip>
          <Tooltip title="Make Decision">
            <Button
              icon={<FileDoneOutlined />}
              size="small"
              onClick={() => handleOpenDecision(record)}
              style={{ borderColor: "#065c28", color: "#065c28" }}
            >
              Decide
            </Button>
          </Tooltip>
        </Space>
      ),
    },
  ];

  const kycDetail =
    kycDetailResponse?.data?.kyc || (selectedKycId ? currentKyc : null);
  const documents = kycDetailResponse?.data?.documents || [];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <SafetyCertificateOutlined className="text-[#065c28]" />
              KYC Management
            </h1>
            <p className="text-gray-600">
              Review and manage pending KYC submissions
            </p>
          </div>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => refetch()}
            loading={isFetching}
          >
            Refresh
          </Button>
        </div>

        {/* Stats */}
        <Row gutter={16} className="mb-6">
          <Col xs={24} sm={12} md={8}>
            <Card>
              <Statistic
                title="Total Pending KYC"
                value={totalCount}
                prefix={<SafetyCertificateOutlined />}
                valueStyle={{ color: "#065c28", fontSize: "24px" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Card>
              <Statistic
                title="Current Page"
                value={kycRecords.length}
                prefix={<UserOutlined />}
                valueStyle={{ color: "#1890ff", fontSize: "24px" }}
              />
            </Card>
          </Col>
        </Row>

        {/* Table Card */}
        <Card>
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Pending KYC Applications
            </h3>
            <p className="text-gray-500 text-sm">
              Review, approve, or reject customer KYC submissions
            </p>
          </div>

          <Divider />

          {isLoading ? (
            <div className="py-12 flex justify-center">
              <Spin tip="Loading KYC records..." />
            </div>
          ) : kycRecords.length === 0 ? (
            <Empty
              description="No pending KYC applications found"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          ) : (
            <Table
              columns={columns}
              dataSource={kycRecords}
              rowKey={(record) => record.id || record.kycId || Math.random().toString()}
              size="middle"
              scroll={{ x: 1000 }}
              loading={isFetching}
              pagination={{
                current: currentPage,
                pageSize,
                total: totalCount,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} of ${total} records`,
                onChange: (page, size) => {
                  setCurrentPage(page);
                  setPageSize(size || 10);
                },
              }}
            />
          )}
        </Card>
      </div>

      {/* KYC Detail Drawer */}
      <Drawer
        title="KYC Application Details"
        placement="right"
        width={600}
        open={drawerVisible}
        onClose={() => {
          setDrawerVisible(false);
          setSelectedKycId(null);
        }}
        extra={
          <Space>
            <Button
              type="primary"
              icon={<FileDoneOutlined />}
              onClick={() => {
                if (currentKyc) handleOpenDecision(currentKyc);
              }}
              style={{ backgroundColor: "#065c28", borderColor: "#065c28" }}
            >
              Make Decision
            </Button>
          </Space>
        }
      >
        {isDetailLoading ? (
          <div className="flex justify-center py-12">
            <Spin tip="Loading details..." />
          </div>
        ) : kycDetail ? (
          <div className="space-y-6">
            {/* Customer Summary */}
            <div className="flex items-center gap-4 p-4 bg-green-50 rounded-lg">
              <div className="w-14 h-14 rounded-full bg-green-800 flex items-center justify-center text-white font-bold text-xl">
                {((currentKyc?.organizationName || currentKyc?.customerName || kycDetail.organizationName || kycDetail.customerName || "?")[0] || "?").toUpperCase()}
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {currentKyc?.organizationName || currentKyc?.customerName || kycDetail.organizationName || kycDetail.customerName || "N/A"}
                </h3>
                {kycDetail.email && <p className="text-gray-500 text-sm">{kycDetail.email}</p>}
                <div className="mt-1">{getStatusTag(kycDetail.status)}</div>
              </div>
            </div>

            <Divider />

            <Descriptions column={1} bordered size="small" title="KYC Information">

              {(kycDetail.organizationId || kycDetail.customerId) && (
                <Descriptions.Item label="Customer/Org ID">
                  <span className="font-mono text-xs">{kycDetail.organizationId || kycDetail.customerId}</span>
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Phone">
                {kycDetail.phone_number || kycDetail.phoneNumber || "N/A"}
              </Descriptions.Item>
              {kycDetail.business_type && (
                <Descriptions.Item label="Business Type">
                  <Tag color="purple">{kycDetail.business_type}</Tag>
                </Descriptions.Item>
              )}
              {kycDetail.industry && (
                <Descriptions.Item label="Industry">
                  {kycDetail.industry} {kycDetail.category ? `(${kycDetail.category})` : ""}
                </Descriptions.Item>
              )}
              {kycDetail.staff_size && (
                <Descriptions.Item label="Staff Size">
                  {kycDetail.staff_size}
                </Descriptions.Item>
              )}
              {kycDetail.projected_annual_volume && (
                <Descriptions.Item label="Annual Volume">
                  {Number(kycDetail.projected_annual_volume).toLocaleString()}
                </Descriptions.Item>
              )}
              {kycDetail.tin && (
                <Descriptions.Item label="TIN">
                  <span className="font-mono text-xs">{kycDetail.tin}</span>
                </Descriptions.Item>
              )}
              {kycDetail.settlement_account && (
                <Descriptions.Item label="Settlement Account">
                  <span className="font-mono text-xs">{kycDetail.settlement_account}</span>
                </Descriptions.Item>
              )}
              {kycDetail.business_address && (
                <Descriptions.Item label="Address">
                  {kycDetail.business_address}
                </Descriptions.Item>
              )}
              {kycDetail.business_url && (
                <Descriptions.Item label="Website">
                  <a href={kycDetail.business_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    {kycDetail.business_url}
                  </a>
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Document Type">
                <Tag color="blue">{kycDetail.documentType || "N/A"}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Document Number">
                {kycDetail.documentNumber || "N/A"}
              </Descriptions.Item>
              <Descriptions.Item label="Submitted At">
                {(kycDetail.created_at || kycDetail.submittedAt)
                  ? dayjs(kycDetail.created_at || kycDetail.submittedAt).format("MMMM DD, YYYY hh:mm A")
                  : "N/A"}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                {getStatusTag(kycDetail.status)}
              </Descriptions.Item>
              {kycDetail.approverName && (
                <Descriptions.Item label="Approver">
                  {kycDetail.approverName}
                </Descriptions.Item>
              )}
              {kycDetail.decision && (
                <Descriptions.Item label="Decision">
                  <Badge
                    status={
                      kycDetail.decision === "approved" ? "success" : "error"
                    }
                    text={kycDetail.decision}
                  />
                </Descriptions.Item>
              )}
              {kycDetail.collections_account && (
                <Descriptions.Item label="Collections Account">
                  {kycDetail.collections_account}
                </Descriptions.Item>
              )}
            </Descriptions>

            {/* Document Images */}
            {(kycDetail.selfieUrl ||
              kycDetail.documentFrontUrl ||
              kycDetail.documentBackUrl ||
              documents.length > 0) && (
              <>
                <Divider />
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    Uploaded Documents
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    {/* Legacy Document Fields */}
                    {kycDetail.selfieUrl && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Selfie</p>
                        <img
                          src={kycDetail.selfieUrl as string}
                          alt="Selfie"
                          className="w-full rounded-lg border border-gray-200 object-cover h-32"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display =
                              "none";
                          }}
                        />
                      </div>
                    )}
                    {kycDetail.documentFrontUrl && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">
                          Document Front
                        </p>
                        <img
                          src={kycDetail.documentFrontUrl as string}
                          alt="Document Front"
                          className="w-full rounded-lg border border-gray-200 object-cover h-32"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display =
                              "none";
                          }}
                        />
                      </div>
                    )}
                    {kycDetail.documentBackUrl && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">
                          Document Back
                        </p>
                        <img
                          src={kycDetail.documentBackUrl as string}
                          alt="Document Back"
                          className="w-full rounded-lg border border-gray-200 object-cover h-32"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display =
                              "none";
                          }}
                        />
                      </div>
                    )}
                    {/* New Documents Array */}
                    {documents.map((doc: any, index: number) => (
                      <div key={doc.id || index}>
                        <p className="text-xs text-gray-500 mb-1">
                          {doc.type || doc.name || `Document ${index + 1}`}
                        </p>
                        {doc.url?.match(/\.(pdf)$/i) ? (
                          <div className="w-full h-32 bg-gray-100 rounded-lg border border-gray-200 flex flex-col items-center justify-center">
                            <span className="text-gray-500 mb-2">PDF Document</span>
                            <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 text-xs hover:underline">
                              View File
                            </a>
                          </div>
                        ) : (
                          <img
                            src={doc.url as string}
                            alt={doc.type || `Document ${index + 1}`}
                            className="w-full rounded-lg border border-gray-200 object-cover h-32 cursor-pointer hover:opacity-80 transition-opacity"
                            onClick={() => window.open(doc.url, "_blank")}
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = "none";
                            }}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          <Empty description="No details available" />
        )}
      </Drawer>

      {/* Decision Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            <FileDoneOutlined className="text-[#065c28]" />
            <span>KYC Decision</span>
          </div>
        }
        open={decisionModalVisible}
        onCancel={() => setDecisionModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setDecisionModalVisible(false)}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={isUpdating}
            onClick={handleSubmitDecision}
            style={{ backgroundColor: "#065c28", borderColor: "#065c28" }}
          >
            Submit Decision
          </Button>,
        ]}
        width={500}
      >
        {currentKyc && (
          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium text-gray-700">
              Customer / Organization:{" "}
              <span className="text-gray-900">
                {currentKyc.organizationName || currentKyc.customerName || "N/A"}
              </span>
            </p>
          </div>
        )}
        <Form form={form} layout="vertical">
          <Form.Item
            name="decision"
            label="Decision"
            rules={[{ required: true, message: "Please select a decision" }]}
          >
            <Select placeholder="Select decision">
              <Option value="approved">
                <CheckCircleOutlined className="text-green-600 mr-2" />
                Approve
              </Option>
              <Option value="rejected">
                <CloseCircleOutlined className="text-red-600 mr-2" />
                Reject
              </Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="approverName"
            label="Approver Name"
            rules={[{ required: true, message: "Approver name is required" }]}
          >
            <Input placeholder="Enter approver name" />
          </Form.Item>
          <Form.Item
            name="approverId"
            label="Approver ID"
            rules={[{ required: true, message: "Approver ID is required" }]}
          >
            <Input placeholder="Enter approver ID" />
          </Form.Item>
          <Form.Item
            name="collections_account"
            label="Collections Account (optional)"
          >
            <Input placeholder="Enter collections account number" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default KycManagement;
