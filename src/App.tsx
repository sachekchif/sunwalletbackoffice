import { RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { router } from "./router/Router";
import ErrorBoundary from "antd/es/alert/ErrorBoundary";
import { ConfigProvider } from "antd";
import "./App.css"


const queryClient = new QueryClient();


export default function App() {
  return (
    <ErrorBoundary>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: "#065c28",
            borderRadius: 6,
          },
        }}
      >
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </ConfigProvider>
    </ErrorBoundary>
  );
}
