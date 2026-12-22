import { motion } from "framer-motion";
const FeaturesSection = () => {
  return (
    <section id="about" className="relative bg-muted py-16 md:py-24">
      <div className="px-6 max-w-md mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-display text-4xl font-extrabold tracking-tighter text-foreground text-center mb-2"
        >
          LUXPLAY IS OPEN
        </motion.h2>
        <p className="font-body text-sm text-foreground/70 text-center mb-10">
          Built for Bournemouth. Local jobs, local families, local community.
        </p>


      </div>
    </section>
  );
};

export default FeaturesSection;
