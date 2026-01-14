/* eslint-disable react-hooks/set-state-in-effect */
"use client";
import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HomeIcon, Store, ShoppingBag, ChartBarStacked } from "lucide-react";
import { cn } from "@/lib/utils";
import { ModeToggle } from "@/components/ui/ModeToggle";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/contexts/CartContext";

interface Category {
  name: string;
  id: string;
  billboardId: string;
}

const Header = ({ categories }: { categories: Category[] }) => {
  const [pages, setPages] = useState([
    { icon: HomeIcon, label: "Home", path: "" },
  ]);
  const { getCartItemsCount } = useCart();

  const pathname = usePathname();
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const categoryPages = categories.map((cat) => ({
      icon: ChartBarStacked,
      label:
        cat.name.length > 0
          ? cat.name.charAt(0).toUpperCase() + cat.name.substring(1)
          : "C",
      path: `/${cat.id}`,
    }));

    // Update pages with categories
    setPages((prev) => [
      ...prev.slice(0, 2), // Keep Home and Order
      ...categoryPages, // Add categories
    ]);
  }, [categories]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        // Handle click outside if needed
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Check if a page is active
  const isActive = (path: string) => {
    if (path === "") {
      // Home is active on root path
      return pathname === "/";
    }
    // Check if current pathname includes the page path
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b  backdrop-blur-xl ">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Logo/Brand */}
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <Store className="h-6 w-6" />
            <span className="font-bold text-xl">Store</span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {pages.map((page, index) => {
              const Icon = page.icon;
              const active = isActive(page.path);

              return (
                <Button
                  key={index}
                  asChild
                  variant="ghost"
                  className={cn(
                    "relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                    active
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  )}
                >
                  <Link href={page.path || "/"}>
                    <Icon className="h-4 w-4" />
                    <span>{page.label}</span>
                    {active && (
                      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-0.5 bg-primary rounded-full" />
                    )}
                  </Link>
                </Button>
              );
            })}
          </nav>
        </div>

        {/* Right side actions */}
        <div className="flex  w-32 justify-between items-center">
          <Link href={"/cart"}>
          <Badge variant={"default"} className="h-12 w-12">
            {getCartItemsCount()}
            <ShoppingBag />
          </Badge>
          </Link>
          <div className="flex items-center gap-2 cursor-pointer ">
            <ModeToggle />
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav
        className={`grid grid-cols-${
          pages.length > 9 ? 9 : pages.length
        } border-t md:hidden `}
      >
        {pages.map((page, index) => {
          const Icon = page.icon;
          const active = isActive(page.path);

          return (
            <Button
              key={index}
              asChild
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 py-2 h-full relative rounded-none",
                active
                  ? "text-primary bg-primary/5"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              )}
              variant="ghost"
              size="sm"
            >
              <Link href={page.path || "/"}>
                <Icon className="h-4 w-4" />
                <span className="text-[10px] font-medium leading-tight px-0.5">
                  {page.label}
                </span>
                {active && (
                  <div className="absolute top-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </Link>
            </Button>
          );
        })}
      </nav>
    </header>
  );
};

export default Header;
