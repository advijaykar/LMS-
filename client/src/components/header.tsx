import { Link, useLocation } from "wouter";
import { RTMSSULogo } from "./rtmssu-logo";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";

export function Header() {
  const [location] = useLocation();

  const { data: user } = useQuery({
    queryKey: ["/api/user/profile"],
    enabled: !!localStorage.getItem("token"),
  });

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  return (
    <header className="bg-white shadow-lg border-b-4 border-rtmssu-orange relative">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* University Logo and Branding */}
          <Link href="/">
            <RTMSSULogo />
          </Link>

          {/* Navigation Menu */}
          <nav className="hidden lg:flex items-center space-x-8">
            <Link href="/" className={`text-rtmssu-navy hover:text-rtmssu-orange font-medium transition-colors ${location === "/" ? "text-rtmssu-orange" : ""}`}>
              Home
            </Link>
            <Link href="/catalog" className={`text-rtmssu-navy hover:text-rtmssu-orange font-medium transition-colors ${location === "/catalog" ? "text-rtmssu-orange" : ""}`}>
              Catalog
            </Link>
            {user && (
              <Link href="/dashboard" className={`text-rtmssu-navy hover:text-rtmssu-orange font-medium transition-colors ${location === "/dashboard" ? "text-rtmssu-orange" : ""}`}>
                My Account
              </Link>
            )}
            <Link href="/digital-resources" className="text-rtmssu-navy hover:text-rtmssu-orange font-medium transition-colors">
              Digital Resources
            </Link>
            <Link href="/help" className="text-rtmssu-navy hover:text-rtmssu-orange font-medium transition-colors">
              Help
            </Link>
          </nav>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm text-rtmssu-navy">
                  Welcome, {user.firstName}
                </span>
                <Button 
                  onClick={handleLogout}
                  variant="outline"
                  className="border-rtmssu-orange text-rtmssu-orange hover:bg-rtmssu-orange hover:text-white"
                >
                  Logout
                </Button>
              </div>
            ) : (
              <Link href="/login">
                <Button className="bg-rtmssu-blue text-white hover:bg-rtmssu-navy">
                  <i className="fas fa-sign-in-alt mr-2"></i>Login
                </Button>
              </Link>
            )}
            <button className="lg:hidden text-rtmssu-navy">
              <i className="fas fa-bars text-xl"></i>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
