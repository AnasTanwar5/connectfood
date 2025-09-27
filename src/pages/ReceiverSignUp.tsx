import { Link, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ReceiverFormData {
  organizationName: string;
  primaryPurpose: string;
  deliveryAddress: string;
  email: string;
  password: string;
}

const ReceiverSignUp = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<ReceiverFormData>();

  const onSubmit = (data: ReceiverFormData) => {
    (async () => {
      try {
        // Use environment variable for API URL or fallback to relative path
        const apiUrl = import.meta.env.VITE_API_URL || '/api';
        
        const res = await fetch(`${apiUrl}/auth/signup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            organizationName: data.organizationName,
            email: data.email,
            password: data.password,
            role: "receiver",
          }),
          credentials: "include",
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({ error: "Signup failed" }));
          throw new Error(err.error || "Signup failed");
        }
        toast({ title: "Sign up successful", description: "Redirecting to login..." });
        setTimeout(() => {
          navigate("/login");
          // Clear any existing user data on new signup
          localStorage.removeItem('userData');
          window.dispatchEvent(new CustomEvent('userDataChanged'));
        }, 2000);
      } catch (e: any) {
        toast({ title: "Sign up failed", description: e.message || "Please try again", variant: "destructive" });
      }
    })();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl">Sign Up as a Receiver</CardTitle>
            <CardDescription>
              Connect with food donors in your community
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="organizationName">Organization / Individual Name</Label>
                <Input
                  id="organizationName"
                  {...register("organizationName", { required: "Organization name is required" })}
                  placeholder="Enter organization or your name"
                />
                {errors.organizationName && (
                  <p className="text-sm text-destructive">{errors.organizationName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="primaryPurpose">Primary Purpose</Label>
                <Select onValueChange={(value) => setValue("primaryPurpose", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select primary purpose" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ngo">NGO</SelectItem>
                    <SelectItem value="homeless-shelter">Homeless Shelter</SelectItem>
                    <SelectItem value="animal-feeder">Animal Feeder</SelectItem>
                    <SelectItem value="community-fridge">Community Fridge</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="deliveryAddress">Delivery Address</Label>
                <Input
                  id="deliveryAddress"
                  {...register("deliveryAddress", { required: "Delivery address is required" })}
                  placeholder="Enter your complete address"
                />
                {errors.deliveryAddress && (
                  <p className="text-sm text-destructive">{errors.deliveryAddress.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email", { 
                    required: "Email is required",
                    pattern: {
                      value: /^\S+@\S+$/i,
                      message: "Invalid email address"
                    }
                  })}
                  placeholder="Enter your email"
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  {...register("password", { 
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters"
                    }
                  })}
                  placeholder="Create a password"
                />
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password.message}</p>
                )}
              </div>

              <Button type="submit" className="w-full" size="lg">
                Create Account
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link to="/login" className="text-primary hover:underline">
                  Log In
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ReceiverSignUp;