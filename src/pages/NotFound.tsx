import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Home, Leaf } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-muted/20 px-4">
      <Card className="w-full max-w-md bg-gradient-to-br from-card via-card/95 to-muted/50 shadow-organic border-border/50">
        <CardContent className="text-center py-16">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-gradient-growth rounded-2xl">
              <Leaf className="h-12 w-12 text-primary-foreground" />
            </div>
          </div>
          
          <h1 className="text-4xl font-bold text-foreground mb-4">404</h1>
          <p className="text-xl text-muted-foreground mb-8">
            Oops! This field hasn't been planted yet
          </p>
          <p className="text-sm text-muted-foreground mb-8">
            The page you're looking for doesn't exist in our crop prediction system.
          </p>
          
          <Button 
            onClick={() => window.location.href = "/"}
            className="bg-gradient-growth hover:bg-gradient-harvest text-primary-foreground shadow-growth transition-growth"
          >
            <Home className="mr-2 h-4 w-4" />
            Return to Dashboard
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default NotFound;
