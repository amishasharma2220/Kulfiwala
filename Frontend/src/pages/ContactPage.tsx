import { useState } from "react";
import API from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Send } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import MemoryForm from "@/components/sweet-memories/MemoryForm";

const ContactPage = () => {
  const [params] = useSearchParams();
  if (params.get("topic") === "memory") return <MemoryForm />;
  return <GeneralContact />;
};

const GeneralContact = () => {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await API.post("/api/contact", form);

      toast({
        title: "Message sent!",
        description: "We'll get back to you soon.",
      });

      setForm({ name: "", email: "", message: "" });

    } catch (error: any) {
      toast({
        title: error.response?.data?.message || "Failed to send message",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="font-heading text-4xl font-bold">Contact <span className="text-primary">Us</span></h1>
        <p className="text-muted-foreground font-body mt-2">We'd love to hear from you</p>
      </div>

      <div className="max-w-xl mx-auto">
        {/* Contact Form */}
        <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-6 shadow-card space-y-4">
          <h2 className="font-heading text-xl font-bold">Send a Message</h2>
          <div>
            <Label className="font-body text-sm font-semibold">Name</Label>
            <Input className="mt-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <Label className="font-body text-sm font-semibold">Email</Label>
            <Input type="email" className="mt-1" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div>
            <Label className="font-body text-sm font-semibold">Message</Label>
            <Textarea className="mt-1 min-h-[120px]" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
          </div>
          <Button type="submit" className="w-full font-body font-bold gap-2">
            <Send className="h-4 w-4" /> Send Message
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ContactPage;
