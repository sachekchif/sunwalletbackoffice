import {
  Button,
  Card,
  Divider,
  Space,
  Switch,
  Tag,
  Typography,
  message,
  Popover,
} from "antd";
import {
  LockOutlined,
  SafetyOutlined,
  QrcodeOutlined,
} from "@ant-design/icons";
import { useState } from "react";

const { Title, Text } = Typography;

interface SecuritySectionProps {
  twoFactorEnabled: boolean;
  onToggle2FA: (enabled: boolean) => Promise<void>;
  onRegenerateBackupCodes: () => Promise<void>;
}

export const SecuritySection = ({
  twoFactorEnabled,
  onToggle2FA,
  onRegenerateBackupCodes,
}: SecuritySectionProps) => {
  const [loading, setLoading] = useState<"2fa" | "backup-codes" | null>(null);

  const handleToggle2FA = async (checked: boolean) => {
    setLoading("2fa");
    try {
      await onToggle2FA(checked);
      message.success(
        checked
          ? "Two-factor authentication enabled"
          : "Two-factor authentication disabled",
      );
    } catch {
      message.error("Failed to update two-factor authentication");
    } finally {
      setLoading("2fa");
    }
  };

  const handleRegenerateBackupCodes = async () => {
    setLoading("backup-codes");
    try {
      await onRegenerateBackupCodes();
      message.success("Backup codes regenerated");
    } catch {
      message.error("Failed to regenerate backup codes");
    } finally {
      setLoading("backup-codes");
    }
  };

  return (
    <Card className="mt-6">
      <Title level={4} className="mb-6">
        Security Settings
      </Title>

      <div className="flex justify-between items-center mb-4">
        <Space>
          <SafetyOutlined className="text-lg" />
          <Text strong>Two-Factor Authentication (2FA)</Text>
          {twoFactorEnabled ? (
            <Tag color="green">Enabled</Tag>
          ) : (
            <Tag color="red">Disabled</Tag>
          )}
        </Space>
        <Switch
          checked={twoFactorEnabled}
          onChange={handleToggle2FA}
          loading={loading === "2fa"}
        />
      </div>

      {twoFactorEnabled && (
        <>
          <Text type="secondary" className="block mb-4">
            Two-factor authentication adds an extra layer of security to your
            account. You'll need to enter a code from your authenticator app
            when logging in.
          </Text>

          <Space>
            <Button icon={<QrcodeOutlined />} type="primary">
              Set Up Authenticator App
            </Button>

            <Popover
              title="Regenerate Backup Codes?"
              content={
                <div>
                  <p>This will invalidate your current backup codes.</p>
                  <Button
                    danger
                    onClick={handleRegenerateBackupCodes}
                    loading={loading === "backup-codes"}
                  >
                    Confirm Regenerate
                  </Button>
                </div>
              }
            >
              <Button
                icon={<LockOutlined />}
                loading={loading === "backup-codes"}
              >
                Regenerate Backup Codes
              </Button>
            </Popover>
          </Space>
        </>
      )}

      <Divider />

      <div className="flex justify-between items-center">
        <Space>
          <LockOutlined className="text-lg" />
          <Text strong>Password</Text>
        </Space>
        <Button type="default">Change Password</Button>
      </div>
    </Card>
  );
};
