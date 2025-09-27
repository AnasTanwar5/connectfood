import { Upload, Users, Heart } from "lucide-react";

const HowItWorksSection = () => {
  const steps = [
    {
      icon: Upload,
      title: "Post a Donation",
      description: "List your surplus food in under 60 seconds."
    },
    {
      icon: Users,
      title: "Get Matched",
      description: "Our smart system instantly notifies nearby receivers."
    },
    {
      icon: Heart,
      title: "Change a Life",
      description: "Your donation is collected and distributed to those in need."
    }
  ];

  return (
    <section id="how-it-works" className="py-20 bg-secondary/20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">A Simple Path to Making a Difference</h2>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => {
            const IconComponent = step.icon;
            return (
              <div key={index} className="step-card">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <IconComponent className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl font-semibold mb-4">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{step.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;