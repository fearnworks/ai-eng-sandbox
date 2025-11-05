import { Box, Button, Typography } from "@mui/material";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ErrorAlert } from "@/components/common/ErrorAlert";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { DataCard } from "@/components/data/DataCard";
import { StatusBadge } from "@/components/data/StatusBadge";
import { MainContent } from "@/components/layout/MainContent";
import { PageHeader } from "@/components/layout/PageHeader";
import { useHealthCheck } from "@/hooks/api/useHealthCheck";

function dashboardRoute() {
  const apiUrl = import.meta.env.VITE_API_URL;
  const environment = import.meta.env.MODE;

  const { data: health, isLoading: healthLoading, isError: healthError } = useHealthCheck();

  return (
    <MainContent>
      <PageHeader
        title="Dashboard"
        subtitle="Welcome to your TypeScript React application"
        actions={
          <Button variant="contained" size="large" component={Link} to="/agents/">
            View Agents
          </Button>
        }
      />

      <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
        <DataCard title="API Status">
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
            {healthLoading && <LoadingSpinner size={20} />}
            {health && (
              <StatusBadge
                status={health.status === "healthy" ? "success" : "error"}
                label={health.status.toUpperCase()}
              />
            )}
          </Box>

          {healthError && <ErrorAlert error="Failed to connect to API" />}

          {health && (
            <Typography variant="body2" color="text.secondary">
              Last checked: {new Date(health.timestamp).toLocaleString()}
            </Typography>
          )}
        </DataCard>

        <DataCard title="Environment Information">
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <Typography variant="body2">
              <strong>Environment:</strong> {environment}
            </Typography>
            <Typography variant="body2">
              <strong>API URL:</strong> {apiUrl}
            </Typography>
            <Typography variant="body2">
              <strong>React Version:</strong> 19
            </Typography>
            <Typography variant="body2">
              <strong>Material-UI Version:</strong> 7
            </Typography>
          </Box>
        </DataCard>
      </Box>
    </MainContent>
  );
}

export const Route = createFileRoute("/")({
  component: dashboardRoute,
});
