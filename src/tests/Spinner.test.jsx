import { render } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Spinner from "../components/ui/Spinner";

describe("Spinner Component", () => {
  it("renders spinner element", () => {
    const { container } = render(<Spinner />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it("applies medium size by default", () => {
    const { container } = render(<Spinner />);
    const spinner = container.querySelector(".animate-spin");
    expect(spinner).toHaveClass("w-8", "h-8");
  });

  it("applies small size when size is sm", () => {
    const { container } = render(<Spinner size="sm" />);
    const spinner = container.querySelector(".animate-spin");
    expect(spinner).toHaveClass("w-4", "h-4");
  });

  it("applies large size when size is lg", () => {
    const { container } = render(<Spinner size="lg" />);
    const spinner = container.querySelector(".animate-spin");
    expect(spinner).toHaveClass("w-12", "h-12");
  });

  it("has animate-spin class", () => {
    const { container } = render(<Spinner />);
    expect(container.querySelector(".animate-spin")).toBeInTheDocument();
  });
});
