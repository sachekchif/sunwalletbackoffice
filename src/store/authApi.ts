// store/authApi.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Login Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  statuscode: string;
  statusmessage: string;
  role: string | null;
  status: string | null;
  staffName: string | null;
  department: string | null;
  staffId: string | null;
  branch: string | null;
}

// Company Types
export interface Company {
  id: string;
  parent_id: string;
  collections_Account: string | null;
  parent_name: string;
  isAgent: boolean | null;
  customerCount: number;
  email?: string;
  phone?: string;
  address?: string;
  status?: string;
  business_name?: string;
  created_at?: string;
  updated_at?: string;
  description?: string;
  website?: string;
  location?: string;
  verified?: boolean;
}

export interface CompaniesResponse {
  statusCode: string;
  statusMessage: string;
  data: {
    data: Company[];
    total: number;
    page: number;
    pageSize: number;
  };
}

export interface CompaniesRequest {
  page?: number;
  pageSize?: number;
  parent_name?: string;
  parent_id?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  search?: string;
}

// Customer Types
export interface Customer {
  id: string;
  account_number: string;
  first_name: string;
  last_name: string;
  middle_name: string | null;
  status: string;
  tier: number;
  parent_company_id: string;
  balance: number;
  phone_number: string;
  date_of_birth: string;
  address: string;
  date_created: string;
  date_time_created: string;
  lga: string;
  state: string;
  street: string;
  email: string;
  customer_Name: string;
  upgrade_Status: string | null;
  collections_Account: string | null;
  deleted: boolean | null;
  isAgent: boolean;
  expiresAt: string | null;
  isUsed: boolean | null;
  merchantId: string | null;
  business_Name: string;
}

export interface CustomersResponse {
  statusCode: string;
  statusMessage: string;
  data: {
    data: Customer[];
    total: number;
    page: number;
    pageSize: number;
  };
}

export interface CustomersRequest {
  page?: number;
  pageSize?: number;
  parent_company_id?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  account_number?: string;
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  account_status?: string;
  tier?: string;
  business_Name?: string;
}

// Transaction Types
export interface Transaction {
  id: string;
  customer_id: string;
  originator_account_number: string;
  originator_account_name: string;
  beneficiary_account_number: string;
  beneficiary_account_name: string;
  narration: string;
  amount: number;
  status: string;
  transaction_type: "Credit" | "Debit";
  date_created_time: string;
  transaction_id: string;
  sessionId: string;
  parentId: string;
  activityType: string;
  notificationStatus?: string;
  // Optional fields for UI details
  originator_bank?: string;
  originator_bank_name?: string;
  beneficiary_bank?: string;
  beneficiary_bank_name?: string;
  reference?: string;
  category?: string;
  channel?: string;
  payment_method?: string;
}

export interface TransactionsResponse {
  statusCode: string;
  statusMessage: string;
  data: {
    data: Transaction[];
    total: number;
    page: number;
    pageSize: number;
  };
}

export interface TransactionsRequest {
  page?: number;
  pageSize?: number;
  customer_id?: string;
  parent_id?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  transaction_type?: "Credit" | "Debit";
  status?: string;
  fromDate?: string;
  toDate?: string;
  search?: string;
  session_id?: string;
}

export interface ApiError {
  status: number;
  data: {
    statuscode?: string;
    statusmessage?: string;
    error?: string;
  };
}

export interface AllTransactionsRequest {
  page?: number;
  pageSize?: number;
  customer_id?: string;
  parent_id?: string;
  merchant_id?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  transaction_type?: "Credit" | "Debit";
  status?: string;
  fromDate?: string;
  toDate?: string;
  search?: string;
  session_id?: string;
  originator_account_number?: string;
  beneficiary_account_number?: string;
  min_amount?: number;
  max_amount?: number;
  notificationStatus?: string;
}

// KYC Types
export interface KycRecord {
  id?: string;
  kycId?: string;
  customerId?: string;
  customerName?: string;
  organizationId?: string;
  organizationName?: string;
  phoneNumber?: string;
  email?: string;
  status: string;
  submittedAt?: string;
  created_at?: string;
  updated_at?: string;
  documentType?: string;
  documentNumber?: string;
  selfieUrl?: string;
  documentFrontUrl?: string;
  documentBackUrl?: string;
  approverName?: string;
  approverId?: string;
  collections_account?: string;
  decision?: string;
  
  // Detail fields
  projected_annual_volume?: string;
  staff_size?: string;
  industry?: string;
  category?: string;
  business_type?: string;
  settlement_account?: string;
  phone_number?: string;
  business_address?: string;
  business_desc?: string;
  business_url?: string;
  tin?: string;
  
