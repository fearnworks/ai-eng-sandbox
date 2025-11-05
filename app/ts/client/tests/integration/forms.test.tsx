import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { CreateAgentForm } from "@/components/forms/CreateAgentForm";
import { worker } from "../mocks/server-browser";
import { render, screen, waitFor } from "../utils/test-utils";

describe("Forms Integration", () => {
  describe("CreateAgentForm Integration", () => {
    test("successfully submits form and creates agent", async () => {
      const user = userEvent.setup();
      render(<CreateAgentForm />);

      await user.type(screen.getByLabelText(/Agent Name/i), "Integration Test Agent");
      await user.type(screen.getByLabelText(/Description/i), "Created in integration test");

      await user.click(screen.getByRole("button", { name: /Create Agent/i }));

      await waitFor(
        () => {
          expect(screen.getByText(/Agent created successfully/i)).toBeInTheDocument();
        },
        { timeout: 3000 }
      );

      await waitFor(() => {
        const nameInput = screen.getByLabelText(/Agent Name/i) as HTMLInputElement;
        expect(nameInput.value).toBe("");
      });
    });

    test("handles API errors gracefully", async () => {
      worker.use(
        http.post("http://localhost:8000/agents/", () => {
          return HttpResponse.json({ detail: "Internal Server Error" }, { status: 500 });
        })
      );

      const user = userEvent.setup();
      render(<CreateAgentForm />);

      await user.type(screen.getByLabelText(/Agent Name/i), "Test Agent");
      await user.click(screen.getByRole("button", { name: /Create Agent/i }));

      await waitFor(() => {
        expect(screen.getByText(/Internal Server Error/i)).toBeInTheDocument();
      });
    });

    test("handles validation errors from API", async () => {
      worker.use(
        http.post("http://localhost:8000/agents/", () => {
          return HttpResponse.json(
            {
              detail: [
                {
                  loc: ["body", "name"],
                  msg: "Name already exists",
                  type: "value_error",
                },
              ],
            },
            { status: 422 }
          );
        })
      );

      const user = userEvent.setup();
      render(<CreateAgentForm />);

      await user.type(screen.getByLabelText(/Agent Name/i), "Duplicate Name");
      await user.click(screen.getByRole("button", { name: /Create Agent/i }));

      await waitFor(() => {
        const errorElement = screen.queryByRole("alert");
        expect(errorElement).toBeInTheDocument();
      });
    });
  });
});
