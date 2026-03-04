import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import Card from "../components/ui/Card";

describe("Card Component", () => {
  it("renders children correctly", () => {
    render(
      <Card>
        <p>Card Content</p>
      </Card>,
    );
    expect(screen.getByText("Card Content")).toBeInTheDocument();
  });

  it("applies default classes", () => {
    render(
      <Card>
        <p>Content</p>
      </Card>,
    );
    const card = screen.getByText("Content").parentElement;
    expect(card).toHaveClass("bg-white");
    expect(card).toHaveClass("rounded-xl");
  });

  it("applies custom className", () => {
    render(
      <Card className="custom-class">
        <p>Content</p>
      </Card>,
    );
    const card = screen.getByText("Content").parentElement;
    expect(card).toHaveClass("custom-class");
  });

  it("calls onClick when clicked", () => {
    const handleClick = vi.fn();
    render(
      <Card onClick={handleClick}>
        <p>Clickable</p>
      </Card>,
    );
    fireEvent.click(screen.getByText("Clickable"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("applies cursor-pointer class when onClick provided", () => {
    render(
      <Card onClick={() => {}}>
        <p>Content</p>
      </Card>,
    );
    const card = screen.getByText("Content").parentElement;
    expect(card).toHaveClass("cursor-pointer");
  });

  it("does not apply cursor-pointer when no onClick", () => {
    render(
      <Card>
        <p>Content</p>
      </Card>,
    );
    const card = screen.getByText("Content").parentElement;
    expect(card).not.toHaveClass("cursor-pointer");
  });
});
