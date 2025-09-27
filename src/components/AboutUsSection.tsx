const AboutUsSection = () => {
  return (
    <section id="about" className="py-20 bg-background">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center">
          <h2 className="text-4xl font-bold mb-8">About Us</h2>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl mx-auto">
            At ConnectFood, we believe that no meal should go to waste when so many go to bed hungry. 
            Every day, countless restaurants and households have surplus food, while NGOs and shelters 
            struggle to find enough to feed those in need. We exist to bridge this gap. Our platform 
            makes it simple for donors to share excess food and for receivers to access it instantly, 
            ensuring that good food finds its way to the right people at the right time. With every 
            donation, we're not just reducing waste — we're building a kinder, more connected community 
            where sharing truly changes lives.
          </p>
        </div>
      </div>
    </section>
  );
};

export default AboutUsSection;
