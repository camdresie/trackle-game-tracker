import { useState, useCallback, useEffect, memo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3, User, Home, Menu, X, LogOut, Calendar, HelpCircle, TrendingUp, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';

// Memoize the NavBar component to prevent unnecessary re-renders
const NavBar = memo(() => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const isMobile = useIsMobile();
  const { user, profile, signOut } = useAuth();
  
  // Memoize handlers
  const toggleMenu = useCallback(() => setIsMenuOpen(prev => !prev), []);
  const closeMenu = useCallback(() => setIsMenuOpen(false), []);
  const handleSignOut = useCallback(async () => {
    await signOut();
  }, [signOut]);
  
  const navItems = [
    { name: 'Home', path: '/', icon: <Home className="w-5 h-5" /> },
    { name: 'Today', path: '/today', icon: <Calendar className="w-5 h-5" /> },
    { name: 'Leaderboard', path: '/leaderboard', icon: <BarChart3 className="w-5 h-5" /> },
    { name: 'Analytics', path: '/analytics', icon: <TrendingUp className="w-5 h-5" /> },
  ];

  // Reserve room at the bottom of the page for the mobile tab bar
  useEffect(() => {
    if (!isMobile) return;
    document.body.classList.add('has-tab-bar');
    return () => document.body.classList.remove('has-tab-bar');
  }, [isMobile]);

  const isActive = useCallback((path: string) => location.pathname === path, [location.pathname]);

  // On phones: a slim top bar plus a bottom tab bar for the main sections
  if (isMobile) {
    const tabItems = [
      ...navItems,
      { name: 'Profile', path: '/profile', icon: <User className="w-5 h-5" /> },
    ];

    return (
      <>
        <div className="fixed w-full top-0 z-50 pt-[env(safe-area-inset-top)] glass shadow-sm border-b">
          <div className="relative h-20 flex justify-between items-center px-4">
            <Link to="/" className="flex items-center gap-2">
              <img 
                src="/lovable-uploads/024cdc2b-a9ed-44eb-af0f-8772dfc665a0.png" 
                alt="Trackle Logo" 
                className="h-24 w-auto" 
              />
            </Link>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={toggleMenu}
                aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
                className="p-2 rounded-full hover:bg-secondary transition-colors"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
            
            {isMenuOpen && (
              <div className="absolute top-20 left-0 w-full bg-background animate-fade-in p-2 border-b shadow-md">
                <Link
                  to="/contact"
                  onClick={closeMenu}
                  className={cn(
                    "flex items-center gap-3 py-3 px-4 rounded-lg transition-colors mb-1",
                    isActive('/contact') 
                      ? "bg-secondary text-primary font-medium" 
                      : "hover:bg-secondary/50"
                  )}
                >
                  <HelpCircle className="w-5 h-5" />
                  <span>Contact Support</span>
                </Link>

                <Link
                  to="/privacy"
                  onClick={closeMenu}
                  className="flex items-center gap-3 py-3 px-4 rounded-lg transition-colors mb-1 hover:bg-secondary/50"
                >
                  <FileText className="w-5 h-5" />
                  <span>Privacy Policy</span>
                </Link>

                <Link
                  to="/terms"
                  onClick={closeMenu}
                  className="flex items-center gap-3 py-3 px-4 rounded-lg transition-colors mb-1 hover:bg-secondary/50"
                >
                  <FileText className="w-5 h-5" />
                  <span>Terms of Use</span>
                </Link>
                
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-3 py-3 px-4 rounded-lg transition-colors w-full text-left text-rose-500 hover:bg-secondary/50"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <nav
          aria-label="Main"
          className="fixed w-full bottom-0 z-50 pb-[env(safe-area-inset-bottom)] glass border-t"
        >
          <div className="h-16 grid grid-cols-5">
            {tabItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeMenu}
                aria-current={isActive(item.path) ? 'page' : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 text-[11px] transition-colors",
                  isActive(item.path)
                    ? "text-primary font-semibold"
                    : "text-muted-foreground"
                )}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            ))}
          </div>
        </nav>
      </>
    );
  }

  // For desktop, show a standard horizontal navbar
  return (
    <div className="fixed w-full top-0 z-50 pt-[env(safe-area-inset-top)] glass shadow-sm border-b">
      <div className="h-24 flex justify-between items-center px-6">
        <Link to="/" className="flex items-center gap-2">
          <img 
            src="/lovable-uploads/024cdc2b-a9ed-44eb-af0f-8772dfc665a0.png" 
            alt="Trackle Logo" 
            className="h-24 w-auto" 
          />
        </Link>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-2 py-1.5 px-3 rounded-lg transition-colors",
                  isActive(item.path) 
                    ? "bg-secondary text-primary font-medium" 
                    : "hover:bg-secondary/50"
                )}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            ))}
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="p-2">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center overflow-hidden">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt={profile.username || user?.email || ''} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-4 h-4 text-muted-foreground" />
                  )}
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <div className="px-2 py-1.5">
                <p className="text-sm font-medium">{profile?.username || user?.email}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/profile" className="cursor-pointer">
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/contact" className="cursor-pointer">
                  <HelpCircle className="mr-2 h-4 w-4" />
                  <span>Contact Support</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/privacy" className="cursor-pointer">
                  <FileText className="mr-2 h-4 w-4" />
                  <span>Privacy Policy</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/terms" className="cursor-pointer">
                  <FileText className="mr-2 h-4 w-4" />
                  <span>Terms of Use</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleSignOut} className="text-rose-500 focus:text-rose-500">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
});

export default NavBar;
