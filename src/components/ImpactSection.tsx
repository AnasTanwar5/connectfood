const ImpactSection = () => {
  const metrics = [
    { value: "10,000+", label: "Meals Donated" },
    { value: "500+", label: "Active Donors" },
    { value: "150+", label: "Charities Supported" }
  ];

  return (
    <section className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Join a Growing Community</h2>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {metrics.map((metric, index) => (
            <div key={index} className="metric-card">
              <div className="text-5xl font-bold text-primary mb-2">{metric.value}</div>
              <div className="text-xl text-muted-foreground">{metric.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ImpactSection;