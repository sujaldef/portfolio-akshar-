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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.message) return;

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
      className="py-24 md:py-32 px-6 md:px-16 border-t border-border"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">

        {/* LEFT SIDE */}
        <div>
          <p className="section-label mb-3">Get in Touch</p>
          <div className="gold-line w-16 mb-10" />

          <h2 className="heading-display text-3xl md:text-5xl text-foreground mb-6 leading-tight">
            Let's create
            <br />
            something together
          </h2>

          <p className="text-muted-foreground text-sm leading-relaxed mb-12 max-w-md">
            Available for freelance projects, collaborations, and commercial work.
          </p>

          {/* EMAIL */}
          <a
            href="mailto:aksharananyashrivastava@gmail.com"
            className="inline-flex items-center gap-3 text-primary hover:text-foreground transition-colors duration-300"
          >
            <Mail size={18} />
            <span className="text-sm uppercase tracking-widest">
              aksharananyashrivastava@gmail.com
            </span>
          </a>
<a
  href="https://drive.google.com/drive/folders/1f3PHKsOLDFSJt07iB74nYoBcTw6he_ON"
  target="_blank"
  rel="noopener noreferrer"
  className="mt-6 inline-block text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
>
  Access Full Portfolio →
</a>
          {/* SOCIAL */}
          <div className="flex gap-6 mt-12">
            <a
              href="https://www.instagram.com/akshar.ananya?igsh=MTJsYnhwNWNxM3hpdg=="
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-all"
            >
              <Instagram size={16} />
            </a>
          </div>
        </div>

        {/* FORM */}
        <div>
          <h3 className="font-display text-xl text-foreground mb-8">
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
              className="w-full bg-transparent border-b border-border py-3 text-sm focus:border-primary focus:outline-none"
            />

            <input
              type="email"
              placeholder="Your email"
              value={form.email}
              required
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full bg-transparent border-b border-border py-3 text-sm focus:border-primary focus:outline-none"
            />

            <textarea
              rows={4}
              placeholder="Tell me about your project..."
              value={form.message}
              required
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full bg-transparent border-b border-border py-3 text-sm focus:border-primary focus:outline-none resize-none"
            />

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-3 px-8 py-3 border border-primary text-primary text-xs uppercase tracking-widest hover:bg-primary hover:text-black transition-all"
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