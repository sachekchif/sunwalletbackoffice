export const dashboardData = {
    totalMerchants: 1243,
    newMerchantsToday: 24,
    newMerchantsWeek: 142,
    apiCallsToday: 12432,
    apiCallsWeek: 84321,
    errorRate: 0.42,
    activeTickets: 7,
    successRate: 99.58,
  };
  
  export const apiUsageData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"],
    datasets: [
      {
        label: "API Calls (thousands)",
        data: [12, 19, 15, 28, 24, 32, 41],
        borderColor: "#012b11",
        backgroundColor: "rgba(26, 86, 50, 0.1)",
        tension: 0.3,
        fill: true,
      },
    ],
  };
  
  export const merchantGrowthData = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [
      {
        label: "New Merchants",
        data: [5, 8, 6, 12, 9, 4, 7],
        backgroundColor: "#01491d",
        borderRadius: 4,
      },
    ],
  };
  
  export const recentErrors = [
    {
      key: "1",
      merchant: "Acme Inc",
      endpoint: "/transactions",
      error: "Timeout",
      time: "2 hours ago",
      status: "critical",
    },
    {
      key: "2",
      merchant: "Beta Corp",
      endpoint: "/verification",
      error: "Invalid API key",
      time: "5 hours ago",
      status: "warning",
    },
  ];
  
  export const supportTickets = [
    {
      key: "1",
      id: "TKT-1001",
      subject: "API Integration Issue",
      status: "Open",
      priority: "High",
    },
    {
      key: "2",
      id: "TKT-1002",
      subject: "Dashboard Bug",
      status: "In Progress",
      priority: "Medium",
    },
  ];
  
  export const recentMerchants = [
    {
      key: "1",
      name: "Acme Inc",
      dateAdded: "2 hours ago",
      plan: "Enterprise",
      status: "Active",
    },
    {
      key: "2",
      name: "Beta Corp",
      dateAdded: "5 hours ago",
      plan: "Pro",
      status: "Pending",
    },
    {
      key: "3",
      name: "Gamma LLC",
      dateAdded: "1 day ago",
      plan: "Starter",
      status: "Active",
    },
  ];
  
  export const recentApis = [
    {
      key: "1",
      endpoint: "/transactions",
      method: "POST",
      calls: 1243,
      successRate: "99.2%",
      merchant: "Acme Inc" // Added merchant field
    },
    {
      key: "2",
      endpoint: "/verification",
      method: "GET",
      calls: 843,
      successRate: "98.7%",
      merchant: "Beta Corp" // Added merchant field
    },
    {
      key: "3",
      endpoint: "/balance",
      method: "GET",
      calls: 621,
      successRate: "99.8%",
      merchant: "Gamma LLC" // Added merchant field
    },
  ];
  
  export const apiDocumentation = [
    {
      key: "1",
      title: "Authentication",
      description: "How to authenticate API requests",
      link: "/docs/auth",
    },
    {
      key: "2",
      title: "Transaction API",
      description: "Process payments and check status",
      link: "/docs/transactions",
    },
    {
      key: "3",
      title: "Verification API",
      description: "Verify customer details",
      link: "/docs/verification",
    },
  ];