import { useState } from "react";
import { useRouter } from "../components/navigation";
import { subscribeToNewsletter } from "../services/newsletterApi";
import { toast } from "../components/toast";


export default function NewsletterSignup() {
    const [email, setEmail] = useState("");
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await subscribeToNewsletter(email);
            toast.success("Subscribed!");
            router.push("/thank-you");
        } catch (err: any) {
            toast.error(err?.message || "Subscription failed.");
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <label htmlFor="newsletter-email">Email Address</label>
            <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit">Subscribe</button>
        </form>
    );
}