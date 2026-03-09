import { Card, Descriptions, Tag, Avatar, Row, Col, Typography, Divider, Button } from "antd";
import { UserOutlined, MailOutlined, BankOutlined, IdcardOutlined, DeploymentUnitOutlined, SafetyCertificateOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

const Profile = () => {
    // Try to get user data from sessionStorage, fallback to provided mock data
    const storedUser = JSON.parse(sessionStorage.getItem("user") || "{}");

    const profileData = {
        staffName: storedUser.staffName || "Israel Ikeazota",
        staffId: storedUser.staffId || "329",
        role: storedUser.role || "VIEWONLY",
        status: storedUser.status || "Active",
        department: storedUser.department || "001",
        branch: storedUser.branch || "204",
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <Title level={2}>My Profile</Title>
                    <Text type="secondary">Manage your account information and preferences</Text>
                </div>

                <Row gutter={[24, 24]}>
                    <Col xs={24} md={8}>
                        <Card className="text-center shadow-sm h-full">
                            <Avatar size={120} icon={<UserOutlined />} className="bg-green-50 text-[#065c28] mb-4" />
                            <Title level={4} className="mb-1">{profileData.staffName}</Title>
                            <Tag color={profileData.status === "Active" ? "green" : "red"} className="mb-4">
                                {profileData.status}
                            </Tag>
                            <Divider />
                            <div className="text-left space-y-4">
                                <div className="flex items-center gap-3">
                                    <SafetyCertificateOutlined className="text-[#065c28]" />
                                    <div>
                                        <Text type="secondary" className="block text-xs">Role</Text>
                                        <Text strong>{profileData.role}</Text>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <IdcardOutlined className="text-[#065c28]" />
                                    <div>
                                        <Text type="secondary" className="block text-xs">Staff ID</Text>
                                        <Text strong>{profileData.staffId}</Text>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </Col>

                    <Col xs={24} md={16}>
                        <Card title="Employment Details" className="shadow-sm">
                            <Descriptions column={1} bordered size="middle">
                                <Descriptions.Item label={<span className="flex items-center gap-2"><DeploymentUnitOutlined /> Department</span>}>
                                    {profileData.department}
                                </Descriptions.Item>
                                <Descriptions.Item label={<span className="flex items-center gap-2"><BankOutlined /> Branch Code</span>}>
                                    {profileData.branch}
                                </Descriptions.Item>
                                <Descriptions.Item label={<span className="flex items-center gap-2"><MailOutlined /> Email Address</span>}>
                                    <Text type="secondary">Not Provided</Text>
                                </Descriptions.Item>
                            </Descriptions>

                            <div className="mt-8">
                                <Title level={5}>Permissions</Title>
                                <Divider style={{ margin: "12px 0" }} />
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                                        <Text>Platform Access</Text>
                                        <Tag color="blue">Enabled</Tag>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                                        <Text>Transaction View</Text>
                                        <Tag color="blue">Enabled</Tag>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                                        <Text>Merchant Management</Text>
                                        <Tag color="orange">Read Only</Tag>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 flex justify-end gap-3">
                                <Button>Edit Profile</Button>
                                <Button type="primary" ghost>Change Password</Button>
                            </div>
                        </Card>
                    </Col>
                </Row>
            </div>
        </div>
    );
};

export default Profile;
