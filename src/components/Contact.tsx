import { useState, type FormEvent } from "react";

type Errors = {
  name?: string;
  email?: string;
  message?: string;
};

export function Contact({ email }: { email: string }) {
  const [values, setValues] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [thanks, setThanks] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: Errors = {};
    if (!values.name.trim()) nextErrors.name = "Enter your name";
    if (!values.email.includes("@")) nextErrors.email = "Enter a valid email";
    if (!values.message.trim()) nextErrors.message = "Enter a message";

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setThanks("");
      return;
    }

    setThanks(`Thanks, ${values.name.trim()}! I will get back to you.`);
    setValues({ name: "", email: "", message: "" });
  };

  return (
    <section id="contact" aria-labelledby="contact-title">
      <h2 id="contact-title">Contact</h2>
      <p>
        <a href={`mailto:${email}`}>{email}</a>
      </p>
      <form noValidate onSubmit={handleSubmit}>
        <div>
          <label htmlFor="contact-name">Name</label>
          <input
            id="contact-name"
            name="name"
            value={values.name}
            onChange={(event) =>
              setValues((current) => ({ ...current, name: event.target.value }))
            }
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
          />
          {errors.name && (
            <p id="contact-name-error" role="alert">
              {errors.name}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="contact-email">Email</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            value={values.email}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                email: event.target.value,
              }))
            }
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
          />
          {errors.email && (
            <p id="contact-email-error" role="alert">
              {errors.email}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="contact-message">Message</label>
          <textarea
            id="contact-message"
            name="message"
            value={values.message}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                message: event.target.value,
              }))
            }
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={
              errors.message ? "contact-message-error" : undefined
            }
          />
          {errors.message && (
            <p id="contact-message-error" role="alert">
              {errors.message}
            </p>
          )}
        </div>
        <button type="submit">Send</button>
        {thanks && <p role="status">{thanks}</p>}
      </form>
    </section>
  );
}
