import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Input from "../components/ui/Input";

describe("Input Component", () => {
  // Renders
  it("renders input element", () => {
    render(<Input />);
    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  it("renders label when provided", () => {
    render(<Input label="Email" />);
    expect(screen.getByText("Email")).toBeInTheDocument();
  });

  it("does not render label when not provided", () => {
    render(<Input />);
    expect(screen.queryByRole("label")).not.toBeInTheDocument();
  });

  it("renders required asterisk when required is true", () => {
    render(<Input label="Email" required />);
    expect(screen.getByText("*")).toBeInTheDocument();
  });

  // Type
  it("renders correct input type", () => {
    render(<Input type="password" />);
    expect(screen.getByDisplayValue("")).toHaveAttribute("type", "password");
  });

  // Placeholder
  it("renders placeholder text", () => {
    render(<Input placeholder="Enter email" />);
    expect(screen.getByPlaceholderText("Enter email")).toBeInTheDocument();
  });

  // Value & onChange
  it("displays the correct value", () => {
    render(<Input value="test@test.com" onChange={() => {}} />);
    expect(screen.getByDisplayValue("test@test.com")).toBeInTheDocument();
  });

  it("calls onChange when typing", () => {
    const handleChange = vi.fn();
    render(<Input value="" onChange={handleChange} />);
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "hello" },
    });
    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  // Error
  it("shows error message when error prop is provided", () => {
    render(<Input error="This field is required" />);
    expect(screen.getByText("This field is required")).toBeInTheDocument();
  });

  it("applies error border class when error exists", () => {
    render(<Input error="Required" />);
    expect(screen.getByRole("textbox")).toHaveClass("border-red-500");
  });

  // Disabled
  it("is disabled when disabled prop is true", () => {
    render(<Input disabled />);
    expect(screen.getByRole("textbox")).toBeDisabled();
  });
});
