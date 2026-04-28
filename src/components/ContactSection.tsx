import { useState } from "react";
import { Mail, Instagram, Send } from "lucide-react";

const ContactSection = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.message) {
      alert("Please fill all fields");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error("Failed");

      setSent(true);
      setForm({ name: "", email: "", message: "" });

      setTimeout(() => setSent(false), 4000);
    } catch (err) {
      console.error(err);
      alert("Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-24 md:py-32 px-6 md:px-16 border-t border-border bg-background"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">

        {/* LEFT SIDE */}
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-primary mb-3">
            Get in Touch
          </p>

          <div className="w-12 h-[1px] bg-primary mb-10" />

          <h2 className="font-serif text-4xl md:text-6xl font-medium leading-[1.1] tracking-tight text-foreground mb-6">
            Let's create
            <br />
            something together
          </h2>

          <p className="text-muted-foreground text-sm leading-relaxed mb-14 max-w-md">
            Available for freelance projects, collaborations, and commercial work.
          </p>

          {/* EMAIL */}
          <a
            href="mailto:aksharananyashrivastava@gmail.com"
            className="group inline-flex items-center gap-3 text-primary transition-all"
          >
            <Mail size={18} />
          <span className="text-sm md:text-sm text-xs uppercase md:tracking-[0.2em] tracking-[0.05em] break-words group-hover:underline">
  aksharananyashrivastava@gmail.com
</span>
          </a>

          {/* PORTFOLIO LINK */}
          <div>
            <a
              href="https://drive.google.com/drive/folders/1f3PHKsOLDFSJt07iB74nYoBcTw6he_ON"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-block text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors duration-300"
            >
              Access Full Portfolio →
            </a>
          </div>

          {/* SOCIAL */}
          <div className="flex gap-6 mt-14">
            <a
              href="https://www.instagram.com/akshar.ananya?igsh=MTJsYnhwNWNxM3hpdg=="
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-all duration-300"
            >
              <Instagram size={16} />
            </a>
          </div>
        </div>

        {/* RIGHT SIDE (FORM) */}
        <div>
          <h3 className="text-xl text-foreground mb-8 font-medium">
            Send a Message
          </h3>

          {sent && (
            <div className="mb-6 px-4 py-3 border border-primary/30 bg-primary/5 text-primary text-sm">
              Message sent successfully.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            <input
              type="text"
              placeholder="Your name"
              value={form.name}
              required
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-transparent border-b border-border/60 py-3 text-sm 
              focus:border-primary focus:outline-none transition-all duration-300"
            />

            <input
              type="email"
              placeholder="Your email"
              value={form.email}
              required
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full bg-transparent border-b border-border/60 py-3 text-sm 
              focus:border-primary focus:outline-none transition-all duration-300"
            />

            <textarea
              rows={4}
              placeholder="Tell me about your project..."
              value={form.message}
              required
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full bg-transparent border-b border-border/60 py-3 text-sm 
              focus:border-primary focus:outline-none resize-none transition-all duration-300"
            />

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-3 px-10 py-3 border border-primary 
              text-primary text-xs uppercase tracking-[0.2em] 
              hover:bg-primary hover:text-black transition-all duration-300 disabled:opacity-50"
            >
              <Send size={14} />
              {loading ? "Sending..." : "Send Message"}
            </button>

          </form>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;