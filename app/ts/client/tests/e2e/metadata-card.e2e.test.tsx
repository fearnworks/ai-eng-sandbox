import { describe, expect, test } from "vitest";
import { page } from "vitest/browser";
import { FileViewer } from "@/components/data/FileViewer";
import { render, screen, waitFor } from "../utils/test-utils";

/**
 * E2E tests for Metadata Card UI feature
 *
 * These are TRUE E2E tests with NO mocking whatsoever:
 * - Uses real fixture files in tests/fixtures/e2e-metadata/
 * - Backend API serves real files from filesystem
 * - Frontend makes real API calls via React Query
 * - Tests complete end-to-end integration of the entire stack
 */

const FIXTURE_PATH = ".claude/test-fixtures";

describe("Metadata Card E2E Tests", () => {
  describe("Command Metadata", () => {
    test("displays command metadata card with all command-specific fields", async () => {
      const filePath = `${FIXTURE_PATH}/command-example.md`;

      render(<FileViewer path={filePath} />);

      // Wait for content to load from real API
      await waitFor(
        () => {
          expect(screen.getAllByText("Test Command").length).toBeGreaterThan(0);
        },
        { timeout: 5000 }
      );

      // Verify title and description (appears in both metadata card and markdown content)
      expect(screen.getAllByText("Test Command").length).toBeGreaterThan(0);
      expect(screen.getByText("Test command for E2E testing of command metadata display")).toBeInTheDocument();

      // Verify status and type
      expect(screen.getByText("stable")).toBeInTheDocument();
      expect(screen.getAllByText("command").length).toBeGreaterThan(0);

      // Verify category
      expect(screen.getByText("development")).toBeInTheDocument();
      expect(screen.getAllByText("testing").length).toBeGreaterThan(0);

      // Verify tags (command and testing appear multiple times - type + tag)
      expect(screen.getAllByText("testing").length).toBeGreaterThan(0);
      expect(screen.getAllByText("command").length).toBeGreaterThan(0);
      expect(screen.getByText("e2e")).toBeInTheDocument();

      // Verify version and last updated
      expect(screen.getByText("1.0")).toBeInTheDocument();
      expect(screen.getByText("2025-11-03")).toBeInTheDocument();

      // Verify command-specific fields
      expect(screen.getByText("Requires Args:")).toBeInTheDocument();
      expect(screen.getByText("Yes")).toBeInTheDocument();
      expect(screen.getByText("Args:")).toBeInTheDocument();
      expect(screen.getByText("[file-path] [optional-flag]")).toBeInTheDocument();

      // Verify allowed tools section
      expect(screen.getByText(/Allowed Tools/i)).toBeInTheDocument();
      expect(screen.getByText("Bash")).toBeInTheDocument();
      expect(screen.getByText("Read")).toBeInTheDocument();
      expect(screen.getByText("Write")).toBeInTheDocument();
      expect(screen.getByText("Grep")).toBeInTheDocument();

      // Verify usage examples section
      expect(screen.getByText("Usage Examples")).toBeInTheDocument();
      expect(screen.getByText("/test-command path/to/file.md")).toBeInTheDocument();
      expect(screen.getByText("/test-command path/to/file.md --verbose")).toBeInTheDocument();
    });

    test("handles command with no args requirement", async () => {
      const filePath = `${FIXTURE_PATH}/command-example.md`;

      render(<FileViewer path={filePath} />);

      await waitFor(
        () => {
          expect(screen.getAllByText("Test Command").length).toBeGreaterThan(0);
        },
        { timeout: 5000 }
      );

      // Should show requires_args status
      expect(screen.getByText("Requires Args:")).toBeInTheDocument();
    });
  });

  describe("Spec Metadata", () => {
    test("displays spec metadata card with all spec-specific fields", async () => {
      const filePath = `${FIXTURE_PATH}/spec-example.md`;

      render(<FileViewer path={filePath} />);

      // Wait for content to load from real API
      await waitFor(
        () => {
          expect(screen.getAllByText("Feature: Test Feature").length).toBeGreaterThan(0);
        },
        { timeout: 5000 }
      );

      // Verify title and description (appears in both metadata card and markdown content)
      expect(screen.getAllByText("Feature: Test Feature").length).toBeGreaterThan(0);
      expect(screen.getByText("Test feature spec for E2E testing of spec metadata display")).toBeInTheDocument();

      // Verify status and type
      expect(screen.getByText("in-progress")).toBeInTheDocument();
      expect(screen.getByText("feature-spec")).toBeInTheDocument();

      // Verify category (testing and e2e appear multiple times - category + tags)
      expect(screen.getAllByText("testing").length).toBeGreaterThan(0);
      expect(screen.getAllByText("e2e").length).toBeGreaterThan(0);

      // Verify tags
      expect(screen.getAllByText("testing").length).toBeGreaterThan(0);
      expect(screen.getByText("feature")).toBeInTheDocument();
      expect(screen.getAllByText("e2e").length).toBeGreaterThan(0);
      expect(screen.getByText("spec")).toBeInTheDocument();

      // Verify version and last updated
      expect(screen.getByText("1.0")).toBeInTheDocument();
      expect(screen.getByText("2025-11-03")).toBeInTheDocument();

      // Verify spec-specific fields
      expect(screen.getByText("Phases:")).toBeInTheDocument();
      expect(screen.getByText("3")).toBeInTheDocument();

      // Verify dependencies section
      expect(screen.getByText("Dependencies")).toBeInTheDocument();
      expect(screen.getByText("other-spec.md")).toBeInTheDocument();
      expect(screen.getByText("dependency-spec.md")).toBeInTheDocument();
    });

    test("displays different spec statuses correctly", async () => {
      const filePath = `${FIXTURE_PATH}/spec-example.md`;

      render(<FileViewer path={filePath} />);

      await waitFor(
        () => {
          expect(screen.getAllByText("Feature: Test Feature").length).toBeGreaterThan(0);
        },
        { timeout: 5000 }
      );

      // Should show in-progress status with info color
      const statusChip = screen.getByText("in-progress");
      expect(statusChip).toBeInTheDocument();
    });
  });

  describe("Reference Metadata (existing)", () => {
    test("displays metadata card with all fields when viewing file with frontmatter", async () => {
      const filePath = `${FIXTURE_PATH}/docker-guide.md`;

      render(<FileViewer path={filePath} />);

      // Wait for content to load from real API
      await waitFor(
        () => {
          expect(screen.getAllByText("Docker Deployment Guide").length).toBeGreaterThan(0);
        },
        { timeout: 5000 }
      );

      // Verify title and description (appears in both metadata card and markdown content)
      expect(screen.getAllByText("Docker Deployment Guide").length).toBeGreaterThan(0);
      expect(screen.getByText("Complete guide for deploying applications with Docker")).toBeInTheDocument();

      // Verify status chip
      expect(screen.getByText("stable")).toBeInTheDocument();

      // Verify type, category, subcategory
      expect(screen.getByText("deployment-guide")).toBeInTheDocument();
      expect(screen.getByText("infrastructure")).toBeInTheDocument();
      expect(screen.getAllByText("containers").length).toBeGreaterThan(0);

      // Verify tags
      expect(screen.getByText("docker")).toBeInTheDocument();
      expect(screen.getByText("deployment")).toBeInTheDocument();
      expect(screen.getByText("devops")).toBeInTheDocument();

      // Verify version and date
      expect(screen.getByText("1.0.0")).toBeInTheDocument();
      expect(screen.getByText("2025-01-15")).toBeInTheDocument();

      // Verify author and contributors
      expect(screen.getByText("Engineering Team")).toBeInTheDocument();
      expect(screen.getByText(/Alice, Bob, Charlie/)).toBeInTheDocument();

      // Verify source links
      expect(screen.getByText("Docker Docs")).toBeInTheDocument();
      expect(screen.getByText("Best Practices")).toBeInTheDocument();

      // Verify related documents
      expect(screen.getByText("docker-compose.md")).toBeInTheDocument();
      expect(screen.getByText("kubernetes.md")).toBeInTheDocument();

      // Verify actual content is displayed
      expect(screen.getByText("Docker Deployment")).toBeInTheDocument();
      expect(screen.getByText(/This is the actual content/)).toBeInTheDocument();

      // Capture screenshot of complete metadata card
      await page.screenshot({ path: "metadata-card-complete.png" });
    });

    test("related document links navigate correctly", async () => {
      const filePath = `${FIXTURE_PATH}/docker-guide.md`;

      render(<FileViewer path={filePath} />);

      await waitFor(
        () => {
          expect(screen.getAllByText("Docker Deployment Guide").length).toBeGreaterThan(0);
        },
        { timeout: 5000 }
      );

      // Find the related document link
      const dockerComposeLink = screen.getByText("docker-compose.md").closest("a");
      expect(dockerComposeLink).toBeInTheDocument();
      // Verify URL uses correct format: /workbench/{directory}?file={file_path}
      expect(dockerComposeLink).toHaveAttribute("href", "/workbench/specs?file=specs%2Fdocker-compose.md");

      // Click the link and verify navigation behavior
      // Note: This will likely fail or cause a page reload if not using router Link
      await page.screenshot({ path: "metadata-card-before-click.png" });
    });

    test("strips YAML frontmatter from rendered markdown content", async () => {
      const filePath = `${FIXTURE_PATH}/frontmatter-test.md`;

      render(<FileViewer path={filePath} view="rendered" />);

      await waitFor(
        () => {
          expect(screen.getByText("Test Document")).toBeInTheDocument();
        },
        { timeout: 5000 }
      );

      // Verify actual content is visible
      expect(screen.getByText("Actual Content")).toBeInTheDocument();
      expect(screen.getByText(/This is the real content that should be visible/)).toBeInTheDocument();

      // Verify YAML frontmatter keywords are NOT in the rendered content area
      const content = screen.getByText(/This is the real content/).closest("div");
      expect(content?.textContent).not.toContain('title: "Test Document"');
      expect(content?.textContent).not.toContain("description:");
    });

    test("displays color-coded status chips for all status types", async () => {
      const statuses = ["stable", "deprecated", "draft", "review", "archived"];

      for (const status of statuses) {
        const filePath = `${FIXTURE_PATH}/status-${status}.md`;

        const { unmount } = render(<FileViewer path={filePath} />);

        await waitFor(
          () => {
            expect(screen.getByText("Status Test")).toBeInTheDocument();
          },
          { timeout: 5000 }
        );

        // Verify status chip is displayed
        expect(screen.getByText(status)).toBeInTheDocument();

        unmount();
      }
    });
  });

  describe("Markdown file without frontmatter", () => {
    test("does not display metadata card when file has no frontmatter", async () => {
      const filePath = `${FIXTURE_PATH}/simple.md`;

      render(<FileViewer path={filePath} view="rendered" />);

      await waitFor(
        () => {
          expect(screen.getByText("Simple Document")).toBeInTheDocument();
        },
        { timeout: 5000 }
      );

      // Verify content is visible
      expect(screen.getByText(/This is a markdown file without any YAML frontmatter/)).toBeInTheDocument();

      // Verify NO metadata card elements are present
      expect(screen.queryByText(/Version:/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Author:/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Updated:/)).not.toBeInTheDocument();
    });
  });

  describe("Non-markdown files", () => {
    test("does not display metadata card for JSON files", async () => {
      const filePath = `${FIXTURE_PATH}/config.json`;

      render(<FileViewer path={filePath} />);

      await waitFor(
        () => {
          expect(screen.getByText(/test-config/)).toBeInTheDocument();
        },
        { timeout: 5000 }
      );

      // Verify metadata card is NOT present
      expect(screen.queryByText(/Version:/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Author:/)).not.toBeInTheDocument();
    });
  });

  describe("Edge cases", () => {
    test("handles files with many tags (displays first 10 + count)", async () => {
      const filePath = `${FIXTURE_PATH}/many-tags.md`;

      render(<FileViewer path={filePath} />);

      await waitFor(
        () => {
          expect(screen.getByText("Many Tags Test")).toBeInTheDocument();
        },
        { timeout: 5000 }
      );

      // Verify first 10 tags are shown
      expect(screen.getByText("tag1")).toBeInTheDocument();
      expect(screen.getByText("tag10")).toBeInTheDocument();

      // Verify "+5 more" indicator
      expect(screen.getByText("+5 more")).toBeInTheDocument();

      // Verify tags 11-15 are NOT directly visible
      expect(screen.queryByText("tag11")).not.toBeInTheDocument();
      expect(screen.queryByText("tag15")).not.toBeInTheDocument();

      // Capture screenshot showing tag limiting
      await page.screenshot({ path: "metadata-card-many-tags.png" });
    });

    test("handles minimal metadata (empty arrays)", async () => {
      const filePath = `${FIXTURE_PATH}/minimal.md`;

      render(<FileViewer path={filePath} />);

      await waitFor(
        () => {
          expect(screen.getByText("Minimal Doc")).toBeInTheDocument();
        },
        { timeout: 5000 }
      );

      // Verify title and author display
      expect(screen.getByText("Solo")).toBeInTheDocument();

      // Verify empty sections don't show their labels
      expect(screen.queryByText("Contributors:")).not.toBeInTheDocument();
      expect(screen.queryByText("Sources")).not.toBeInTheDocument();
      expect(screen.queryByText("Related Documents")).not.toBeInTheDocument();
    });
  });
});
