import { Box, Button, CircularProgress, Paper, TextField, Typography } from "@mui/material";
import { useForm } from "@tanstack/react-form";
import type { PasswordFormData } from "@/schemas/agent.schema";

/**
 * Example form demonstrating linked field validation
 * (password confirmation pattern)
 */
export function PasswordFormExample() {
  const form = useForm({
    defaultValues: {
      password: "",
      confirmPassword: "",
    } as PasswordFormData,

    onSubmit: async () => {
      alert("Password changed successfully!");
      form.reset();
    },
  });

  return (
    <Paper sx={{ p: 3, maxWidth: 600, mx: "auto" }}>
      <Typography variant="h5" component="h2" gutterBottom>
        Change Password (Example)
      </Typography>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Demonstrates linked field validation where confirmPassword validates against password.
      </Typography>

      <Box
        component="form"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <form.Field name="password">
          {(field) => (
            <TextField
              fullWidth
              label="New Password"
              type="password"
              placeholder="Enter new password"
              required
              value={(field.state.value as string) || ""}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={field.state.meta.errors.length > 0}
              helperText={field.state.meta.errors.filter(Boolean).join(", ")}
              sx={{ mb: 2 }}
            />
          )}
        </form.Field>

        <form.Field
          name="confirmPassword"
          validators={{
            onChangeListenTo: ["password"],
            onChange: ({ value, fieldApi }) => {
              const password = fieldApi.form.getFieldValue("password");
              if (value && value !== password) {
                return "Passwords do not match";
              }
              return undefined;
            },
          }}
        >
          {(field) => (
            <TextField
              fullWidth
              label="Confirm Password"
              type="password"
              placeholder="Re-enter password"
              required
              value={(field.state.value as string) || ""}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              error={field.state.meta.errors.length > 0}
              helperText={field.state.meta.errors.filter(Boolean).join(", ")}
              sx={{ mb: 2 }}
            />
          )}
        </form.Field>

        <form.Subscribe
          selector={(state) => ({
            canSubmit: state.canSubmit,
            isSubmitting: state.isSubmitting,
          })}
        >
          {(state) => (
            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={!state.canSubmit || state.isSubmitting}
              startIcon={state.isSubmitting ? <CircularProgress size={20} /> : undefined}
            >
              {state.isSubmitting ? "Submitting..." : "Change Password"}
            </Button>
          )}
        </form.Subscribe>
      </Box>
    </Paper>
  );
}
