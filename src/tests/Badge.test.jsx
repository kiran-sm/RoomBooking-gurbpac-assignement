import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Badge from "../components/ui/Badge";

describe("Badge Component", () => {
  it("renders label text", () => {
    render(<Badge label="Available" />);
    expect(screen.getByText("Available")).toBeInTheDocument();
  });

  it("applies default variant classes", () => {
    render(<Badge label="Default" />);
    expect(screen.getByText("Default")).toHaveClass("bg-gray-100");
  });

  it("applies success variant classes", () => {
    render(<Badge label="Success" variant="success" />);
    expect(screen.getByText("Success")).toHaveClass("bg-green-100");
  });

  it("applies danger variant classes", () => {
    render(<Badge label="Danger" variant="danger" />);
    expect(screen.getByText("Danger")).toHaveClass("bg-red-100");
  });

  it("applies info variant classes", () => {
    render(<Badge label="Info" variant="info" />);
    expect(screen.getByText("Info")).toHaveClass("bg-blue-100");
  });

  it("applies warning variant classes", () => {
    render(<Badge label="Warning" variant="warning" />);
    expect(screen.getByText("Warning")).toHaveClass("bg-yellow-100");
  });
});
