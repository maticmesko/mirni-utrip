import { Link } from "@tanstack/react-router";
import logo from "@/assets/logo-primary.png";
import logoInverse from "@/assets/logo-inverse.png";

export function Logo({ variant = "primary", className = "h-7" }: { variant?: "primary" | "inverse"; className?: string }) {
  return (
    <Link to="/" className="inline-flex items-center">
      <img src={variant === "inverse" ? logoInverse : logo} alt="CARIFY" className={className} />
    </Link>
  );
}
