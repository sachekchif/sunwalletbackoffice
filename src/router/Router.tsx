import { createBrowserRouter } from "react-router-dom";
import { lazy, Suspense } from "react";
import Loader from "../components/Loader";
import AppLayout from "../components/AppLayout";
import { RiDashboardHorizontalFill } from "react-icons/ri";
import { FaPaperPlane, FaRegPaperPlane } from "react-icons/fa6";
import ProtectedRoutes from "../Utils/ProtectedRoutes";
import { MdAccountBalance, MdOutlineAccountBalance } from "react-icons/md";
import { SafetyCertificateOutlined, AuditOutlined } from "@ant-design/icons";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const preloadComponent = (factory: () => Promise<any>) => {
  const LazyComponent = lazy(factory);
  return {
    LazyComponent,
    preload: factory,
  };
};

const LoginPage = preloadComponent(() => import("../pages/Login"));
const Dashboard = preloadComponent(
  () => import("../pages/Dashboard/newInterface"),
);
const MerchantDetails = preloadComponent(
  () => import("../pages/MerchantDetails"),
);
const VirtualAccountDetails = preloadComponent(
  () => import("../pages/VirtualAccountDetails"),
);
const Transactions = preloadComponent(() => import("../pages/Transactions"));
const Customers = preloadComponent(() => import("../pages/Customers"));
const BillPayments = preloadComponent(() => import("../pages/BillPayments"));
const Profile = preloadComponent(() => import("../pages/Profile"));
const NotFoundPage = preloadComponent(() => import("../pages/NotFoundPage"));
const KycManagement = preloadComponent(() => import("../pages/KycManagement"));
const ActivityLogs = preloadComponent(() => import("../pages/ActivityLogs"));

export const routeConfig = [
  {
    path: "/login",
    element: (
      <Suspense fallback={<Loader />}>
        <LoginPage.LazyComponent />
      </Suspense>
    ),
    hideFromSidebar: true,
  },
  {
    path: "/",
    element: (
      <ProtectedRoutes>
        <AppLayout />
      </ProtectedRoutes>
    ),
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<Loader />}>
            <Dashboard.LazyComponent />
          </Suspense>
        ),
        sidebar: {
          name: "Merchants",
          icon: <RiDashboardHorizontalFill className="text-lg" />,
          activeIcon: <RiDashboardHorizontalFill className="text-lg" />,
          section: "main",
        },
      },
      {
        path: "/merchants/:id",
        element: (
          <Suspense fallback={<Loader />}>
            <MerchantDetails.LazyComponent />
          </Suspense>
        ),
        // No sidebar item for details page - it will inherit the parent's active state
      },
      {
        path: "/merchants/:merchantId/accounts/:accountId",
        element: (
          <Suspense fallback={<Loader />}>
            <VirtualAccountDetails.LazyComponent />
          </Suspense>
        ),
        // No sidebar item for virtual account details page
      },
      {
        path: "/customers",
        element: (
          <Suspense fallback={<Loader />}>
            <Customers.LazyComponent />
          </Suspense>
        ),
        sidebar: {
          name: "Virtual Accounts",
          icon: <MdOutlineAccountBalance className="text-lg" />,
          activeIcon: <MdAccountBalance className="text-lg" />,
          section: "main",
        },
      },
      {
        path: "/transactions",
        element: (
          <Suspense fallback={<Loader />}>
            <Transactions.LazyComponent />
          </Suspense>
        ),
        sidebar: {
          name: "Transactions",
          icon: <FaRegPaperPlane className="text-lg" />,
          activeIcon: <FaPaperPlane className="text-lg" />,
          section: "main",
        },
      },
      {
        path: "/bill-payments",
        element: (
          <Suspense fallback={<Loader />}>
            <BillPayments.LazyComponent />
          </Suspense>
        ),
        sidebar: {
          name: "Bill Payments",
          icon: <FaRegPaperPlane className="text-lg" />, // Temporary, will change if needed
          activeIcon: <FaPaperPlane className="text-lg" />,
          section: "main",
        },
      },
      {
        path: "/profile",
        element: (
          <Suspense fallback={<Loader />}>
            <Profile.LazyComponent />
          </Suspense>
        ),
      },
      {
        path: "/kyc-management",
        element: (
          <Suspense fallback={<Loader />}>
            <KycManagement.LazyComponent />
          </Suspense>
        ),
        sidebar: {
          name: "KYC Management",
          icon: <SafetyCertificateOutlined style={{ fontSize: "1.125rem" }} />,
          activeIcon: <SafetyCertificateOutlined style={{ fontSize: "1.125rem" }} />,
          section: "main",
        },
      },
      {
        path: "/activity-logs",
        element: (
          <Suspense fallback={<Loader />}>
            <ActivityLogs.LazyComponent />
          </Suspense>
        ),
        sidebar: {
          name: "Activity Logs",
          icon: <AuditOutlined style={{ fontSize: "1.125rem" }} />,
          activeIcon: <AuditOutlined style={{ fontSize: "1.125rem" }} />,
          section: "main",
        },
      },

      // {
      //   path: '/logs',
      //   element: (
      //     <Suspense fallback={<Loader />}>
      //       <Logs.LazyComponent />
      //     </Suspense>
      //   ),
      //   sidebar: {
      //     name: 'Logs',
      //     icon: <FiFileText className="text-lg" />,
      //     activeIcon: <FiFileText className="text-lg" />,
      //     section: 'main'
      //   }
      // },
      // {
      //   path: '/settings',
      //   element: (
      //     <Suspense fallback={<Loader />}>
      //       <Settings.LazyComponent />
      //     </Suspense>
      //   ),
      //   sidebar: {
      //     name: 'Settings',
      //     icon: <FiSettings className="text-lg" />,
      //     activeIcon: <FiSettings className="text-lg" />,
      //     section: 'main'
      //   }
      // }
    ],
  },
  {
    path: "*",
    element: (
      <Suspense fallback={<Loader />}>
        <NotFoundPage.LazyComponent />
      </Suspense>
    ),
    hideFromSidebar: true,
  },
];

