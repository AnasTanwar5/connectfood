import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import heroBackground from "@/assets/hero-background.jpg";

const HeroSection = () => {
  return (
    <section 
      className="hero-section"
      style={{ backgroundImage: `url(${heroBackground})` }}
    >
      <div className="hero-overlay"></div>
      <div className="relative z-10 max-w-7xl mx-auto px-6 text-center text-white">
        <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
          Don't Waste It. <br />
          Donate It.
        </h1>
        <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto leading-relaxed">
          Connect with local charities and feed your community. 
          Simple, fast, and impactful.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg" className="btn-primary text-lg px-8 py-4">
            <Link to="/post-donation">Post Food Donation</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="btn-secondary text-lg px-8 py-4 bg-white/10 backdrop-blur-sm">
            <Link to="/signup/receiver">I Need Food</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;