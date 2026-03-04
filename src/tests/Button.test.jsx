import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Button from "../components/ui/Button";

describe("Button Component", () => {
  // Happy Path
  it("renders button with text", () => {
    render(<Button>Click Me</Button>);
    expect(screen.getByText("Click Me")).toBeInTheDocument();
  });

  it("renders with default type as button", () => {
    render(<Button>Click Me</Button>);
    expect(screen.getByText("Click Me")).toHaveAttribute("type", "button");
  });

  // Variants
  it("applies primary variant classes by default", () => {
    render(<Button>Primary</Button>);
    expect(screen.getByText("Primary")).toHaveClass("bg-blue-600");
  });

  it("applies secondary variant classes", () => {
    render(<Button variant="secondary">Secondary</Button>);
    expect(screen.getByText("Secondary")).toHaveClass("bg-gray-200");
  });

  it("applies danger variant classes", () => {
    render(<Button variant="danger">Danger</Button>);
    expect(screen.getByText("Danger")).toHaveClass("bg-red-500");
  });

  it("applies outline variant classes", () => {
    render(<Button variant="outline">Outline</Button>);
    expect(screen.getByText("Outline")).toHaveClass("border-blue-600");
  });

  // Click
  it("calls onClick when clicked", () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click</Button>);
    fireEvent.click(screen.getByText("Click"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  // Disabled
  it("is disabled when disabled prop is true", () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByText("Disabled")).toBeDisabled();
  });

  it("does not call onClick when disabled", () => {
    const handleClick = vi.fn();
    render(
      <Button disabled onClick={handleClick}>
        Disabled
      </Button>,
    );
    fireEvent.click(screen.getByText("Disabled"));
    expect(handleClick).not.toHaveBeenCalled();
  });

  // Loading
  it("shows Loading... text when loading is true", () => {
    render(<Button loading>Submit</Button>);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("is disabled when loading is true", () => {
    render(<Button loading>Submit</Button>);
    expect(screen.getByText("Loading...")).toBeDisabled();
  });

  // Full Width
  it("applies full width class when fullWidth is true", () => {
    render(<Button fullWidth>Full</Button>);
    expect(screen.getByText("Full")).toHaveClass("w-full");
  });
});
