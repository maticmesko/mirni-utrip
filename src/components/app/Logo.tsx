import { Link } from "@tanstack/react-router";
import logo from "@/assets/logo-primary.png";
import logoInverse from "@/assets/logo-inverse.png";
import { useTheme } from "@/hooks/use-theme";

export function Logo({ variant, className = "h-7" }: { variant?: "primary" | "inverse"; className?: string }) {
  const { theme, mounted } = useTheme();
  const resolved = variant ?? (mounted && theme === "dark" ? "inverse" : "primary");
  return (
    <Link to="/" className="inline-flex flex-none items-center">
      <img
        src={resolved === "inverse" ? logoInverse : logo}
        alt="CARIFY"
        className={`w-auto max-w-none flex-none object-contain ${className}`}
        style={{ background: "transparent" }}
      />
    </Link>
  );
}
