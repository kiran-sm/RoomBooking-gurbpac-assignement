import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Alert from "../components/ui/Alert";

describe("Alert Component", () => {
  it("renders message text", () => {
    render(<Alert message="Something went wrong" />);
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
  });

  it("does not render when message is empty", () => {
    const { container } = render(<Alert message="" />);
    expect(container.firstChild).toBeNull();
  });

  it("applies error styles by default", () => {
    render(<Alert message="Error!" />);
    expect(screen.getByText("Error!").parentElement).toHaveClass("bg-red-50");
  });

  it("applies success styles", () => {
    render(<Alert message="Success!" type="success" />);
    expect(screen.getByText("Success!").parentElement).toHaveClass(
      "bg-green-50",
    );
  });

  it("applies warning styles", () => {
    render(<Alert message="Warning!" type="warning" />);
    expect(screen.getByText("Warning!").parentElement).toHaveClass(
      "bg-yellow-50",
    );
  });

  it("applies info styles", () => {
    render(<Alert message="Info!" type="info" />);
    expect(screen.getByText("Info!").parentElement).toHaveClass("bg-blue-50");
  });

  it("renders close button when onClose is provided", () => {
    render(<Alert message="Error" onClose={() => {}} />);
    expect(screen.getByText("×")).toBeInTheDocument();
  });

  it("does not render close button when onClose is not provided", () => {
    render(<Alert message="Error" />);
    expect(screen.queryByText("×")).not.toBeInTheDocument();
  });

  it("calls onClose when close button clicked", () => {
    const handleClose = vi.fn();
    render(<Alert message="Error" onClose={handleClose} />);
    fireEvent.click(screen.getByText("×"));
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
