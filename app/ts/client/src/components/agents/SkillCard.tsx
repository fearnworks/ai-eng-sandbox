import { PlayArrow } from "@mui/icons-material";
import { Box, Button, Card, CardContent, Chip, Stack, Tooltip, Typography } from "@mui/material";
import { useState } from "react";
import type { A2ASkill } from "@/schemas/a2a.schema";

interface SkillCardProps {
  /** A2A skill object */
  skill: A2ASkill;
  /** Callback when "Try this" button is clicked for an example */
  onTryExample?: (example: string) => void;
}

/**
 * SkillCard component displays an individual A2A agent skill.
 *
 * Shows skill name, description, tags, example queries with copy functionality,
 * and supported input/output modes.
 *
 * @example
 * ```tsx
 * <SkillCard
 *   skill={{
 *     id: "list_files",
 *     name: "List Files",
 *     description: "List files in a directory",
 *     tags: ["filesystem", "listing"],
 *     examples: ["List files in /app", "Show me the files"],
 *     inputModes: ["text/plain"],
 *     outputModes: ["text/plain"],
 *   }}
 *   onTryExample={(example) => console.log('Trying:', example)}
 * />
 * ```
 */
export function SkillCard({ skill, onTryExample }: SkillCardProps) {
  const [clickedExample, setClickedExample] = useState<string | null>(null);

  const handleTryExample = (example: string) => {
    if (onTryExample) {
      onTryExample(example);
      setClickedExample(example);
      setTimeout(() => setClickedExample(null), 1000);
    }
  };

  return (
    <Card
      elevation={1}
      sx={{
        height: "100%",
        transition: "box-shadow 0.2s",
        "&:hover": {
          boxShadow: (theme) => theme.shadows[4],
        },
      }}
    >
      <CardContent>
        <Typography variant="h6" component="h3" gutterBottom>
          {skill.name}
        </Typography>

        <Typography variant="body2" color="text.secondary" paragraph>
          {skill.description}
        </Typography>

        {skill.tags && skill.tags.length > 0 && (
          <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: "wrap", gap: 1 }}>
            {skill.tags.map((tag) => (
              <Chip key={tag} label={tag} size="small" variant="outlined" />
            ))}
          </Stack>
        )}

        {skill.examples && skill.examples.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Example Queries:
            </Typography>
            <Stack spacing={1}>
              {skill.examples.map((example) => (
                <Box
                  key={example}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    p: 1,
                    bgcolor: "action.hover",
                    borderRadius: 1,
                  }}
                >
                  <Typography variant="body2" sx={{ flexGrow: 1, fontFamily: "monospace" }}>
                    {example}
                  </Typography>
                  <Tooltip title={clickedExample === example ? "Sent!" : "Try this example"}>
                    <Button
                      onClick={() => handleTryExample(example)}
                      size="small"
                      variant={clickedExample === example ? "contained" : "outlined"}
                      color={clickedExample === example ? "success" : "primary"}
                      startIcon={<PlayArrow fontSize="small" />}
                      sx={{ minWidth: "90px" }}
                    >
                      {clickedExample === example ? "Sent" : "Try this"}
                    </Button>
                  </Tooltip>
                </Box>
              ))}
            </Stack>
          </Box>
        )}

        {((skill.inputModes && skill.inputModes.length > 0) || (skill.outputModes && skill.outputModes.length > 0)) && (
          <Box>
            <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
              <strong>I/O Modes:</strong>
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block">
              {skill.inputModes && skill.inputModes.length > 0 && `In: ${skill.inputModes.join(", ")}`}
              {skill.inputModes &&
                skill.inputModes.length > 0 &&
                skill.outputModes &&
                skill.outputModes.length > 0 &&
                " | "}
              {skill.outputModes && skill.outputModes.length > 0 && `Out: ${skill.outputModes.join(", ")}`}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