export const router = createBrowserRouter(routeConfig, {
  basename: "/sunwalletbackoffice/",
});

export const ROUTES = {
  LOGIN: "/login",
  HOME: "/",
  DASHBOARD: "/",
  MERCHANT_DETAILS: (id: string) => `/merchants/${id}`,
  VIRTUAL_ACCOUNT_DETAILS: (merchantId: string, accountId: string) =>
    `/merchants/${merchantId}/accounts/${accountId}`,
  TRANSACTIONS: "/transactions",
  CUSTOMERS: "/customers",
  BILL_PAYMENTS: "/bill-payments",
  KYC_MANAGEMENT: "/kyc-management",
  ACTIVITY_LOGS: "/activity-logs",
  LOGS: "/logs",
  SETTINGS: "/settings",
  PROFILE: "/profile",
};

export interface SidebarItem {
  name: string;
  path: string;
  icon: React.ReactNode;
  activeIcon: React.ReactNode;
  section: string;
}

export interface SidebarSection {
  section: string;
  items: SidebarItem[];
}

export const getSidebarItems = (): SidebarSection[] => {
  const sections: { [key: string]: SidebarItem[] } = {};

  routeConfig.forEach((route) => {
    if (route.children) {
      route.children.forEach((childRoute) => {
        if (
          childRoute.sidebar &&
          !("hideFromSidebar" in childRoute && childRoute.hideFromSidebar)
        ) {
          const { section } = childRoute.sidebar;
          sections[section] = sections[section] || [];
          sections[section].push({
            ...childRoute.sidebar,
            path: childRoute.path || "/", // For index route
          });
        }
      });
    }
  });

  return Object.entries(sections).map(([section, items]) => ({
    section,
    items,
  }));
};
