import { useState } from "react";
import { 
  Button, 
  Card, 
  Input, 
  Tabs, 
  Typography,
  message 
} from "antd";
import { SearchOutlined, PlusOutlined, ApiOutlined } from "@ant-design/icons";
import { AppLayout } from "../../components/AppLayout";
import { API } from "../../types/api.types";
import AvailableAPIs from "../../components/ApiMarketPlac/apiData";
import { ApiTable } from "../../components/ApiMarketPlac/ApiTable";
import { ApiCard } from "../../components/ApiMarketPlac/ApiCard";
import { ApiDetailsDrawer } from "../../components/ApiMarketPlac/ApiDetailsDrawer";

const { Text, Title } = Typography;
const { TabPane } = Tabs;

export const APIMarketplacePage = () => {
  const [searchText, setSearchText] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [selectedAPI, setSelectedAPI] = useState<API | null>(null);
  const [loading, setLoading] = useState(false);

  const filteredAPIs = AvailableAPIs.filter(api =>
    api.name.toLowerCase().includes(searchText.toLowerCase()) ||
    api.description.toLowerCase().includes(searchText.toLowerCase()) ||
    api.category.toLowerCase().includes(searchText.toLowerCase())
  );

  const subscribedAPIs = AvailableAPIs.filter(api => api.subscribed);
  const recommendedAPIs = AvailableAPIs.filter(api => !api.subscribed).slice(0, 2);

  const showDrawer = (api: API) => setSelectedAPI(api);
  const closeDrawer = () => setSelectedAPI(null);

  const handleSubscribe = async (apiId: string, subscribe: boolean) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      const action = subscribe ? 'subscribed to' : 'unsubscribed from';
      message.success(`Successfully ${action} ${AvailableAPIs.find(a => a.id === apiId)?.name}`);
      
      const apiIndex = AvailableAPIs.findIndex(a => a.id === apiId);
      if (apiIndex !== -1) {
        AvailableAPIs[apiIndex].subscribed = subscribe;
        if (subscribe) AvailableAPIs[apiIndex].usage = 0;
      }
    } catch (error) {
      message.error('Failed to update subscription');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (apiId: string, status: "live" | "test") => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      const apiIndex = AvailableAPIs.findIndex(a => a.id === apiId);
      if (apiIndex !== -1) {
        AvailableAPIs[apiIndex].status = status;
        message.success(`API status updated to ${status} mode`);
      }
    } catch (error) {
      message.error('Failed to update API status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex justify-between items-center">
          <div>
            <Title level={2} className="mb-1">API Marketplace</Title>
            <Text type="secondary">Browse and manage API integrations</Text>
          </div>
        </div>

        {/* Search Filter */}
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <Input
            placeholder="Search APIs by name, description or category..."
            prefix={<SearchOutlined className="text-gray-500" />}
            value={searchText}
            size="large"
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full md:w-96 h-12"
          />
        </div>

        {/* Tabs for different views */}
        <Tabs activeKey={activeTab} onChange={setActiveTab} className="api-marketplace-tabs">
          <TabPane tab="All APIs" key="all">
            <Card className="shadow-sm rounded-lg border border-gray-200 !mt-4" bodyStyle={{ padding: 0 }}>
              <ApiTable 
                data={filteredAPIs} 
                onViewDetails={showDrawer}
                onSubscribe={handleSubscribe}
              />
            </Card>
          </TabPane>
          
          <TabPane tab="My Subscriptions" key="subscriptions">
            {subscribedAPIs.length > 0 ? (
              <Card className="shadow-sm rounded-lg border border-gray-200 !mt-4" bodyStyle={{ padding: 0 }}>
                <ApiTable 
                  data={subscribedAPIs} 
                  onViewDetails={showDrawer}
                  onSubscribe={handleSubscribe}
                />
              </Card>
            ) : (
              <EmptyState 
                icon={<ApiOutlined />}
                title="No API Subscriptions"
                description="You haven't subscribed to any APIs yet"
                action={
                  <Button 
                    type="primary" 
                    onClick={() => setActiveTab("all")}
                    icon={<PlusOutlined />}
                  >
                    Browse APIs
                  </Button>
                }
              />
            )}
          </TabPane>
          
          <TabPane tab="Recommended" key="recommended">
            {recommendedAPIs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                {recommendedAPIs.map(api => (
                  <ApiCard 
                    key={api.id}
                    api={api}
                    onViewDetails={showDrawer}
                    onSubscribe={(id) => handleSubscribe(id, true)}
                  />
                ))}
              </div>
            ) : (
              <EmptyState 
                icon={<ApiOutlined />}
                title="No Recommendations"
                description="You're already subscribed to all recommended APIs"
              />
            )}
          </TabPane>
        </Tabs>
      </div>

      {/* API Details Drawer */}
      <ApiDetailsDrawer
        api={selectedAPI}
        visible={!!selectedAPI}
        loading={loading}
        onClose={closeDrawer}
        onSubscribe={handleSubscribe}
        onToggleStatus={handleToggleStatus}
      />
    </AppLayout>
  );
};

// Helper component for empty states
const EmptyState = ({ icon, title, description, action }: { 
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) => (
  <Card className="mt-4">
    <div className="text-center py-8">
      <div className="text-4xl text-gray-400 mb-4">{icon}</div>
      <Title level={4} className="mb-2">{title}</Title>
      <Text type="secondary">{description}</Text>
      {action && <div className="mt-4">{action}</div>}
    </div>
  </Card>
);

export default APIMarketplacePage;