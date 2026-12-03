
import dotenv from "dotenv";

// Ensure environment variables are available even if the main app bootstrapping
// loads modules before calling `dotenv.config()`.
dotenv.config();

export const sendOTP = async (email, code, magicLink) => {
  const brevoApiKey = process.env.BREVO2_API_KEY;
  const senderEmail = process.env.EMAIL_USER;

  if (!brevoApiKey) {
    throw new Error("BREVO_API_KEY is missing in environment variables");
  }

  if (!senderEmail) {
    throw new Error("EMAIL_USER is missing in environment variables");
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": brevoApiKey,
      },
      body: JSON.stringify({
        sender: { email: senderEmail },
        to: [{ email }],
        subject: "Your Verification code",
        htmlContent: `
          <p>Your verification code is: <strong>${code}</strong></p>
          <p>Or click the link below to verify:</p>
          <a href="${magicLink}">Verify via this Link</a>
        `,
        textContent: `Your verification code is : ${code}\nOr click the link below to verify:\n${magicLink}`,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      let providerMessage = errorText;

      try {
        const parsed = JSON.parse(errorText);
        providerMessage = parsed?.message || errorText;
      } catch {
        // Keep raw error text when Brevo response is not JSON.
      }

      throw new Error(
        `OTP email provider error (${response.status}): ${providerMessage}`
      );
    }

    const data = await response.json();
    console.log(`OTP sent to ${email}`);
    return data;
  } catch (error) {
    console.error("error sending OTP:", error);
    throw error;
  }
};

