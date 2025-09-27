import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const Header = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const checkUserData = () => {
      const storedUserData = localStorage.getItem('userData');
      if (storedUserData) {
        const parsedData = JSON.parse(storedUserData);
        console.log('Header received user data:', parsedData); // Debug log
        setUserData(parsedData);
      } else {
        console.log('No user data found'); // Debug log
        setUserData(null);
      }
    };

    // Check on mount
    checkUserData();

    // Listen for storage changes (when user logs in/out in another tab)
    window.addEventListener('storage', checkUserData);
    
    // Listen for custom events (when user logs in/out in same tab)
    window.addEventListener('userDataChanged', checkUserData);

    return () => {
      window.removeEventListener('storage', checkUserData);
      window.removeEventListener('userDataChanged', checkUserData);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('userData');
    setUserData(null);
    // Dispatch custom event to notify other components
    window.dispatchEvent(new CustomEvent('userDataChanged'));
    navigate('/');
  };

  return (
    <header className="bg-background border-b border-border px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center">
          <Link to="/" className="text-2xl font-bold text-primary">ConnectFood</Link>
        </div>
        
        <nav className="hidden md:flex items-center space-x-8">
          <Link to="/post-donation" className="text-foreground hover:text-primary transition-colors font-medium">
            Post Donation
          </Link>
          <Link to="/get-matched" className="text-foreground hover:text-primary transition-colors font-medium">
            Get Matched
          </Link>
          <Link to="/donation-management" className="text-foreground hover:text-primary transition-colors font-medium">
            Donation Management
          </Link>
          <a 
            href="#about" 
            className="text-foreground hover:text-primary transition-colors cursor-pointer"
            onClick={(e) => {
              e.preventDefault();
              // Navigate to homepage first, then scroll to about section
              navigate('/');
              // Use setTimeout to ensure the page loads before scrolling
              setTimeout(() => {
                document.getElementById('about')?.scrollIntoView({ 
                  behavior: 'smooth',
                  block: 'start'
                });
              }, 100);
            }}
          >
            About Us
          </a>
        </nav>
        
        <div className="flex items-center space-x-4">
          {userData ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="text-foreground hover:text-primary">
                  Hello!! {userData.fullName}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={handleLogout}>
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link to="/login" className="text-foreground hover:text-primary transition-colors">
                Login
              </Link>
              <Button asChild className="btn-primary">
                <Link to="/signup">Sign Up</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;