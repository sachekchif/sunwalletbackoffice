import { useState } from "react";
import { message } from "antd";

interface BusinessInfo {
  businessName: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  taxId?: string;
}

interface SecuritySettings {
  twoFactorEnabled: boolean;
}

interface BillingInfo {
  plan: "free" | "pro";
  status: "active" | "past_due" | "canceled";
  nextBillingDate?: string;
  paymentMethod: string;
}

export const useAccountSettings = () => {
  const [businessInfo] = useState<BusinessInfo>({
    businessName: "Acme Inc.",
    contactName: "John Doe",
    email: "john@acme.com",
    phone: "+1 (555) 123-4567",
    address: "123 Business St, San Francisco, CA 94107",
    taxId: "123-456-789",
  });

  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    twoFactorEnabled: false,
  });

  const [billingInfo] = useState<BillingInfo>({
    plan: "free",
    status: "active",
    nextBillingDate: "July 1, 2023",
    paymentMethod: "Visa ending in 4242",
  });

  const [loading, setLoading] = useState({
    business: false,
    security: false,
    billing: false,
  });

  const saveBusinessInfo = async (values: BusinessInfo) => {
    setLoading({ ...loading, business: true });
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      console.log("Business info saved:", values);
    } finally {
      setLoading({ ...loading, business: false });
    }
  };

  const toggle2FA = async (enabled: boolean) => {
    setLoading({ ...loading, security: true });
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));
      setSecuritySettings({ ...securitySettings, twoFactorEnabled: enabled });
    } finally {
      setLoading({ ...loading, security: false });
    }
  };

  const regenerateBackupCodes = async () => {
    setLoading({ ...loading, security: true });
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));
      message.info("New backup codes generated: ABC123, DEF456, GHI789");
    } finally {
      setLoading({ ...loading, security: false });
    }
  };

  const upgradePlan = async () => {
    setLoading({ ...loading, billing: true });
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 800));
      message.success("Upgraded to Pro plan!");
    } finally {
      setLoading({ ...loading, billing: false });
    }
  };

  const updatePaymentMethod = async () => {
    message.info("Redirecting to payment method update");
  };

  const viewInvoices = async () => {
    message.info("Showing invoice history");
  };

  return {
    businessInfo,
    securitySettings,
    billingInfo,
    loading,
    saveBusinessInfo,
    toggle2FA,
    regenerateBackupCodes,
    upgradePlan,
    updatePaymentMethod,
    viewInvoices,
  };
};
