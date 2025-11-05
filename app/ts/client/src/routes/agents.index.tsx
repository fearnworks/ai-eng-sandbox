import { Box, Button, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AgentCard } from "@/components/agents/AgentCard";
import { AgentPrompt } from "@/components/agents/AgentPrompt";
import { SkillCard } from "@/components/agents/SkillCard";
import { ErrorAlert } from "@/components/common/ErrorAlert";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { MainContent } from "@/components/layout/MainContent";
import { PageHeader } from "@/components/layout/PageHeader";
import { useA2AAgentInfo } from "@/hooks/api/useA2AAgentInfo";

function agentsRoute() {
  const { data: agentCard, isLoading, isError, error, refetch } = useA2AAgentInfo();
  const [exampleToSubmit, setExampleToSubmit] = useState<string | null>(null);

  if (isLoading) {
    return (
      <MainContent>
        <PageHeader title="Agents" subtitle="View A2A agent information" />
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "400px" }}>
          <LoadingSpinner message="Loading agent information..." />
        </Box>
      </MainContent>
    );
  }

  if (isError || !agentCard) {
    return (
      <MainContent>
        <PageHeader title="Agents" subtitle="View A2A agent information" />
        <ErrorAlert
          title="Failed to load agent information"
          error={error || "Unable to connect to the agent service. Please ensure the agent service is running."}
          onRetry={() => refetch()}
        />
      </MainContent>
    );
  }

  return (
    <MainContent maxWidth={false} disablePadding>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "30fr 70fr",
          height: "calc(100vh - 64px)",
          gap: 0,
        }}
      >
        {/* Left Panel - 30% */}
        <Box
          sx={{
            overflow: "auto",
            p: 3,
            borderRight: 1,
            borderColor: "divider",
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}
        >
          <PageHeader
            title="Agents"
            subtitle="A2A agent information and capabilities"
            actions={
              <Button
                variant="outlined"
                size="large"
                onClick={() => window.open("http://localhost:6006", "_blank", "noopener,noreferrer")}
              >
                View in Phoenix
              </Button>
            }
          />

          <AgentCard
            name={agentCard.name}
            description={agentCard.description}
            version={agentCard.version}
            protocolVersion={agentCard.protocolVersion}
            url={agentCard.url}
            isOnline={true}
          />

          {/* Skills section */}
          <Box>
            <Typography variant="h5" component="h2" gutterBottom>
              Skills ({agentCard.skills.length})
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Available skills provided by the A2A agent. Click "Try this" to send example queries to the agent.
            </Typography>

            {agentCard.skills.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No skills available.
              </Typography>
            ) : (
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr",
                  gap: 2,
                }}
              >
                {agentCard.skills.map((skill) => (
                  <SkillCard key={skill.id} skill={skill} onTryExample={(example) => setExampleToSubmit(example)} />
                ))}
              </Box>
            )}
          </Box>
        </Box>

        {/* Right Panel - 70% */}
        <Box
          sx={{
            overflow: "auto",
            p: 3,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <AgentPrompt examplePrompt={exampleToSubmit} />
        </Box>
      </Box>
    </MainContent>
  );
}

export const Route = createFileRoute("/agents/")({
  component: agentsRoute,
});