  [key: string]: unknown;
}

export interface KycListResponse {
  data: KycRecord[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface KycDocument {
  id?: string;
  type?: string;
  url?: string;
  [key: string]: unknown;
}

export interface KycDetailData {
  kyc: KycRecord;
  documents?: KycDocument[];
}

export interface KycByIdResponse {
  data: KycDetailData;
  statusCode?: string;
  statusMessage?: string;
}

export interface UpdateKycStatusRequest {
  kycId: string;
  decision: string;
  approverName: string;
  approverId: string;
  collections_account: string;
}

export interface UpdateKycStatusResponse {
  statusCode: string;
  statusMessage: string;
  data?: unknown;
}

// Activity Log Types
export interface ActivityLog {
  id?: string;
  activityType?: string;
  description?: string;
  performedBy?: string;
  userId?: string;
  createdAt?: string;
  timestamp?: string;
  [key: string]: unknown;
}

export interface ActivityLogsResponse {
  statusCode: string;
  statusMessage: string;
  data: {
    data?: ActivityLog[];
    total?: number;
    page?: number;
    pageSize?: number;
  } | null;
}

export interface ActivityLogsRequest {
  page?: number;
  pageSize?: number;
  sortOrder?: "asc" | "desc";
}

// Create Account Types
export interface CreateAccountRequest {
  phoneNumber: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  dateOfBirth: string;
  lga: string;
  street: string;
  state: string;
  email: string;
  bvn: string;
  businessName?: string;
  parentId: string;
}

export interface CreateAccountResponse {
  statusCode: string;
  statusMessage: string;
  data?: unknown;
}

// Transaction Report Types
export interface TransactionReportRequest {
  startDate: string;
  endDate: string;
}

// Biller Types
export interface Biller {
  id: string;
  transactionId: string | null;
  customer_id: string;
  amount: string;
  billerSlug: string;
  paymentReference: string;
  channel: string;
  phoneNumber: string | null;
  customerName: string;
  packageSlug: string;
  subCategoryBiller: string;
  billerType: string;
  status: string;
  date_created_time: string;
  activityType: string;
}

export interface BillersResponse {
  statusCode: string;
  statusMessage: string;
  data: {
    data: Biller[];
    total: number;
    page: number;
    pageSize: number;
  };
}

export interface BillersRequest {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  billerType?: string;
  status?: string;
  customer_id?: string;
  payment_reference?: string;
  fromDate?: string;
  toDate?: string;
}

// Create API
export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://10.11.200.44/TrustWalletDashboardAPI/api/",
    prepareHeaders: (headers) => {
      headers.set("Content-Type", "application/json");
      const token =
        sessionStorage.getItem("token") || localStorage.getItem("token");
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ["Companies", "Auth", "Customers", "Transactions", "Billers", "KYC", "Activities"],
  endpoints: (builder) => ({
    // Login endpoint
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: "users/login",
        method: "POST",
        body: credentials,
      }),
      transformResponse: (response: LoginResponse) => {
        if (response.statuscode === "00") {
          const userData = {
            staffId: response.staffId,
            staffName: response.staffName,
            role: response.role,
            department: response.department,
            branch: response.branch,
            status: response.status,
          };
          sessionStorage.setItem("user", JSON.stringify(userData));

          const token = `auth-token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          sessionStorage.setItem("token", token);
        }
        return response;
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transformErrorResponse: (response: { status: number; data: any }) => {
        return {
          status: response.status,
          data: response.data,
        };
      },
      invalidatesTags: ["Auth"],
    }),

    // Get companies with pagination
    getCompanies: builder.query<CompaniesResponse, CompaniesRequest>({
      query: (params) => {
        const {
          page = 1,
          pageSize = 10,
          parent_name,
          parent_id,
          sortBy,
          sortOrder,
          search,
        } = params;

        const queryParams = new URLSearchParams();
        queryParams.append("page", page.toString());
        queryParams.append("pageSize", pageSize.toString());

        if (parent_name) queryParams.append("parent_name", parent_name);
        if (parent_id) queryParams.append("parent_id", parent_id);
        if (sortBy) queryParams.append("sortBy", sortBy);
        if (sortOrder) queryParams.append("sortOrder", sortOrder);
        if (search) queryParams.append("search", search);

        const url = `companies?${queryParams.toString()}`;
        console.log("Companies API URL:", url);
        return {
          url,
          method: "GET",
        };
      },
      providesTags: ["Companies"],
    }),

    // Get customers endpoint
    getCustomers: builder.query<CustomersResponse, CustomersRequest>({
      query: (params) => {
        const {
          page = 1,
          pageSize = 10,
          parent_company_id,
          sortBy,
          sortOrder,
          account_number,
          first_name,
          last_name,
          phone_number,
          account_status,
          tier,
          business_Name,
        } = params;

        const queryParams = new URLSearchParams();
        queryParams.append("page", page.toString());
        queryParams.append("pageSize", pageSize.toString());

        if (parent_company_id)
          queryParams.append("parent_company_id", parent_company_id);
        if (sortBy) queryParams.append("sortBy", sortBy);
        if (sortOrder) queryParams.append("sortOrder", sortOrder);
        if (account_number)
          queryParams.append("account_number", account_number);
        if (first_name) queryParams.append("first_name", first_name);
        if (last_name) queryParams.append("last_name", last_name);
        if (phone_number) queryParams.append("phone_number", phone_number);
        if (account_status)
          queryParams.append("account_status", account_status);
        if (tier) queryParams.append("tier", tier);
        if (business_Name) queryParams.append("business_Name", business_Name);

        const url = `customers?${queryParams.toString()}`;
        console.log("Customers API URL:", url);
        return {
          url,
          method: "GET",
        };
      },
      providesTags: (result) =>
        result
          ? [
            ...result.data.data.map(({ id }) => ({
              type: "Customers" as const,
              id,
            })),
            { type: "Customers", id: "LIST" },
          ]
          : [{ type: "Customers", id: "LIST" }],
    }),

    // Get transactions endpoint
    getTransactions: builder.query<TransactionsResponse, TransactionsRequest>({
      query: (params) => {
        const {
          page = 1,
          pageSize = 10,
          customer_id,
          parent_id,
          sortBy,
          sortOrder = "desc",
          transaction_type,
          status,
          fromDate,
          toDate,
          search,
        } = params;

        const queryParams = new URLSearchParams();
        queryParams.append("page", page.toString());
        queryParams.append("pageSize", pageSize.toString());

        if (customer_id) queryParams.append("customer_id", customer_id);
        if (parent_id) queryParams.append("parent_id", parent_id);
        if (sortBy) queryParams.append("sortBy", sortBy);
        if (sortOrder) queryParams.append("sortOrder", sortOrder);
        if (transaction_type)
          queryParams.append("transaction_type", transaction_type);
        if (status) queryParams.append("status", status);
        if (fromDate) queryParams.append("fromDate", fromDate);
        if (toDate) queryParams.append("toDate", toDate);
        if (search) queryParams.append("search", search);
        if (params.session_id)
          queryParams.append("session_id", params.session_id);

        const url = `transactions?${queryParams.toString()}`;
        console.log("Transactions API URL:", url);
        return {
          url,
          method: "GET",
        };
      },
      providesTags: (result) =>
        result
          ? [
            ...result.data.data.map(({ id }) => ({
              type: "Transactions" as const,
              id,
            })),
            { type: "Transactions", id: "LIST" },
          ]
          : [{ type: "Transactions", id: "LIST" }],
    }),
    // Get all transactions with comprehensive filtering
    getAllTransactions: builder.query<
      TransactionsResponse,
      AllTransactionsRequest
    >({
      query: (params) => {
        const {
          page = 1,
          pageSize = 10,
          customer_id,
          parent_id,
          merchant_id,
          sortBy,
          sortOrder = "desc",
          transaction_type,
          status,
          fromDate,
          toDate,
          search,
          originator_account_number,
          beneficiary_account_number,
          min_amount,
          max_amount,
          notificationStatus,
        } = params;

        const queryParams = new URLSearchParams();
        queryParams.append("page", page.toString());
        queryParams.append("pageSize", pageSize.toString());

        // Add all optional parameters
        if (customer_id) queryParams.append("customer_id", customer_id);
        if (parent_id) queryParams.append("parent_id", parent_id);
        if (merchant_id) queryParams.append("merchant_id", merchant_id);
        if (sortBy) queryParams.append("sortBy", sortBy);
        if (sortOrder) queryParams.append("sortOrder", sortOrder);
        if (transaction_type)
          queryParams.append("transaction_type", transaction_type);
        if (status) queryParams.append("status", status);
        if (fromDate) queryParams.append("fromDate", fromDate);
        if (toDate) queryParams.append("toDate", toDate);
        if (search) queryParams.append("search", search);
        if (params.session_id)
          queryParams.append("session_id", params.session_id);
        if (originator_account_number)
          queryParams.append(
            "originator_account_number",
            originator_account_number,
          );
        if (beneficiary_account_number)
          queryParams.append(
            "beneficiary_account_number",
            beneficiary_account_number,
          );
        if (min_amount !== undefined)
          queryParams.append("min_amount", min_amount.toString());
        if (max_amount !== undefined)
          queryParams.append("max_amount", max_amount.toString());
        if (notificationStatus)
          queryParams.append("notificationStatus", notificationStatus);

        const url = `transactions?${queryParams.toString()}`;
        console.log("All Transactions API URL:", url);
        return {
          url,
          method: "GET",
        };
      },
      providesTags: (result) =>
        result
          ? [
            ...result.data.data.map(({ id }) => ({
              type: "Transactions" as const,
              id,
            })),
            { type: "Transactions", id: "ALL_LIST" },
          ]
          : [{ type: "Transactions", id: "ALL_LIST" }],
    }),

    // Get billers endpoint
    getBillers: builder.query<BillersResponse, BillersRequest>({
      query: (params) => {
        const {
          page = 1,
          pageSize = 10,
          sortBy,
          sortOrder = "desc",
          billerType,
          status,
          customer_id,
        } = params;

        const queryParams = new URLSearchParams();
        queryParams.append("page", page.toString());
        queryParams.append("pageSize", pageSize.toString());
        if (sortBy) queryParams.append("sortBy", sortBy);
        queryParams.append("sortOrder", sortOrder);

        if (billerType) queryParams.append("billerType", billerType);
        if (status) queryParams.append("status", status);
        if (customer_id) queryParams.append("customer_id", customer_id);
        if (params.payment_reference)
          queryParams.append("payment_reference", params.payment_reference);
        if (params.fromDate) queryParams.append("fromDate", params.fromDate);
        if (params.toDate) queryParams.append("toDate", params.toDate);

        return {
          url: `billers?${queryParams.toString()}`,
          method: "GET",
        };
      },
      providesTags: (result) =>
        result
          ? [
            ...result.data.data.map(({ id }) => ({
              type: "Billers" as const,
              id,
            })),
            { type: "Billers", id: "LIST" },
          ]
          : [{ type: "Billers", id: "LIST" }],
    }),

    resendNotification: builder.mutation<
      { statusCode: string; statusMessage: string },
      { staffId: string; transactionId: string }
    >({
      query: (body) => ({
        url: "transactions/resend-notification",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Transactions"],
    }),

    // Fetch all pending KYC
    getAllPendingKyc: builder.query<KycListResponse, { pageNumber?: number; pageSize?: number }>({
      query: ({ pageNumber = 1, pageSize = 10 } = {}) => ({
        url: `admin/fetch-all-pending-kyc?pageNumber=${pageNumber}&pageSize=${pageSize}`,
        method: "GET",
      }),
      providesTags: [{ type: "KYC", id: "LIST" }],
    }),

    // Fetch KYC by ID
    getKycById: builder.query<KycByIdResponse, { id: string }>({
      query: ({ id }) => ({
        url: `admin/fetch-kyc-by-id?id=${encodeURIComponent(id)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, { id }) => [{ type: "KYC", id }],
    }),

    // Update KYC status
    updateKycStatus: builder.mutation<UpdateKycStatusResponse, UpdateKycStatusRequest>({
      query: (body) => ({
        url: "admin/update-kyc-status",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "KYC", id: "LIST" }],
    }),

    // Fetch activity logs
    getActivityLogs: builder.query<ActivityLogsResponse, ActivityLogsRequest>({
      query: ({ page = 1, pageSize = 10, sortOrder = "desc" } = {}) => ({
        url: `activities?page=${page}&pageSize=${pageSize}&sortOrder=${sortOrder}`,
        method: "GET",
      }),
      providesTags: [{ type: "Activities", id: "LIST" }],
    }),

    // Create virtual account
    createAccount: builder.mutation<CreateAccountResponse, CreateAccountRequest>({
      query: (body) => ({
        url: "admin/Create-Account",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Customers", id: "LIST" }],
    }),

    // Fetch transaction report by date range
    fetchTransactionsByDateRange: builder.query<
      { statusCode: string; statusMessage: string; data: Record<string, unknown>[] },
      TransactionReportRequest
    >({
      query: ({ startDate, endDate }) => ({
        url: "reports/fetch-transactions-by-date-range",
        method: "GET",
        params: { startDate, endDate },
      }),
    }),
  }),
});

// Export hooks for usage in components
export const {
  useLoginMutation,
  useGetCompaniesQuery,
  useGetCustomersQuery,
  useGetTransactionsQuery,
  useGetAllTransactionsQuery,
  useGetBillersQuery,
  useResendNotificationMutation,
  useGetAllPendingKycQuery,
  useGetKycByIdQuery,
  useUpdateKycStatusMutation,
  useGetActivityLogsQuery,
  useCreateAccountMutation,
  useFetchTransactionsByDateRangeQuery,
} = api;
